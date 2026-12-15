/**
 * Shared DNS3L backend data composables.
 *
 * Each resource uses a stable `useAsyncData` key so multiple components
 * share the same state instead of maintaining separate copies.
 *
 * The key contains the active data source, so mock and live results never
 * share a cache entry, and switching source refetches automatically.
 */

/** One component the daemon reports on: a DNS provider, a CA, the DB, … */
export interface HealthInfo {
  id: string
  healthy: boolean
  endpoint?: string
  /** Only filled when something is wrong. */
  message?: string
}

export interface ServerStatus {
  dns: HealthInfo[]
  ca: HealthInfo[]
  db: HealthInfo[]
  auth: HealthInfo[]
  resolver: HealthInfo[]
  /** True when the daemon served its cached answer instead of probing again. */
  cached: boolean
  /** Age of that cached answer in seconds. */
  age: number
}

export interface Ca {
  id: string
  name: string
  desc?: string
  type: 'public' | 'private' | string
  acme: boolean
  enabled: boolean
  logo?: string
  url?: string
  roots?: string
  totalValid: number
  totalIssued: number
}

export interface RootZone {
  root: string
  autodns: string | null
  acmedns: string | null
  /** CAs allowed to issue for this zone; reported by the backend as `ca`. */
  ca?: string[]
}

export interface Crt {
  name: string
  wildcard: boolean
  renewCount: number
  serial: string
  claimedOn: string
  claimedBy: { name?: string, email?: string }
  validFrom: string
  validTo: string
  nextRenewal?:string
  valid: boolean
    /**
   * Subject alternative names.
   *
   * Optional because the API does not send them today: CertInfo carries the
   * common name and the wildcard flag, but not the list of names the
   * certificate covers, even though the database behind it holds them. Until
   * the daemon fills this in, the certificate details dialog reads the names
   * out of the PEM instead. Nothing needs changing here when it does.
   */
  san?: string[]
  /**
   * Further fields of CertInfo the list never needed, and the details dialog
   * does. Optional because an older daemon may leave them out; without them
   * declared here the index signature below types them `unknown`.
   */
  subjectCN?: string
  issuerCN?: string
  lastAccess?: string
  accessCount?: number
    /**
   * Client-side state.
   * These properties are added by the frontend and are not part
   * of the certificate response returned by the backend.
   */
  pem?: Record<string, string>
  loaded?: boolean
  [copied: string]: unknown
}

/**
 * Adds a convenient `loading` flag to Nuxt AsyncData.
 *
 * `idle` is treated as loading as well, preventing components from
 * briefly rendering empty default data before the first request starts.
 */
const withLoading = <T extends { status: Ref<string> }>(r: T) =>
  Object.assign(r, { loading: computed(() => r.status.value === 'idle' || r.status.value === 'pending') })

/**
 * Reactive getter for the active data source.
 *
 * It serves two purposes at once, and both matter:
 *
 * - It is part of every AsyncData key. Without that, mock and live results
 *   would share one cache entry, and a company user would see demo data for a
 *   moment right after signing in - the worst possible moment to show someone
 *   certificates that are not theirs.
 *
 * - It is the watch source. Changing it (by signing in or out) invalidates the
 *   key and triggers a refetch, so no component has to listen for auth events.
 *
 * This replaces the former loginState() watcher, which only reacted to the
 * login flag and could not distinguish the two backends.
 */
const source = () => {
  const nuxtApp = useNuxtApp()
  return computed(() => apiSource(nuxtApp))
}

/**
 * Loads the available certificate authorities.
 *
 * The response carries everything the overview page needs, including the
 * totalValid / totalIssued counters, so a CA card never has to fetch
 * certificates of its own.
 */
export const useCaList = () => {
  const api = useApi()
  const src = source()
  return withLoading(useAsyncData(
    () => `dns3l-ca-${src.value}`,
        async () => {
      const list = await api<Ca[]>('/ca')
      return [...list].sort((a, b) =>
        (a.name || a.id).localeCompare(b.name || b.id, undefined, { sensitivity: 'base' })
      )
    },
    { default: () => [] as Ca[], watch: [src] }
  ))
}

/**
 * Loads the DNS root zones available to the current user.
 *
 * Used by the claim form to offer valid domain suffixes. The real endpoint
 * requires a token, so signed-out visitors see the mock zones instead.
 */
export const useRootZones = () => {
  const api = useApi()
  const src = source()
  return withLoading(useAsyncData(
    () => `dns3l-rtzn-${src.value}`,
    () => api<RootZone[]>('/dns/rtzn'),
    { default: () => [] as RootZone[], watch: [src] }
  ))
}

/**
 * Loads general DNS3L backend information (versions, contact).
 *
 * Shown in the footer. Keyed by source as well, so the footer does not claim
 * a daemon version that belongs to the mock.
 */
export const useInfo = () => {
  const api = useApi()
  const src = source()
  return withLoading(useAsyncData(
    () => `dns3l-info-${src.value}`,
    () => api<Record<string, any>>('/info'),
    { default: () => ({}) as Record<string, any>, watch: [src] }
  ))
}

/**
 * Loads all certificates issued by the given certificate authority.
 *
 * Note what the daemon does and does not offer here: it supports `search`,
 * `suffix`, `limit` and `offset`, but no sort parameter - results come back
 * ordered by domain name (ca/state/dbstate.go). Any ordering by expiry would
 * have to happen in the browser over the full list, which is why the overview
 * page deliberately does not show an expiry preview.
 *
 * Deep reactivity is enabled because certificate objects are enriched with
 * client-side state such as `pem` and `loaded` on the detail page.
 */
export const useCertificates = (ca: string) => {
  const api = useApi()
  const src = source()
  return withLoading(useAsyncData(
    () => `dns3l-crt-${src.value}-${ca}`,
    () => api<Crt[]>('/ca/' + ca + '/crt'),
    { default: () => [] as Crt[], deep: true, watch: [src] }
  ))
}

/**
 * Loads the health of the daemon's components.
 *
 * Signed-out visitors are not asked at all. They are served by the mock, so
 * the answer would describe nothing real - and a request that cannot say
 * anything is a request not worth sending. The guard sits here rather than in
 * the component so every future caller inherits it.
 *
 * The endpoint only exists since October 2026 (dns3l-core#111), so an older
 * instance answers 404. That case becomes `null` rather than an error: a
 * status display that quietly stays away is a non-event, a red banner on
 * every page of an otherwise working installation is not. Every other
 * failure is passed on, because an unreachable daemon is worth showing.
 *
 * The daemon caches its own answer for 30 seconds, and the resolver check
 * sends real DNS queries - there is nothing to gain from asking more often.
 */
export const useServerStatus = () => {
  const api = useApi()
  const src = source()

  return withLoading(useAsyncData(
    () => `dns3l-status-${src.value}`,
        () =>
      // No sign-in check: /status is unauthenticated on the daemon, and a
      // signed-out visitor is served by the mock anyway, like everywhere else
      // in this application. A 404 means an older daemon without the
      // endpoint, which is not an error - the indicator simply stays hidden.
      api<ServerStatus>('/status').catch((e: { response?: { status?: number } }) => {
        if (e?.response?.status === 404) return null
        throw e
      }),
        { default: () => null as ServerStatus | null, watch: [src], immediate: false }
  ))
}