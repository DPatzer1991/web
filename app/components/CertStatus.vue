<template>
  <div class="flex w-full flex-col">
    <!-- The verdict, and the one figure that follows from it -->
    <div class="flex items-baseline justify-between gap-2">
      <span class="text-[13px] font-bold" :style="{ color: tone }">{{ label }}</span>
      <span class="text-[11.5px] text-[#6B7085]">{{ note }}</span>
    </div>

    <!--
      The lifetime from claim to expiry. The dot is today; the hatched stretch
      begins at the renewal date, where the certificate still works but should
      have been replaced already. A bar that only showed "days left" cannot
      express that: a healthy Let's Encrypt certificate sits at 27 days and
      would look alarming, while one whose renewal failed a month ago looks
      fine right up to the last day.
    -->
    <div class="relative mt-1.5 h-1.5 w-full rounded-full bg-[#ECE9F1]">
      <div
        class="absolute inset-y-0 right-0 rounded-full"
        :style="{ left: `${renewalPct}%`, background: hatch }"
      />
      <div
        class="absolute inset-y-0 left-0 rounded-full"
        :style="{ width: `${nowPct}%`, background: tone }"
      />
      <span
        class="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
        :style="{ left: `${nowPct}%`, background: tone }"
      />
    </div>

    <!-- Claim date, renewal date under its marker, expiry date -->
    <div class="relative mt-1 h-3.5 text-[10.5px] leading-none text-[#9A97A6]">
      <span class="absolute left-0 top-0">{{ short(claimedOn) }}</span>
      <span
        class="absolute top-0 -translate-x-1/2 font-bold text-[#6B7085]"
        :style="{ left: `${labelPct}%` }"
      >↻{{ short(renewalIso) }}</span>
      <span class="absolute right-0 top-0">{{ short(validTo) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * The status cell of the certificate table.
 *
 * Built around nextRenewal rather than the expiry date, because that is the
 * date DNS3L itself acts on: the daily renewal job replaces a certificate
 * once the configured fraction of its lifetime has passed
 * (relativeLifetimeUntilRenew, 0.7 by default). A certificate past that date
 * and still in place means a renewal did not happen - that is the thing worth
 * a colour, not a small number of days left.
 */
const props = defineProps<{
  claimedOn: string
  validTo: string
  /** Optional: older daemons and the mock may not send it. */
  nextRenewal?: string
}>()

const DAY = 86_400_000
/** Matches the daemon's default, used only when nextRenewal is missing. */
const RENEW_AT = 0.7

const ms = (iso?: string) => (iso ? new Date(iso).getTime() : Number.NaN)
const now = Date.now()

const start = computed(() => ms(props.claimedOn))
const end = computed(() => ms(props.validTo))

/** Falls back to the daemon's own formula so the cell is never blank. */
const renewal = computed(() => {
  const given = ms(props.nextRenewal)
  if (!Number.isNaN(given)) return given
  return start.value + (end.value - start.value) * RENEW_AT
})

const renewalIso = computed(() => new Date(renewal.value).toISOString())

const span = computed(() => Math.max(1, end.value - start.value))
const pct = (at: number) =>
  Math.min(100, Math.max(0, ((at - start.value) / span.value) * 100))

const nowPct = computed(() => pct(now))
const renewalPct = computed(() => pct(renewal.value))
/** Kept off the edges so it cannot sit on top of the two dates beside it. */
const labelPct = computed(() => Math.min(85, Math.max(15, renewalPct.value)))

const until = (at: number) => Math.ceil((at - now) / DAY)
const since = (at: number) => Math.floor((now - at) / DAY)
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

type State = 'expired' | 'overdue' | 'due' | 'valid'

/**
 * Order matters: expiry outranks everything, and a renewal date within the
 * next day is tonight's job rather than a problem.
 */
const state = computed<State>(() => {
  if (end.value <= now) return 'expired'
  if (since(renewal.value) >= 1) return 'overdue'
  if (renewal.value <= now + DAY) return 'due'
  return 'valid'
})

const label = computed(() => ({
  expired: 'Expired',
  overdue: `Overdue ${plural(since(renewal.value), 'day')}`,
  due: 'Renewal due',
  valid: 'Valid'
}[state.value]))

const note = computed(() => ({
  expired: `since ${plural(since(end.value), 'day')}`,
  overdue: `expires in ${plural(until(end.value), 'day')}`,
  due: "tonight's run",
  valid: `renews in ${plural(until(renewal.value), 'day')}`
}[state.value]))

/*
 * Overdue is orange, not red: the certificate still works, a renewal just did
 * not happen. Red stays with Expired, where something has actually stopped
 * working - otherwise both look equally final and the distinction is lost.
 */
const tone = computed(() => ({
  expired: '#C8364B',
  overdue: '#D97706',
  due: '#2457C5',
  valid: '#2B3044'
}[state.value]))

const hatch = computed(() =>
  `repeating-linear-gradient(45deg, ${tone.value}55 0 2px, transparent 2px 5px)`
)

const short = (iso: string) =>
  new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
</script>