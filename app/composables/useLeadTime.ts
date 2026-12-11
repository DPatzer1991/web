/**
 * The manager path's lead-time comparison: how long one certificate takes
 * today versus the two minutes DNS3L needs.
 *
 * The visitor enters their own lead time in minutes, hours or days. Everything
 * else follows from it: the two bars, how many certificates DNS3L would have
 * delivered in the same window, the waiting time across a year of 47-day
 * certificates, and whether that lead time still fits the renewal window at
 * all.
 *
 * Ported from the mockup (div#lead-time in section#why-automation).
 */

/** What DNS3L needs, in minutes. The constant the whole card compares against. */
const DNS3L_MINUTES = 2

/** Renewals per certificate in 2029, at 47 days of validity. */
const RENEWALS_2029 = 8

/**
 * Lead times above this no longer fit the renewal window of a 47-day
 * certificate: roughly a third of its life, after which a renewal started on
 * time can still miss expiry.
 */
const RISK_MINUTES = 16 * 1440

const UNITS = [
  { key: 'm', label: 'Minutes', minutes: 1 },
  { key: 'h', label: 'Hours', minutes: 60 },
  { key: 'd', label: 'Days', minutes: 1440 }
] as const

export type LeadTimeUnit = typeof UNITS[number]['key']

const PRESETS: ReadonlyArray<{ label: string, value: string, unit: LeadTimeUnit }> = [
  { label: '30 min', value: '30', unit: 'm' },
  { label: '4 h', value: '4', unit: 'h' },
  { label: '3 days', value: '3', unit: 'd' },
  { label: '2 weeks', value: '14', unit: 'd' }
]

const nf = (n: number) => Math.round(n).toLocaleString('en-US')

/** One decimal, dropped when the value is whole: "3 days", not "3.0 days". */
function d1 (x: number) {
  const r = Math.round(x * 10) / 10
  return r % 1 === 0 ? nf(r) : r.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

/** Minutes in the largest unit that keeps the number readable. */
function duration (minutes: number) {
  if (minutes < 60) return `${d1(minutes)} min`
  if (minutes < 1440) return `${d1(minutes / 60)} h`
  const days = minutes / 1440
  return `${d1(days)}${Math.round(days * 10) === 10 ? ' day' : ' days'}`
}

export function useLeadTime () {
  const valueIn = ref('3')
  const unit = ref<LeadTimeUnit>('d')
  /** App integration, once, in hours - the one cost DNS3L does not remove. */
  const integrationIn = ref('4')

  const raw = computed(() => Number.parseFloat(String(valueIn.value).replace(',', '.')))
  const invalid = computed(() => !(Number.isFinite(raw.value) && raw.value > 0))

  const factor = computed(() => UNITS.find(u => u.key === unit.value) ?? UNITS[2])

  /** The lead time in minutes; falls back to three days while input is invalid. */
  const minutes = computed(() => invalid.value ? 3 * 1440 : raw.value * factor.value.minutes)

  /** How many DNS3L certificates fit into one manual lead time. */
  const count = computed(() => Math.max(1, Math.floor(minutes.value / DNS3L_MINUTES)))
  /** Drawn as cards; beyond 48 the rest becomes a "+n" chip. */
  const shown = computed(() => Math.min(count.value, 48))

  const units = computed(() => UNITS.map(u => ({ ...u, on: u.key === unit.value })))

  function pickPreset (p: { value: string, unit: LeadTimeUnit }) {
    valueIn.value = p.value
    unit.value = p.unit
  }

  const integrationText = computed(() => {
    const v = Number.parseFloat(String(integrationIn.value).replace(',', '.'))
    const hours = Number.isFinite(v) && v >= 0 ? v : 4
    return hours < 1 ? `${nf(hours * 60)} min` : `${d1(hours)} h`
  })

  return {
    valueIn, unit, integrationIn, units, presets: PRESETS, pickPreset,
    invalid,
    text: computed(() => duration(minutes.value)),
    /**
     * Bar widths. The manual bar fills the track and DNS3L keeps a visible
     * sliver, so the ratio reads as a picture rather than as an empty row.
     */
    manualWidth: computed(() => minutes.value >= DNS3L_MINUTES
      ? '100%'
      : `${Math.round(minutes.value / DNS3L_MINUTES * 100)}%`),
    dns3lWidth: computed(() => minutes.value >= DNS3L_MINUTES
      ? `${Math.max(DNS3L_MINUTES / minutes.value * 100, 1).toFixed(2)}%`
      : '100%'),
    icons: computed(() => Array.from({ length: shown.value }, (_, i) => i)),
    more: computed(() => count.value > shown.value),
    moreText: computed(() => nf(count.value - shown.value)),
    countText: computed(() => nf(count.value)),
    factorText: computed(() => minutes.value > DNS3L_MINUTES
      ? `${nf(minutes.value / DNS3L_MINUTES)}\u00D7 faster`
      : 'as fast'),
    yearText: computed(() => duration(minutes.value * RENEWALS_2029)),
    yearSlots: computed(() => Array.from({ length: RENEWALS_2029 }, (_, i) => ({
      n: i + 1,
      t: duration(minutes.value)
    }))),
    risk: computed(() => minutes.value > RISK_MINUTES),
    integrationText,
    dns3lMinutes: DNS3L_MINUTES
  }
}