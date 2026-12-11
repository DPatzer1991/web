/**
 * The manager path's business case: what manual renewals cost per year.
 *
 * Four inputs (certificates, minutes per renewal, working days, hours per week)
 * drive one table of five years. The years are not a guess: they are the
 * CA/Browser Forum steps for the maximum validity of publicly trusted
 * certificates, turned into renewals per year by rounding up - you renew before
 * expiry, so 365/200 days is two renewals, not 1.8.
 *
 * Ported from the mockup (the "Business case" card in section#why-automation),
 * keeping its numbers and defaults.
 */

/** [year, validity label, renewals per year] */
const YEARS: ReadonlyArray<readonly [string, string, number]> = [
  ['2025', '398 d', 1],
  ['2026', '200 d', 2],
  ['2027', '100 d', 4],
  ['2028', '100 d', 4],
  ['2029', '47 d', 8]
]

/** Preset certificate counts offered as chips and as table rows. */
const COUNTS = [500, 1000, 2000, 3000, 4000] as const

const DEFAULTS = { count: '1000', minutes: '30', days: '200', hoursPerWeek: '40' }

/** Thousands separators, no decimals - these are hours and head counts. */
const nf = (n: number) => Math.round(n).toLocaleString('en-US')

/** A positive number from a text input, or the fallback. Accepts "7,5". */
function num (value: string, fallback: number) {
  const n = Number.parseFloat(String(value).replace(',', '.'))
  return Number.isFinite(n) && n > 0 ? n : fallback
}

export function useBusinessCase () {
  const countIn = ref(DEFAULTS.count)
  const minutesIn = ref(DEFAULTS.minutes)
  const daysIn = ref(DEFAULTS.days)
  const hoursPerWeekIn = ref(DEFAULTS.hoursPerWeek)
  const tableOpen = ref(false)

  const hoursPerRenewal = computed(() => num(minutesIn.value, 30) / 60)
  const workingDays = computed(() => Math.min(num(daysIn.value, 200), 366))
  const hoursPerWeek = computed(() => Math.min(num(hoursPerWeekIn.value, 40), 80))

  /** One FTE-year in hours: working days x hours per week / 5 weekdays. */
  const fteHours = computed(() => workingDays.value * hoursPerWeek.value / 5)

  const count = computed(() => Math.round(num(countIn.value, 1000)))

  /** Hours in the worst year (2029, eight renewals) - the chart's 100 % mark. */
  const peakHours = computed(() => count.value * 8 * hoursPerRenewal.value)

  /** Renewals summed over all five years, per certificate. */
  const renewalsPerCert = YEARS.reduce((a, y) => a + y[2], 0)

  /** FTE with one decimal below ten, whole numbers above - "12.3" reads as noise. */
  function fte (hours: number) {
    const f = hours / fteHours.value
    return f >= 10 ? String(Math.round(f)) : String(Math.round(f * 10) / 10)
  }

  const bars = computed(() => YEARS.map(([year, validity, rate], i) => {
    const hours = count.value * rate * hoursPerRenewal.value
    const last = i === YEARS.length - 1
    return {
      year,
      validity,
      rate,
      hoursText: nf(hours),
      fte: fte(hours),
      /** Height relative to 2029, so the growth is the shape of the chart. */
      height: `${Math.round(hours / peakHours.value * 100)}%`,
      bg: last
        ? 'linear-gradient(180deg, #2C3B63 0%, #1E2A47 100%)'
        : i === 0 ? '#C9CFE0' : 'linear-gradient(180deg, #3A6FDB 0%, #2457C5 100%)',
      valueColor: last ? '#12172B' : i === 0 ? '#4B5063' : '#1A4F8A'
    }
  }))

  const chips = computed(() => COUNTS.map(c => ({
    value: c,
    label: nf(c),
    on: c === count.value
  })))

  /** Preset rows, plus the typed-in count when it is not one of them. */
  const rows = computed(() => {
    const list = COUNTS.includes(count.value as typeof COUNTS[number])
      ? [...COUNTS]
      : [...COUNTS, count.value].sort((a, b) => a - b)

    return list.map(c => {
      const cell = (rate: number) => nf(c * rate * hoursPerRenewal.value)
      return {
        value: c,
        label: nf(c) + (COUNTS.includes(c as typeof COUNTS[number]) ? '' : ' \u270E'),
        cells: [cell(1), cell(2), cell(4), cell(4), cell(8)],
        total: nf(c * renewalsPerCert * hoursPerRenewal.value),
        fte: fte(c * 8 * hoursPerRenewal.value),
        on: c === count.value
      }
    })
  })

  /** Head-count figures: up to twelve, the last one partly filled. */
  const people = computed(() => {
    const total = peakHours.value / fteHours.value
    const shown = Math.min(Math.ceil(total), 12)
    return Array.from({ length: shown }, (_, i) => ({
      width: `${Math.max(0, Math.round(Math.min(1, total - i) * 100))}%`
    }))
  })

  const peopleMore = computed(() => Math.ceil(peakHours.value / fteHours.value) - 12)

  function reset () {
    countIn.value = DEFAULTS.count
    minutesIn.value = DEFAULTS.minutes
    daysIn.value = DEFAULTS.days
    hoursPerWeekIn.value = DEFAULTS.hoursPerWeek
  }

  return {
    // inputs
    countIn, minutesIn, daysIn, hoursPerWeekIn, tableOpen, reset,
    // derived
    bars, chips, rows, people, peopleMore,
    countText: computed(() => nf(count.value)),
    minutesText: computed(() => nf(hoursPerRenewal.value * 60)),
    fteHoursText: computed(() => nf(fteHours.value)),
    peakText: computed(() => nf(peakHours.value)),
    peakFte: computed(() => fte(peakHours.value)),
    totalText: computed(() => nf(count.value * renewalsPerCert * hoursPerRenewal.value)),
    totalRenewalsText: computed(() => nf(count.value * renewalsPerCert))
  }
}