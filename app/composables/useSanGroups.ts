import type { MaybeRefOrGetter } from 'vue'
import type { RootZone } from '~/composables/useDns3l'

/**
 * Subject alternative names as chips, grouped by delegated zone.
 *
 * The v1 form takes SANs as one comma-separated string of prefixes, all on the
 * certificate's own suffix. That cannot express the case the daemon allows and
 * people actually have: names on a second delegated zone
 * (grafana.internal.example.com beside www.example.com). It also says only
 * "one of the SANs is not a valid name" when something is off.
 *
 * So SANs become rows of chips, one group per zone, each chip checked on its
 * own and told what exactly is wrong with it. The names leave here as the
 * finished list that goes into the request body, which is why useClaimForm
 * takes it verbatim instead of parsing and suffixing again.
 *
 * Only zones DNS3L is delegated for can be chosen: a name on any other zone
 * cannot be validated via DNS-01, so offering it would only produce a failed
 * ACME order some minutes later.
 */

export interface SanRow {
  id: number
  /** Host part, without the group's zone and without a leading "*.". */
  host: string
  wildcard: boolean
  /** Set when a "*foo" was read as "*.foo", to explain the correction. */
  fixedFrom?: string
}

export interface SanGroup {
  id: number
  /** A zone root, or SAME to follow the certificate's own suffix. */
  domain: string
  rows: SanRow[]
  draft: string
}

/** Marks the group that follows whatever suffix the FQDN uses. */
export const SAME_ZONE = 'same'

const trimDot = (n: string) => n.replace(/\.$/, '')

/** RFC 1123, one or more labels. The daemon checks again and has the last word. */
const HOST = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/

/**
 * What is wrong with a host part, as one sentence the user can act on.
 *
 * "Not a valid host name" is the last resort, not the first answer: almost
 * every rejection here has a cause worth naming, and naming it is the whole
 * point of editing SANs as chips.
 */
export function hostProblem(host: string, zone: string): string {
  if (!host) return ''
  if (host.includes('*')) return 'Put the * at the start only, as *.name'
  if (/\s/.test(host)) return 'No spaces in host names'
  if (host.includes('..') || host.startsWith('.') || host.endsWith('.')) return 'Remove the extra dot'

  const bad = [...new Set(host.replace(/[a-z0-9.-]/g, ''))]
  if (bad.length) return `Not allowed: ${bad.join(' ')}`

  for (const part of host.split('.')) {
    if (part.startsWith('-') || part.endsWith('-')) return `A part cannot start or end with a hyphen: ${part}`
    if (part.length > 63) return 'Each part can have at most 63 characters'
  }
  if (zone && `${host}.${zone}`.length > 253) return 'The full name is longer than 253 characters'
  if (!HOST.test(host)) return 'Not a valid host name'
  return ''
}

