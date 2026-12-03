/**
 * Which certificate authorities are currently not reachable.
 *
 * The CA list carries no health information: `enabled` in CAInfo says whether
 * someone switched a CA on, not whether it answers. The status endpoint knows,
 * and both use the same id - the key under config.CA.Providers - so the two
 * can be matched without any backend change.
 *
 * Empty on an older daemon without the status endpoint and for signed-out
 * visitors, so callers can use it unconditionally: nothing known means
 * nothing marked.
 */
export const useCaHealth = () => {
  const { data: status } = useServerStatus()

  const unreachable = computed(() => {
    const map = new Map<string, string>()
    for (const c of status.value?.ca ?? []) {
      if (!c.healthy) map.set(c.id, c.message || 'not reachable')
    }
    return map
  })

  return { unreachable }
}