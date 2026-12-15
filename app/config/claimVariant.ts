/**
 * Which claim form the /claim route serves.
 *
 * Both forms are complete and both stay in the tree. /claim-v2 always shows
 * the new one for review; this constant decides what everyone else gets.
 *
 *   'v1' → Claim.vue      the form in production today
 *   'v2' → ClaimV2.vue    the reworked one
 *
 * Switching over is this one word, and so is the rollback. Nothing else needs
 * to move: the two share useClaimForm, so the request, the validation rules
 * and the timeout handling are the same code either way - only the surface
 * differs. If v2 turns out wrong in the lab, set this back to 'v1' and the
 * old form is live again on the next build, with no state left behind.
 */
export type ClaimVariant = 'v1' | 'v2'

export const CLAIM_VARIANT: ClaimVariant = 'v2'