<template>
  <section class="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-8">

    <!-- Breadcrumb: the CA list is the only parent, so one level is enough -->
    <nav class="flex items-center gap-2 text-[13px]" aria-label="Breadcrumb">
      <NuxtLink to="/browse" class="text-[#4B5063] underline hover:text-[#2457C5]">
        Certificate Authorities
      </NuxtLink>
      <span aria-hidden="true" class="text-[#9A97A6]">/</span>
      <span class="font-bold text-[#12172B]">{{ ca?.name ?? caId }}</span>
    </nav>

    <!-- CA header. Same fields as the overview card, so both stay consistent. -->
    <header v-if="ca" class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-3">
        <CaLogo :id="ca.id" :name="ca.name" :logo="ca.logo" />
        <h1 class="text-[clamp(26px,3vw,34px)] font-extrabold tracking-[-0.02em] text-[#12172B]">
          {{ ca.name }}
        </h1>
        <span
          class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
          :class="ca.type === 'private' ? 'bg-[#EDE7FB] text-[#6D43C8]' : 'bg-[#FDF0D5] text-[#9A5B1E]'"
        >
          {{ ca.type === 'private' ? 'Private' : 'Public' }}
        </span>
        <span class="rounded-full bg-[#F1F0F5] px-2.5 py-0.5 text-[11px] font-bold text-[#4B5063]">
          {{ ca.acme ? 'ACME' : 'Legacy' }}
        </span>
      </div>
      <p class="text-[14.5px] text-[#4B5063]">
        Renewal runs automatically once most of a certificate's lifetime has
        passed. The status column shows when that is due, and whether it happened.      </p>
    </header>

    <!-- Loading and error states come before the table so it never renders half-empty -->
    <div v-if="listLoading" class="flex flex-col gap-2">
      <div v-for="n in 4" :key="n" class="h-16 animate-pulse rounded-[12px] bg-[#F3F2F7]" />
    </div>

    <p v-else-if="error" class="rounded-[14px] border border-[#F3C9D2] bg-[#FDF2F4] px-5 py-4 text-[15px] text-[#C8364B]">
      Could not load certificates: {{ apiErrorText(error) }}
    </p>

    <template v-else>
      <!-- Filters the loaded list; the script says why this does not go
           through the API. -->
      <div class="sticky top-[65px] z-10 flex flex-wrap items-center gap-2.5 rounded-[12px] border border-[#ECE7EE] bg-white px-3.5 py-2.5 shadow-[0_2px_8px_rgba(18,23,43,.06)]">
        <UIcon name="i-lucide-search" class="size-4 shrink-0 text-[#9A97A6]" />
        <input
          v-model.trim="query"
          type="search"
          placeholder="Filter by name, serial or who claimed it"
          class="min-w-0 flex-1 border-0 bg-transparent text-[14.5px] text-[#12172B] outline-none placeholder:text-[#9A97A6]"
          aria-label="Filter certificates"
        >
        <button
          v-if="query"
          type="button"
          class="shrink-0 text-[13px] font-bold text-[#2457C5] hover:underline"
          @click="query = ''"
        >
          Clear
        </button>
                <!--
          One chip per state, each carrying its count. The counts follow the
          search, so the row describes the list actually on screen.
        -->
        <div class="flex shrink-0 flex-wrap gap-1 rounded-[10px] bg-[#F3F2F7] p-1">
          <button
            v-for="s in STATES"
            :key="s"
            type="button"
            class="flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12.5px] font-bold transition-colors"
            :class="chip === s
              ? 'bg-white text-[#12172B] shadow-[0_6px_14px_-10px_rgba(18,23,43,0.7)]'
              : 'text-[#4B5063] hover:text-[#12172B]'"
            :aria-pressed="chip === s"
            @click="chip = s"
          >
            <span class="size-1.5 shrink-0 rounded-full" :class="chipDot[s]" />
            {{ chipLabel[s] }}
            <span class="font-normal text-[#9A97A6]">{{ counts[s] }}</span>
          </button>
        </div>
      </div>

      <div ref="tableTop" class="overflow-x-auto rounded-[18px] border border-[#ECE7EE] bg-white">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-[#F0EEF4]">
              <th class="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#4B5063]">Certificate</th>
              <th class="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#4B5063]">Issued / by</th>
              <th class="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#4B5063]">Expires</th>
              <th class="w-55 px-5 py-3.5 text-[11px] font-bold uppercase tracking-wide text-[#4B5063]">Status</th>              <th class="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wide text-[#4B5063]">PEM</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="c in pageItems"
              :key="c.name"
              class="border-b border-[#F4F3F7] last:border-0"
              :class="rowTone(c)"
            >
              <!-- Name, flags and serial number -->
              <td class="px-5 py-4 align-top">
                <div class="flex flex-wrap items-center gap-2">
                  <!--
                    Public certificates are in the Certificate Transparency logs,
                    so crt.sh can show the issued certificate itself. For a private
                    CA such a link would always be a dead end.
                  -->

                  <span class="font-mono text-[13.5px] font-bold text-[#12172B]">
                    {{ trimDot(c.name) }}
                  </span>

                  <span v-if="c.wildcard" class="rounded-full bg-[#E6EEFC] px-2 py-0.5 text-[10.5px] font-bold text-[#2457C5]">
                    Wildcard
                  </span>
                  <!-- Renew count: how often DNS3L has already replaced this certificate -->
                  <span
                    v-if="c.renewCount > 0"
                    class="rounded-full bg-[#F1F0F5] px-2 py-0.5 text-[10.5px] font-bold text-[#4B5063]"
                    :title="`Renewed ${c.renewCount} times`"
                  >↻ {{ c.renewCount }}</span>
                </div>

                <a
                  v-if="caIsPublic"
                  :href="`https://crt.sh/?serial=${serialToHex(c.serial)}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="mt-0.5 block font-mono text-[11.5px] text-[#4B5063] hover:underline"
                >S/N {{ c.serial }}</a>
                <span v-else class="mt-0.5 block font-mono text-[11.5px] text-[#4B5063]">
                  S/N {{ c.serial }}
                </span>
              </td>

              <!-- Who claimed it and when -->
              <td class="px-5 py-4 align-top">
                <span class="block text-[13.5px] text-[#12172B]">{{ formatDate(c.claimedOn) }}</span>
                <span class="block text-[12px] text-[#4B5063]">{{ c.claimedBy?.email }}</span>
              </td>

              <td class="px-5 py-4 align-top">
                <span class="block text-[13.5px] text-[#12172B]">{{ formatDate(c.validTo) }}</span>
                <span class="block text-[12px] text-[#4B5063]">{{ formatTime(c.validTo) }}</span>
              </td>

              <!-- Status, renewal date and lifetime; see CertStatus.vue -->
              <td class="w-55 px-5 py-4 align-top">
                <CertStatus
                  :claimed-on="c.claimedOn"
                  :valid-to="c.validTo"
                  :next-renewal="c.nextRenewal"
                />
              </td>

              <!-- PEM actions -->
              <td class="px-5 py-4 align-top">
                <div class="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    :disabled="!clipboard"
                    class="relative rounded-[8px] border border-[#DCD8E4] bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#2B3044] hover:bg-[#FAFAFD] disabled:opacity-50"
                    title="Copy the private key to the clipboard"
                    @click="copyPem(c, 'key')"
                  >
                    {{ copied === `${c.name}:key` ? 'Copied!' : 'Key' }}
                  </button>

                  <button
                    type="button"
                    :disabled="!clipboard"
                    class="rounded-[8px] border border-[#DCD8E4] bg-white px-3 py-1.5 text-[12.5px] font-bold text-[#2B3044] hover:bg-[#FAFAFD] disabled:opacity-50"
                    title="Copy certificate and chain to the clipboard"
                    @click="copyPem(c, 'fullchain')"
                  >
                    {{ copied === `${c.name}:fullchain` ? 'Copied!' : 'Fullchain' }}
                  </button>
                  <button
                    type="button"
                    class="rounded-[8px] border border-[#DCD8E4] bg-white p-1.5 text-[#2457C5] hover:bg-[#F5F8FE]"
                    title="Show certificate details"
                    :aria-label="`Show details for ${trimDot(c.name)}`"
                    @click="details = c"
                  >
                    <UIcon name="i-lucide-badge-check" class="size-4" />
                  </button>
                  <button
                    type="button"
                    class="rounded-[8px] border border-[#DCD8E4] bg-white p-1.5 text-[#4B5063] hover:bg-[#FAFAFD]"
                    title="Download the full chain as a .pem file"
                    @click="downloadPem(c, 'fullchain')"
                  >
                    <UIcon name="i-lucide-download" class="size-4" />
                  </button>
                                    <!--
                    Public certificates are in the Certificate Transparency
                    logs, so crt.sh can show the issued certificate itself. For
                    a private CA the link would always be a dead end, so the
                    button is not drawn at all rather than shown greyed out.
                  -->
                  <a
                    v-if="caIsPublic"
                    :href="`https://crt.sh/?CN=${trimDot(c.name)}&match=LIKE`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="flex items-center rounded-[8px] border border-[#DCD8E4] bg-white p-1.5 text-[#4B5063] hover:bg-[#FAFAFD]"
                    title="Look this certificate up on crt.sh (opens a new tab)"
                    :aria-label="`Look up ${trimDot(c.name)} on crt.sh`"
                  >
                    <UIcon name="i-lucide-external-link" class="size-4" />
                  </a>
                  
                  <button
                    type="button"
                    :disabled="!loggedIn"
                    class="rounded-[8px] border border-[#F3C9D2] bg-white p-1.5 text-[#C8364B] hover:bg-[#FDF2F4] disabled:opacity-40"
                    :title="loggedIn ? 'Delete this certificate' : 'Sign in to delete certificates'"
                    @click="askDelete(c)"
                  >
                    <UIcon name="i-lucide-trash-2" class="size-4" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!visibleCrts.length">
              <td colspan="5" class="px-5 py-10 text-center text-[15px] text-[#4B5063]">
                <template v-if="query">No certificate matches “{{ query }}”.</template>
                <template v-else-if="crts.length">All certificates of this CA have expired.</template>
                <template v-else>No certificates issued by this CA yet.</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Count line, expired switch and pager -->
      <div class="flex flex-wrap items-center justify-between gap-4">
        <p class="text-[13px] text-[#4B5063]">
          <template v-if="total">
            Showing {{ from }}–{{ to }} of {{ total }}
            {{ total === 1 ? 'certificate' : 'certificates' }}
            <template v-if="query">matching “{{ query }}”</template>
          </template>
          <template v-else>No certificates to show</template>
        </p>

        <!-- Only rendered once there is more than one page to turn to. -->
        <div class="flex items-center gap-3">
          <!-- Always offered, also on a single page: it is the way back to a
               smaller size, and hiding it would strand someone on 100. -->
          <label class="flex items-center gap-2 text-[13px] text-[#4B5063]">
            <span>Rows</span>
            <select
              v-model.number="perPage"
              class="h-8 rounded-[8px] border border-[#ECE7EE] bg-white px-2 text-[13px] text-[#12172B] focus:border-[#2457C5] focus:outline-none"
            >
              <option v-for="n in perPageOptions" :key="n" :value="n">{{ n }}</option>
            </select>
          </label>

          <!-- Only rendered once there is more than one page to turn to. -->
          <nav v-if="pageCount > 1" class="flex items-center gap-1" aria-label="Pagination">
          <button
            type="button"
            class="flex size-8 items-center justify-center rounded-[8px] border border-[#ECE7EE] bg-white text-[#4B5063] hover:bg-[#FAFAFD] disabled:opacity-40"
            :disabled="page === 1"
            aria-label="Previous page"
            @click="goTo(page - 1)"
          >
            <UIcon name="i-lucide-chevron-left" class="size-4" />
          </button>

          <template v-for="(p, i) in pages" :key="i">
            <span v-if="p === null" class="px-1 text-[13px] text-[#9A97A6]" aria-hidden="true">…</span>
            <button
              v-else
              type="button"
              class="flex size-8 items-center justify-center rounded-[8px] border text-[13px] font-bold"
              :class="p === page
                ? 'border-[#2457C5] bg-[#F3F7FE] text-[#2457C5]'
                : 'border-[#ECE7EE] bg-white text-[#4B5063] hover:bg-[#FAFAFD]'"
              :aria-current="p === page ? 'page' : undefined"
              :aria-label="`Page ${p}`"
              @click="goTo(p)"
            >
              {{ p }}
            </button>
          </template>

          <button
            type="button"
            class="flex size-8 items-center justify-center rounded-[8px] border border-[#ECE7EE] bg-white text-[#4B5063] hover:bg-[#FAFAFD] disabled:opacity-40"
            :disabled="page === pageCount"
            aria-label="Next page"
            @click="goTo(page + 1)"
          >
            <UIcon name="i-lucide-chevron-right" class="size-4" />
          </button>
        </nav>
      </div>
      </div>
    </template>

        <!-- Certificate details, including the alternative names -->
    <CertDetails
      :crt="details"
      :ca-id="caId"
      :ca-name="ca?.name || caId"
      :ca-type="ca?.type"
      @close="details = null"
    />
    <!--
      Delete confirmation. Hand-rolled rather than a library dialog so it keeps
      working regardless of the component library in use.
    -->
    <div
      v-if="pending"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#12172B]/40 px-4"
      role="dialog"
      aria-modal="true"
      @click.self="cancelDelete"
    >
        <div class="flex w-full max-w-115 flex-col gap-4 rounded-[18px] bg-white p-6">       
        <div class="flex items-start gap-3 rounded-[12px] bg-[#FDF0D5] px-4 py-3">
          <span aria-hidden="true">⚠️</span>
          <p class="text-[14px] font-bold text-[#7A4A12]">This action cannot be undone.</p>
        </div>

        <p class="text-[15px] text-[#2B3044]">Delete this certificate?</p>
        <p class="break-all text-center font-mono text-[15px] font-bold text-[#C8364B]">{{ pending }}</p>

        <p class="text-[12.5px] leading-snug text-[#4B5063]">
          You can claim the same name again later; a new key is generated in that
          case. Depending on the CA the certificate is revoked before deletion.
        </p>

        <p v-if="deleteError" class="rounded-[10px] bg-[#FDF2F4] px-3.5 py-2.5 font-mono text-[12.5px] text-[#C8364B]">
          {{ deleteError }}
        </p>

        <div class="flex justify-end gap-3">
          <UButton
            variant="outline"
            color="neutral"
            :disabled="deleting"
            class="rounded-[10px] border-[#DCD5E0] bg-white px-4 text-[#4B5063]"
            @click="cancelDelete"
          >
            Cancel
          </UButton>
          <UButton
            :loading="deleting"
            :disabled="!loggedIn"
            class="rounded-[10px] bg-[#C8364B] px-5 font-bold text-white hover:bg-[#a82c3e]"
            @click="confirmDelete"
          >
            Delete
          </UButton>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Crt } from '~/composables/useDns3l'

/**
 * Certificates issued by one certificate authority.
 *
 * Scope of this page
 * ------------------
 * This is the only place that loads a full certificate list, which is why it
 * is also the only place that can sort and filter by expiry: the daemon offers
 * `search`, `suffix`, `limit` and `offset`, but no sort parameter, and orders
 * by domain name (ca/state/dbstate.go). Doing it here is correct as long as
 * the list is fully loaded - if CAs ever grow into the thousands, this is the
 * spot that needs server-side support, not the overview page.
 *
 * Both the CA metadata and the certificates come from the shared composables,
 * so navigating here from the overview reuses data already in memory, and the
 * mock/live decision is made in the $api plugin as everywhere else.
 */


/** Below this they are critical - roughly a long weekend to react. */
const CRITICAL_DAYS = 7

const route = useRoute()
const router = useRouter()
const { $api, $auth } = useNuxtApp()

const caId = String(route.params.ca)

const caList = useCaList()
const certs = useCertificates(caId)

const crts = certs.data
const listLoading = computed(() => caList.loading.value || certs.loading.value)
const error = computed(() => caList.error.value || certs.error.value)

const ca = computed(() => caList.data.value.find(c => c.id === caId))
const caIsPublic = computed(() => ca.value?.type !== 'private')
const loggedIn = computed(() => !!$auth?.loggedIn)

/**
 * An unknown CA id in the URL is a dead end - send the user back to the list
 * instead of showing an empty table. Only after the list loaded successfully,
 * otherwise a slow request would bounce everyone out.
 */
watch(caList.status, (s) => {
  if (s === 'success' && !caList.data.value.some(c => c.id === caId)) router.replace('/browse')
}, { immediate: true })

/* --- Validity helpers -------------------------------------------------- */

const DAY = 24 * 60 * 60 * 1000
const daysLeft = (c: Crt) => Math.max(0, Math.floor((+new Date(c.validTo) - Date.now()) / DAY))
const isExpired = (c: Crt) => +new Date(c.validTo) <= Date.now()

/** Tint the whole row for the cases that need attention. */
const rowTone = (c: Crt) =>
  isExpired(c) ? 'bg-[#FAFAFB]' : daysLeft(c) <= CRITICAL_DAYS ? 'bg-[#FDF5F6]' : ''

/* --- Listing ----------------------------------------------------------- */

/**
 * Which group the chips are showing.
 *
 * Replaces the old show/hide switch for expired entries: that was the same
 * question asked for one state only, and the chip row answers it for all
 * four without a second control.
 */
const STATES = ['all', 'valid', 'due', 'overdue', 'expired'] as const
type Chip = typeof STATES[number]

const chipLabel: Record<Chip, string> = {
  all: 'All', valid: 'Valid', due: 'Renewal due', overdue: 'Overdue', expired: 'Expired'
}
const chipDot: Record<Chip, string> = {
  all: 'bg-[#C9CDD9]',
  valid: 'bg-[#2B3044]',
  due: 'bg-[#2457C5]',
  overdue: 'bg-[#D97706]',
  expired: 'bg-[#C8364B]'
}

const chip = ref<Chip>('all')
const sorted = computed(() =>
  [...crts.value].sort((a, b) => +new Date(a.validTo) - +new Date(b.validTo))
)

/* --- Search ------------------------------------------------------------ */

/**
 * Filters the loaded list in the browser rather than through the API.
 *
 * The daemon's `search` parameter matches only the certificate's primary
 * name, and only against the reversed FQDN - `example.com` without a
 * trailing dot finds nothing. Since the full list is loaded here anyway, a
 * local filter is both more forgiving and more useful: it covers the serial
 * number and who claimed the certificate as well.
 */
const query = ref('')

/** Everything a certificate can be found by, as one lowercase string. */
const haystack = (c: Crt) =>
  [c.name, c.serial, c.claimedBy?.name, c.claimedBy?.email]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

/** Several words narrow the result instead of widening it: all must match. */
const terms = computed(() => query.value.toLowerCase().split(/\s+/).filter(Boolean))

const found = computed(() => {
  if (!terms.value.length) return sorted.value
  return sorted.value.filter((c) => {
    const text = haystack(c)
    return terms.value.every(t => text.includes(t))
  })
})

/**
 * Counted within the search result, not across everything: a chip reading
 * "3 expired" above a filtered list would be describing a list nobody is
 * looking at.
 */
const counts = computed(() => {
  const n: Record<Chip, number> = { all: found.value.length, valid: 0, due: 0, overdue: 0, expired: 0 }
  for (const c of found.value) n[certState(c)]++
  return n
})

const visibleCrts = computed(() =>
  chip.value === 'all' ? found.value : found.value.filter(c => certState(c) === chip.value)
)

/* --- Paging ------------------------------------------------------------ */

/**
 * 25 rows per page, cut from the list that is already sorted and filtered
 */
const { page, pageCount, pageItems, pages, from, to, total, perPage, go } =
  usePagination(visibleCrts, 25)

/** The sizes offered in the dropdown. */
const perPageOptions = [10, 25, 50, 100]

const tableTop = useTemplateRef<HTMLElement>('tableTop')

/**
 * Turning a page scrolls back to the top of the table.
 *
 * With 25 rows the pager sits below the fold, so without this the next page
 * would start wherever the previous one ended, its first rows unseen.
 */
const goTo = (p: number) => {
  go(p)
  tableTop.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// A changed chip or search term changes what the list contains. Starting over
// at the top is less confusing than landing mid-list on a page that now holds
// different certificates. `go`, not `goTo`: scrolling belongs to turning a
// page, not to typing.
watch([chip, query], () => go(1))

/* --- PEM actions -------------------------------------------------------- */

const clipboard = ref(false)
onMounted(() => { clipboard.value = !!navigator.clipboard })

/** Key of the button currently showing its "Copied!" state. */
const copied = ref('')

/**
 * Copy one PEM object to the clipboard.
 *
 * The PEM payload is fetched once per certificate and cached on the object
 * itself (useCertificates enables deep reactivity for exactly this), so
 * copying key and fullchain in a row costs a single request.
 */
async function copyPem(c: Crt, part: 'key' | 'fullchain' | 'cert' | 'chain' | 'root') {
  try {
    if (!c.loaded) {
      // Fetched once per certificate and cached on the object itself, so
      // copying key and fullchain in a row costs a single request.
      c.pem = await $api<Record<string, string>>(`/ca/${caId}/crt/${trimDot(c.name)}/pem`)
      c.loaded = true
    }

    // Indexed access is `string | undefined`, and a CA may not provide every
    // PEM object - so check instead of asserting.
    const value = c.pem?.[part]
    if (!value) throw new Error(`This certificate has no "${part}" PEM object.`)

    await navigator.clipboard.writeText(value)
    copied.value = `${c.name}:${part}`
    setTimeout(() => { copied.value = '' }, 1300)
  } catch (e) {
    useNotification().notify('PEM could not be loaded: ' + apiErrorText(e), 'error')
  }
}

/**
 * Download a PEM object as a file.
 *
 * A plain <a href> cannot be used: the endpoint requires the bearer token that
 * $api adds automatically. Fetching through the client and handing the browser
 * a temporary blob URL keeps the token out of the address bar and history.
 */
async function downloadPem(c: Crt, part: 'fullchain' | 'key' | 'cert' | 'chain' | 'root') {
  try {
    const pem = await $api(`/ca/${caId}/crt/${trimDot(c.name)}/pem/${part}`, { responseType: 'text' })
    const url = URL.createObjectURL(new Blob([pem as string], { type: 'application/x-pem-file' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `${trimDot(c.name)}.${part}.pem`
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    useNotification().notify('Download failed: ' + apiErrorText(e), 'error')
  }
}
/* --- Details ------------------------------------------------------------ */

/**
 * The certificate whose details are open; null means no dialog.
 *
 * The row object itself is handed over, not a copy, so the PEM the dialog
 * fetches is cached on the same object the copy and download buttons use.
 */
const details = ref<Crt | null>(null)
  
/* --- Deletion ----------------------------------------------------------- */

/** Name of the certificate awaiting confirmation; empty means no dialog. */
const pending = ref('')
const deleting = ref(false)
const deleteError = ref('')

function askDelete(c: Crt) {
  pending.value = trimDot(c.name)
  deleteError.value = ''
}

function cancelDelete() {
  if (deleting.value) return
  pending.value = ''
  deleteError.value = ''
}

/**
 * Delete through the API and refresh the shared list.
 *
 * Errors stay inside the dialog on purpose, so the name is still on screen
 * and the user can read what went wrong before deciding what to do.
 */
async function confirmDelete() {
  deleting.value = true
  deleteError.value = ''
  try {
    await $api(`/ca/${caId}/crt/${pending.value}`, { method: 'DELETE' })
    pending.value = ''
    await certs.refresh()
  } catch (e) {
    deleteError.value = apiErrorText(e)
  } finally {
    deleting.value = false
  }
}

/* --- Formatting --------------------------------------------------------- */

/** DNS names may be fully qualified with a trailing dot; URLs and files are not. */
const trimDot = (n: string) => n.replace(/\.$/, '')

/** Serial numbers are stored as decimals; crt.sh looks them up in hex. */
const serialToHex = (s: string) => BigInt(s).toString(16)

const formatDate = (d: string) => new Date(d).toLocaleDateString('de-DE', { dateStyle: 'medium' })
const formatTime = (d: string) => new Date(d).toLocaleTimeString('de-DE', { timeStyle: 'medium' })
</script>