<template>
  <div
    v-if="claim"
    class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#12172B]/40 p-4 sm:items-center"
    role="dialog"
    aria-modal="true"
    aria-labelledby="claim-progress-title"
    @click.self="settled && clear()"
  >
    <div class="flex w-full max-w-117.5 flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_32px_64px_-24px_rgba(18,23,43,0.5)]">

      <header class="flex items-start gap-3 px-5 pt-5">
        <span
          class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border"
          :class="skin.ring"
          aria-hidden="true"
        >
          <!-- Spinning while it runs, a plain mark once it is settled. -->
          <svg v-if="claim.phase === 'running'" viewBox="0 0 24 24" fill="none" :stroke="skin.stroke"
               stroke-width="2.4" stroke-linecap="round" class="size-3.5 animate-spin">
            <path d="M21 12a9 9 0 1 1-6.2-8.6" />
          </svg>
          <svg v-else-if="claim.phase === 'detached'" viewBox="0 0 24 24" fill="none" :stroke="skin.stroke"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="size-3.25">
            <path d="M12 7v6" /><path d="M12 17h.01" />
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" :stroke="skin.stroke"
               stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="size-3.25">
            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
          </svg>
        </span>

        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id="claim-progress-title" class="text-[16px] font-extrabold" :class="skin.title">
            {{ heading }}
          </h2>
          <p class="text-[13px] leading-snug text-[#4B5063]">
            <span class="font-mono">{{ claim.name }}</span>{{ subtitle }}
          </p>
        </div>

        <!--
          No way out while the request runs: there is nothing to cancel, the
          daemon finishes regardless, and a dismissed dialog would leave the
          user with no idea whether a certificate is on its way.
        -->
        <button
          v-if="settled"
          type="button"
          class="appearance-none rounded-full border-0 bg-transparent p-1.5 text-[#4B5063] transition-colors hover:bg-[#F3F2F7]"
          aria-label="Close"
          @click="clear()"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
               stroke-linecap="round" stroke-linejoin="round" class="size-4">
            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
          </svg>
        </button>
      </header>

      <dl
        class="m-4 grid grid-cols-[110px_minmax(0,1fr)] gap-x-4 gap-y-2 rounded-[12px] px-4 py-3.5 text-[13px]"
        :class="skin.panel"
      >
        <dt class="text-[#4B5063]">Common name</dt>
        <dd class="m-0 break-all font-mono text-[#12172B]">{{ claim.name }}</dd>

        <dt class="text-[#4B5063]">CA</dt>
        <dd class="m-0 font-mono text-[#12172B]">{{ claim.caId }}</dd>

        <dt class="text-[#4B5063]">Started</dt>
        <dd class="m-0 text-[#12172B]">{{ startedAt }} · {{ ago }}</dd>

        <template v-if="claim.phase === 'refused'">
          <dt class="text-[#4B5063]">Reason</dt>
          <dd class="m-0 break-all font-mono text-[#C8364B]">{{ claim.error }}</dd>
        </template>
      </dl>

      <p class="px-5 pb-1 text-[13px] leading-relaxed text-[#2B3044]">{{ message }}</p>

      <footer class="mt-3 flex flex-wrap justify-end gap-3 border-t border-[#F0EEF4] px-5 py-4">
        <span v-if="!settled" class="mr-auto self-center font-mono text-[12px] text-[#4B5063]">
          {{ clock }}
        </span>

        <UButton
          v-if="claim.phase === 'refused'"
          class="rounded-[9px] bg-brand-500 px-4 font-bold text-white hover:bg-[#c40069]"
          @click="clear()"
        >
          Edit and retry
        </UButton>

        <UButton
          v-if="settled"
          :variant="claim.phase === 'refused' ? 'outline' : 'solid'"
          :color="claim.phase === 'refused' ? 'neutral' : undefined"
          :class="claim.phase === 'refused'
            ? 'rounded-[9px] border-[#DCD5E0] bg-white px-4 text-[#4B5063]'
            : 'rounded-[9px] bg-brand-500 px-4 font-bold text-white hover:bg-[#c40069]'"
          @click="goToList"
        >
          Go to my certificates →
        </UButton>

        <span v-else class="self-center text-[12.5px] text-[#4B5063]">
          Please keep this page open
        </span>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * The claim while it is on its way, in the same shell as ClaimSuccess.
 *
 * The daemon handles a claim synchronously and reports no progress
 * (ClaimCertificate ends in trl.Commit()), so this dialog has nothing to
 * count down. What it owes the user is the reason for the silence, the
 * elapsed time, and the plain instruction not to send the request twice.
 *
 * On success the page clears this and opens ClaimSuccess, so the two dialogs
 * read as one window carried through to the end.
 */
