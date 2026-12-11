/**
 * Which of the two reading paths the start page shows.
 *
 * The mockup (section#paths) lets a visitor pick an audience and swaps whole
 * sections rather than rewording them: engineers get the three-step rail and
 * the walkthrough, managers get risk, timeline, business case and lead time.
 *
 * The state lives in useState so that the switch, the sections and the two
 * cross-links ("Show the technical path", "Show the manager path") all read the
 * same value without prop drilling through Home.vue.
 */
export type HomePath = 'tech' | 'mgr'

export function useHomePath () {
  const path = useState<HomePath>('home-path', () => 'tech')

  /**
   * Switch the path and bring the switch itself back into view.
   *
   * Without the scroll the reader is left somewhere in the middle of content
   * that has just been replaced - the mockup scrolls to #paths for the same
   * reason. requestAnimationFrame waits for the new sections to be in the DOM,
   * otherwise the browser scrolls against the old, shorter page.
   */
  function setPath (next: HomePath) {
    if (path.value === next) return
    path.value = next

    if (import.meta.client) {
      requestAnimationFrame(() => {
        document.getElementById('paths')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }

  return {
    path,
    setPath,
    isTech: computed(() => path.value === 'tech'),
    isMgr: computed(() => path.value === 'mgr')
  }
}