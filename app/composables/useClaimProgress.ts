/**
 * The one claim currently on its way, shared across pages.
 *
 * The claim is synchronous on the daemon's side: ClaimCertificate ends in
 * trl.Commit(), which runs the whole ACME exchange before the response is
 * written (service/v1_crt.go). That takes minutes, reports no progress, and
 * cannot be cancelled - so instead of locking the form, the request moves into
 * a bar at the edge of the screen and the user carries on.
 *
 * useState rather than a module-level ref: one claim per visitor, reachable
 * from the layout without passing it through every page.
 */
export type ClaimPhase = 'running' | 'detached' | 'refused'

export interface ClaimProgress {
  phase: ClaimPhase
  caId: string
  name: string
  startedAt: number
  error?: string
}

export const useClaimProgress = () => {
  const claim = useState<ClaimProgress | null>('claim-progress', () => null)

  const start = (caId: string, name: string) => {
    claim.value = { phase: 'running', caId, name, startedAt: Date.now() }
  }

  /** The connection died, the daemon did not. Usually the certificate exists. */
  const detach = () => {
    if (claim.value) claim.value = { ...claim.value, phase: 'detached' }
  }

  /** A real refusal from the backend. Nothing was issued. */
  const refuse = (error: string) => {
    if (claim.value) claim.value = { ...claim.value, phase: 'refused', error }
  }

  const clear = () => { claim.value = null }

  /**
   * The name the form must not accept a second time.
   *
   * Includes the detached case: the certificate is probably being issued right
   * now, and a duplicate claim would send the same name through the authority
   * again and eat into its rate limit.
   */
  const pendingName = computed(() =>
    claim.value && claim.value.phase !== 'refused' ? claim.value.name : ''
  )

  return { claim, start, detach, refuse, clear, pendingName }
}