<template>
  <div
    v-if="crt"
    class="fixed inset-0 z-50 flex items-center justify-center bg-[#12172B]/40 px-4"
    role="dialog"
    aria-modal="true"
    :aria-label="`Certificate details for ${name}`"
    @click.self="emit('close')"
    @keydown.esc="emit('close')"
  >
    <div class="flex max-h-[calc(100dvh-64px)] w-full max-w-150 flex-col rounded-[18px] bg-white">

      <!-- ── Head ───────────────────────────────────── -->
      <div class="flex items-start gap-3 border-b border-[#F0EEF4] px-6 py-4">
        <span
          aria-hidden="true"
          class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#E6EEFC] text-[#2457C5]"
        >
          <UIcon name="i-lucide-badge-check" class="size-5" />
        </span>

        <span class="flex min-w-0 flex-col">
          <span class="text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">Certificate</span>
          <span class="break-all font-mono text-[15px] font-bold text-[#12172B]">{{ name }}</span>
        </span>

        <button
          type="button"
          aria-label="Close"
          class="ml-auto flex size-8 shrink-0 items-center justify-center rounded-full text-[#4B5063] hover:bg-[#F3F2F7]"
          @click="emit('close')"
        >✕</button>
      </div>

      <!-- ── Body ───────────────────────────────────── -->
      <div class="flex flex-col gap-5 overflow-y-auto px-6 py-5">

        <!-- Issued for: the part the API does not tell us -->
        <section class="flex flex-col gap-2">
          <h3 class="text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">Issued for</h3>

          <dl class="m-0 grid grid-cols-[108px_minmax(0,1fr)] sm:grid-cols-[132px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[13.5px]">
            <dt class="text-[#4B5063]">Common name</dt>
            <dd class="m-0 break-all font-mono text-[#12172B]">{{ crt.subjectCN || name }}</dd>

            <dt class="text-[#4B5063]">Wildcard</dt>
            <dd class="m-0 text-[#12172B]">{{ crt.wildcard ? 'yes' : 'no' }}</dd>

            <dt class="text-[#4B5063]">
              Alternative names
              <span v-if="sans?.length" class="font-bold text-[#12172B]">({{ sans.length }})</span>
            </dt>
            <dd class="m-0 flex min-w-0 flex-col gap-1.5">
              <!-- Four states, and each one says plainly which it is -->
              <template v-if="sans?.length">
                <span
                  v-for="s in sans"
                  :key="s"
                  class="break-all font-mono text-[#12172B]"
                >{{ s }}</span>
              </template>

              <span v-else-if="sans" class="text-[#4B5063]">none</span>

              <span v-else-if="loadError" class="flex flex-col gap-1">
                <span class="text-[#C8364B]">{{ loadError }}</span>
                <button
                  type="button"
                  class="self-start text-[12.5px] font-bold text-[#2457C5] underline"
                  @click="load"
                >Try again</button>
              </span>

              <span v-else class="flex flex-col items-start gap-1.5">
                <span class="text-[#4B5063]">Not read yet — they are only in the certificate itself.</span>
                <UButton
                  size="xs"
                  :loading="loading"
                  class="rounded-[8px] bg-navy-800 px-3 font-bold text-white hover:bg-[#16203a]"
                  @click="load"
                >
                  Read the certificate
                </UButton>
                <span class="text-[11.5px] text-[#9A5B1E]">
                  Fetches the certificate from the endpoint, which the daemon counts as an access.
                </span>
              </span>
            </dd>
          </dl>
        </section>

        <!-- Issued by -->
        <section class="flex flex-col gap-2 border-t border-[#F0EEF4] pt-4">
          <h3 class="text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">Issued by</h3>

          <dl class="m-0 grid grid-cols-[108px_minmax(0,1fr)] sm:grid-cols-[132px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[13.5px]">
            <dt class="text-[#4B5063]">Authority</dt>
            <dd class="m-0 text-[#12172B]">{{ caName }}<span v-if="caType" class="text-[#4B5063]"> · {{ caType }}</span></dd>

            <template v-if="crt.issuerCN">
              <dt class="text-[#4B5063]">Issuer</dt>
              <dd class="m-0 break-all font-mono text-[#12172B]">{{ crt.issuerCN }}</dd>
            </template>

            <dt class="text-[#4B5063]">Serial</dt>
            <dd class="m-0 flex min-w-0 flex-col">
              <span class="break-all font-mono text-[#12172B]">{{ crt.serial }}</span>
              <span class="break-all font-mono text-[11.5px] text-[#4B5063]">{{ serialHex }}</span>
            </dd>

            <template v-if="print">
              <dt class="text-[#4B5063]">SHA-256</dt>
              <dd class="m-0 break-all font-mono text-[11.5px] text-[#12172B]">{{ print }}</dd>
            </template>
          </dl>
        </section>

        <!-- Validity -->
        <section class="flex flex-col gap-2 border-t border-[#F0EEF4] pt-4">
          <h3 class="text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">Validity</h3>

          <dl class="m-0 grid grid-cols-[108px_minmax(0,1fr)] sm:grid-cols-[132px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[13.5px]">
            <dt class="text-[#4B5063]">Claimed on</dt>
            <dd class="m-0 text-[#12172B]">{{ date(crt.claimedOn) }}</dd>

            <dt class="text-[#4B5063]">Valid until</dt>
            <dd class="m-0 text-[#12172B]">{{ date(crt.validTo) }}</dd>

            <template v-if="crt.nextRenewal">
              <dt class="text-[#4B5063]">Next renewal</dt>
              <dd class="m-0 text-[#12172B]">{{ date(crt.nextRenewal) }}</dd>
            </template>

            <dt class="text-[#4B5063]">Renewed</dt>
            <dd class="m-0 text-[#12172B]">{{ crt.renewCount }}× so far</dd>
          </dl>
        </section>

        <!-- Usage: the counters the "read the certificate" button moves -->
        <section class="flex flex-col gap-2 border-t border-[#F0EEF4] pt-4">
          <h3 class="text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">Use</h3>

          <dl class="m-0 grid grid-cols-[108px_minmax(0,1fr)] sm:grid-cols-[132px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[13.5px]">
            <dt class="text-[#4B5063]">Claimed by</dt>
            <dd class="m-0 break-all text-[#12172B]">
              {{ crt.claimedBy?.name || '—' }}
              <span v-if="crt.claimedBy?.email" class="text-[#4B5063]">· {{ crt.claimedBy.email }}</span>
            </dd>

            <dt class="text-[#4B5063]">Last fetched</dt>
            <dd class="m-0 text-[#12172B]">
              {{ crt.lastAccess ? date(crt.lastAccess) : 'never' }}
            </dd>
          </dl>
        </section>
      </div>

      <!-- ── Foot ───────────────────────────────────── -->
      <div class="flex justify-end gap-3 border-t border-[#F0EEF4] px-6 py-4">
        <UButton
          variant="outline"
          color="neutral"
          class="rounded-[10px] border-[#DCD5E0] bg-white px-4 text-[#4B5063]"
          @click="emit('close')"
        >
          Close
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Crt } from '~/composables/useDns3l'

