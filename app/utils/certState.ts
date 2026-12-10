import type { Crt } from '~/composables/useDns3l'

/**
 * The four states a certificate can be in, and the single definition of them.
 *
 * Lives here rather than inside CertStatus.vue because the filter chips and
 * the status column must agree: two copies of this rule would drift, and the
 * day they do, a chip reads "Overdue 2" above three orange rows.
 */
export type CertState = 'expired' | 'overdue' | 'due' | 'valid'

const DAY = 86_400_000
/** The daemon's default, used only when nextRenewal is missing. */
const RENEW_AT = 0.7

const ms = (iso?: string) => (iso ? new Date(iso).getTime() : Number.NaN)

/** The date DNS3L replaces this certificate, derived when not reported. */
export const renewalTime = (c: Crt) => {
  const given = ms(c.nextRenewal as string | undefined)
  if (!Number.isNaN(given)) return given
  const from = ms(c.claimedOn)
  return from + (ms(c.validTo) - from) * RENEW_AT
}

/**
 * Order matters: expiry outranks everything, and a renewal due within the
 * next day is tonight's job rather than a problem.
 */
export const certState = (c: Crt, now = Date.now()): CertState => {
  if (ms(c.validTo) <= now) return 'expired'
  if (Math.floor((now - renewalTime(c)) / DAY) >= 1) return 'overdue'
  if (renewalTime(c) <= now + DAY) return 'due'
  return 'valid'
}