export function useSanGroups(input: {
  zones: MaybeRefOrGetter<RootZone[]>
  /** The certificate's own suffix (root zone), as chosen in the form. */
  suffix: MaybeRefOrGetter<string>
  /** The common name, wildcard included - a SAN may not repeat it. */
  fqdn: MaybeRefOrGetter<string>
  /** The bare name behind it, to spot SANs a wildcard already covers. */
  baseName: MaybeRefOrGetter<string>
  wildcard: MaybeRefOrGetter<boolean>
}) {
  let seq = 0
  const nextId = () => ++seq

  const groups = ref<SanGroup[]>([{ id: nextId(), domain: SAME_ZONE, rows: [], draft: '' }])

  /** Zone roots without the trailing dot, as the selects and labels show them. */
  const zoneRoots = computed(() => toValue(input.zones).map(z => trimDot(z.root)))
  const mainZone = computed(() => trimDot(toValue(input.suffix)))

  const zoneOf = (g: SanGroup) => (g.domain === SAME_ZONE ? mainZone.value : trimDot(g.domain))

  /**
   * Split "grafana.internal.example.com" into host and zone when the text
   * carries a zone of its own - people paste whole names, and silently
   * appending the group's zone would make it grafana.internal.example.com.example.com.
   */
  function splitZone(text: string, zone: string) {
    const longest = zoneRoots.value
      .filter(z => text.endsWith(`.${z}`))
      .sort((a, b) => b.length - a.length)[0]

    if (longest && longest !== zone) return { host: text.slice(0, -(longest.length + 1)), other: longest }
    if (zone && text.endsWith(`.${zone}`)) return { host: text.slice(0, -(zone.length + 1)), other: '' }
    return { host: text, other: '' }
  }

  /** Turn typed text into rows: "*.dev, www" becomes two chips. */
  function toRows(text: string): SanRow[] {
    return text
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean)
      .map((t) => {
        let wildcard = false
        let fixedFrom: string | undefined

        if (t.startsWith('*.')) {
          wildcard = true
          t = t.slice(2)
        } else if (/^\*[a-z0-9]/.test(t)) {
          // "*dev" is a missing dot, not a different intent.
          wildcard = true
          fixedFrom = t
          t = t.slice(1)
        }
        return { id: nextId(), host: t, wildcard, fixedFrom }
      })
  }

  function commit(group: SanGroup) {
    if (!group.draft.trim()) return
    group.rows.push(...toRows(group.draft))
    group.draft = ''
  }

  function onDraft(group: SanGroup, value: string) {
    // A comma commits what is before it, so typing a list just works.
    if (!value.includes(',')) { group.draft = value; return }
    const parts = value.split(',')
    const rest = parts.pop() ?? ''
    group.rows.push(...toRows(parts.join(',')))
    group.draft = rest.replace(/^\s+/, '')
  }

  function onKey(group: SanGroup, e: KeyboardEvent) {
    if (e.key === 'Enter') { e.preventDefault(); commit(group) }
    else if (e.key === 'Backspace' && !group.draft && group.rows.length) group.rows.pop()
  }

  function removeRow(group: SanGroup, id: number) {
    group.rows = group.rows.filter(r => r.id !== id)
  }

  /** The next zone not in use yet, so a second row is useful straight away. */
  function addGroup() {
    const used = groups.value.map(zoneOf)
    const free = zoneRoots.value.find(z => !used.includes(z)) ?? zoneRoots.value[0] ?? ''
    groups.value.push({ id: nextId(), domain: free || SAME_ZONE, rows: [], draft: '' })
  }

  function removeGroup(id: number) {
    groups.value = groups.value.filter(g => g.id !== id)
  }

  function clear() {
    groups.value = [{ id: nextId(), domain: SAME_ZONE, rows: [], draft: '' }]
  }

  /* --- Derived ---------------------------------------------------------- */

  /**
   * Every group with its chips resolved: full name, state and message.
   *
   * Built in one pass so that duplicates can be seen across groups - the same
   * name twice is a rejected order, and the second one is the one to mark.
   */
  const resolved = computed(() => {
    const taken = new Map<string, string>()
    const cn = toValue(input.fqdn)
    if (cn) taken.set(cn, 'the common name')

    const base = toValue(input.baseName)
    const wildcardOn = toValue(input.wildcard)

    return groups.value.map((group, gi) => {
      const zone = zoneOf(group)
      const rows = group.rows.map((row) => {
        const { host, other } = splitZone(row.host, zone)
        // Without a zone yet the chip shows the bare host - a "<zone>"
        // placeholder reads like part of the name the user typed.
        const label = `${row.wildcard ? '*.' : ''}${other || !zone ? row.host : `${host}.${zone}`}`
        const full = host && zone && !other ? `${row.wildcard ? '*.' : ''}${host}.${zone}` : ''

        let message = ''
        let tone: 'ok' | 'warn' | 'bad' = 'ok'

        if (other) {
          message = `Belongs to .${other} - add it there with "Another domain"`
          tone = 'bad'
        } else if (hostProblem(host, zone)) {
          message = hostProblem(host, zone)
          tone = 'bad'
        } else if (!zone) {
          message = 'Choose the domain suffix first'
          tone = 'warn'
        } else if (taken.has(full)) {
          message = `Already in the certificate, as ${taken.get(full)}`
          tone = 'bad'
        } else if (
          !row.wildcard && wildcardOn && base
          && full.endsWith(`.${base}`)
          && full.split('.').length === base.split('.').length + 1
        ) {
          // Covered already - not an error, but claiming it twice is pointless.
          message = `Already covered by *.${base}`
          tone = 'warn'
        } else if (row.fixedFrom) {
          message = `The dot was missing, we read "${row.fixedFrom}" as ${label}`
          tone = 'warn'
        }

        if (full && tone !== 'bad') taken.set(full, 'a SAN')

        return { ...row, label, full, message, tone }
      })

      return {
        id: group.id,
        domain: group.domain,
        zone,
        rows,
        draft: group.draft,
        /** The first group follows the FQDN; the others can be removed. */
        removable: gi > 0,
        names: rows.filter(r => r.full && r.tone !== 'bad').map(r => r.full)
      }
    })
  })

  /** The finished SAN list for the request body, in the order they were added. */
  const names = computed(() => [...new Set(resolved.value.flatMap(g => g.names))])

  const badCount = computed(() =>
    resolved.value.reduce((n, g) => n + g.rows.filter(r => r.tone === 'bad').length, 0)
  )

  /** Blocks the submit, in the same voice as useClaimForm's own hint. */
  const hint = computed(() => {
    if (!badCount.value) return null
    return badCount.value === 1 ? 'Fix the marked SAN' : `Fix the ${badCount.value} marked SANs`
  })

  /** Grouped for the preview panel: names under the zone they belong to. */
  const preview = computed(() =>
    resolved.value
      .filter(g => g.names.length)
      .map(g => ({ zone: g.zone, names: g.names }))
  )

  /**
   * One-click examples, built from the zones this installation really has
   * rather than from invented domains.
   */
  const examples = computed(() => {
    const other = zoneRoots.value.find(z => z !== mainZone.value)
    const list: { key: string, title: string, input: string, note?: string, apply: () => void }[] = [
      {
        key: 'hosts',
        title: 'Several hosts, same domain',
        input: 'www, api, mail',
        apply: () => {
          clear()
          groups.value[0]!.rows = toRows('www, api, mail')
        }
      },
      {
        key: 'wildcard',
        title: 'A wildcard SAN',
        input: '*.dev, www',
        note: `*.dev covers every host directly under dev.${mainZone.value || '<zone>'}`,
        apply: () => {
          clear()
          groups.value[0]!.rows = toRows('*.dev, www')
        }
      }
    ]

    if (other) {
      list.push({
        key: 'other',
        title: 'Hosts on another delegated zone',
        input: `grafana, vault on .${other}`,
        note: `Adds a second row for .${other}`,
        apply: () => {
          clear()
          groups.value.push({ id: nextId(), domain: other, rows: toRows('grafana, vault'), draft: '' })
        }
      })
    }
    return list
  })

  return {
    groups, resolved, names, badCount, hint, preview, examples,
    addGroup, removeGroup, removeRow, commit, onDraft, onKey, clear,
    zoneRoots, mainZone
  }
}