/**
 * What a certificate really contains, in the shape a browser shows it.
 *
 * Everything here except the alternative names and the fingerprint is already
 * in the list response, so the dialog opens instantly and costs no request.
 *
 * The names are the exception, and the reason this dialog exists: the API does
 * not return them (CertInfo has no field for it, even though the SQL behind it
 * reads them). They are in the certificate, so they are read from the PEM - but
 * only when the user asks, because fetching a PEM makes the daemon count an
 * access, and "last fetched" is how people tell a live certificate from a
 * forgotten one.
 *
 * When the backend starts sending the names, `crt.san` fills in and the button
 * never appears. Nothing here needs changing for that.
 */
const props = defineProps<{
  crt: Crt | null
  caId: string
  caName: string
  caType?: string
}>()

const emit = defineEmits<{ close: [] }>()

const { $api } = useNuxtApp()

const trimDot = (n: string) => n.replace(/\.$/, '')
const date = (d: string) => (d ? new Date(d).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

const name = computed(() => (props.crt ? trimDot(props.crt.name) : ''))

const serialHex = computed(() => {
  try {
    return BigInt(props.crt?.serial ?? '0').toString(16).toUpperCase()
  } catch {
    return ''
  }
})

const loading = ref(false)
const loadError = ref('')
const parsed = ref<string[] | null>(null)
const print = ref('')

/**
 * The names, from whichever source already has them.
 *
 * null means "not known yet" and is what draws the button - distinct from an
 * empty list, which is a certificate with no alternative names at all.
 */
const sans = computed<string[] | null>(() => {
  const fromApi = props.crt?.san
  if (Array.isArray(fromApi)) return fromApi
  return parsed.value
})

/** Start over whenever another certificate is shown. */
watch(() => props.crt, (c) => {
  parsed.value = null
  print.value = ''
  loadError.value = ''
  // Already fetched for a copy or download? Then read it for free.
  if (c?.loaded && c.pem) readFrom(c.pem)
}, { immediate: true })

function readFrom(pem: Record<string, string>) {
  const text = pem.cert || pem.fullchain
  if (!text) return

  const der = derFromPem(text)
  const names = der ? sansFromDer(der) : null

  if (!der || !names) {
    loadError.value = 'The certificate could not be read.'
    return
  }

  parsed.value = names
  if (der) fingerprint(der).then((f) => { print.value = f ?? '' })
}

async function load() {
  const c = props.crt
  if (!c || loading.value) return

  loading.value = true
  loadError.value = ''
  try {
    if (!c.loaded) {
      // Cached on the certificate itself, exactly as copy and download do -
      // so opening this twice costs one access, not two.
      c.pem = await $api<Record<string, string>>(`/ca/${props.caId}/crt/${trimDot(c.name)}/pem`)
      c.loaded = true
    }
    readFrom(c.pem ?? {})
  } catch (e) {
    loadError.value = 'Could not be fetched: ' + apiErrorText(e)
  } finally {
    loading.value = false
  }
}
</script>