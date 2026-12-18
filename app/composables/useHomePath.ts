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
 *
 * It is also addressable from outside. The login page is a separate
 * application (the Dex wrapper) and cannot reach into this state, so it links
 * to `/?path=mgr`; `openFromUrl()` turns that into the same switch a visitor
 * would have flicked. Because `setPath` keeps the query in step, the address
 * bar always names the view that is on screen - so the link survives a reload
 * and can be passed on.
 */
export type HomePath = 'tech' | 'mgr'

/** Name of the query parameter that carries the path. */
export const PATH_PARAM = 'path'

/**
 * What an incoming link may say.
 *
 * Deliberately generous: these links are written by hand, in another
 * repository, by someone who should not have to remember that the manager
 * path is spelled `mgr` internally.
 */
const ALIASES: Record<string, HomePath> = {
  mgr: 'mgr',
  manager: 'mgr',
  managers: 'mgr',
  management: 'mgr',
  business: 'mgr',
  tech: 'tech',
  technical: 'tech',
  technician: 'tech',
  technicians: 'tech',
  engineering: 'tech'
}


export function useHomePath () {
  const path = useState<HomePath>('home-path', () => 'tech')
  const route = useRoute()
  const router = useRouter()

  /** Scroll to an anchor once the new sections are actually in the DOM. */
  function scrollTo (id: string) {
    if (!import.meta.client) return
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  /**
   * Keep the address bar on the view that is showing.
   *
   * `replace` rather than `push`, because flicking the switch is not a step
   * the back button should have to undo.
   */
  function syncUrl (next: HomePath) {
    if (!import.meta.client || route.query[PATH_PARAM] === next) return
    router.replace({ query: { ...route.query, [PATH_PARAM]: next } })
  }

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
    syncUrl(next)
    scrollTo('paths')
  }

  /**
   * Honour a path named in the address, for links arriving from elsewhere.
   *
   * Call it once when the start page mounts. It only picks the path - the
   * visitor still starts at the top, because arriving halfway down a page
   * you have never seen is disorienting, and the hero is what tells you
   * where you have landed.
   */
  function openFromUrl () {
    const raw = route.query[PATH_PARAM]
    const wanted = ALIASES[String(Array.isArray(raw) ? raw[0] : raw ?? '').toLowerCase()]
    if (!wanted) return

    path.value = wanted
  }

  return {
    path,
    setPath,
    openFromUrl,
    isTech: computed(() => path.value === 'tech'),
    isMgr: computed(() => path.value === 'mgr')
  }
}