const { claim, clear } = useClaimProgress()
const router = useRouter()

/** Nothing more will happen on its own - the user may close it. */
const settled = computed(() => !!claim.value && claim.value.phase !== 'running')

// Only to keep "3 minutes ago" and the clock honest.
const now = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | undefined
onMounted(() => { ticker = setInterval(() => { now.value = Date.now() }, 1000) })
onScopeDispose(() => { if (ticker) clearInterval(ticker) })

const seconds = computed(() =>
  claim.value ? Math.floor((now.value - claim.value.startedAt) / 1000) : 0
)
const minutes = computed(() => Math.floor(seconds.value / 60))

const clock = computed(() =>
  `${String(minutes.value).padStart(2, '0')}:${String(seconds.value % 60).padStart(2, '0')}`
)

const ago = computed(() =>
  minutes.value < 1 ? 'under a minute ago'
    : minutes.value === 1 ? '1 minute ago'
      : `${minutes.value} minutes ago`
)

const startedAt = computed(() =>
  claim.value
    ? new Date(claim.value.startedAt).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    : ''
)

const heading = computed(() => {
  if (!claim.value) return ''
  if (claim.value.phase === 'detached') return 'Probably issued'
  if (claim.value.phase === 'refused') return 'Request refused'
  return minutes.value >= 2 ? 'Still working on it' : 'Issuing your certificate'
})

const subtitle = computed(() => ({
  running: ' is being issued.',
  detached: ' was most likely issued.',
  refused: ' was not issued.'
}[claim.value?.phase ?? 'running']))

const message = computed(() => {
  if (!claim.value) return ''
  if (claim.value.phase === 'detached') {
    return 'The connection dropped while the certificate was being issued. DNS3L sets no timeouts of its own and carries on regardless, so the certificate is usually created anyway. Look in the certificate list before requesting it again - a second request for the same name goes through the certificate authority all over again.'
  }
  if (claim.value.phase === 'refused') {
    return 'The backend rejected the request, so nothing was issued and nothing needs cleaning up. Correct the input and try again.'
  }
  return minutes.value >= 2
    ? 'This is taking longer than usual. The request is still running and does not need to be repeated.'
    : 'DNS3L is publishing the DNS challenge record and waiting for the certificate authority to validate it. This usually takes one to three minutes.'
})

/** Blue while it works, amber when unclear, red only for a real refusal. */
const skin = computed(() => ({
  running: { ring: 'border-[#9FB2D8]', stroke: '#2457C5', title: 'text-[#17386F]', panel: 'bg-[#F3F7FE]' },
  detached: { ring: 'border-[#E3CBA0]', stroke: '#9A5B1E', title: 'text-[#7A4A12]', panel: 'bg-[#FDF8EE]' },
  refused: { ring: 'border-[#F3C9D2]', stroke: '#C8364B', title: 'text-[#C8364B]', panel: 'bg-[#FDF2F4]' }
}[claim.value?.phase ?? 'running']))

function goToList() {
  const caId = claim.value?.caId
  clear()
  if (caId) router.push(`/browse/${caId}`)
}

/** Escape closes, but only once there is nothing left to wait for. */
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && settled.value) clear()
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>