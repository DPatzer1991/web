import type { Ref, ComputedRef } from 'vue'

/**
 * Pages a list that is already fully in memory.
 *
 * Deliberately client-side. The daemon does accept `limit` and `offset`, but
 * it appends them to a statement whose outer query has no ORDER BY
 * (ca/state/dbstate.go, constructListCACertsQuery). Without a defined order
 * the database may return rows differently between two requests, and paging
 * an unordered result can show the same certificate twice or skip one.
 *
 * On top of that this page sorts by expiry and hides expired entries, and the
 * API can express neither. Both reasons disappear once the daemon sorts; this
 * composable is then the only thing that has to change, and the page around
 * it stays as it is.
 *
 * @param initialPerPage Rows per page to start with. The returned `perPage`
 *                       is writable, so the page can offer the choice.
 */
export const usePagination = <T>(
  items: Ref<T[]> | ComputedRef<T[]>,
  initialPerPage = 25
) => {
  const page = ref(1)
  const perPage = ref(initialPerPage)

  const total = computed(() => items.value.length)
  const pageCount = computed(() => Math.max(1, Math.ceil(total.value / perPage.value)))

  // The list shrinks when a certificate is deleted or a filter is applied.
  // Without this the user ends up looking at an empty page 4 of 2.
  watch(pageCount, (count) => {
    if (page.value > count) page.value = count
  })

  /**
   * Keep the first visible row visible when the page size changes.
   *
   * Jumping back to page 1 would lose someone's place halfway down a long
   * list, and keeping the page number is worse still: page 3 of 25 rows and
   * page 3 of 100 rows are different certificates, so the list would appear
   * to scroll somewhere unrelated. Anchoring on the first row shown means
   * "more per page" simply reveals more around what was already there.
   */
  watch(perPage, (size, previous) => {
    const firstIndex = (page.value - 1) * previous
    page.value = Math.floor(firstIndex / size) + 1
  })

  const start = computed(() => (page.value - 1) * perPage.value)
  const pageItems = computed(() => items.value.slice(start.value, start.value + perPage.value))

  /** 1-based and inclusive, for a "showing 26-50 of 120" line. */
  const from = computed(() => (total.value === 0 ? 0 : start.value + 1))
  const to = computed(() => Math.min(start.value + perPage.value, total.value))

  const go = (p: number) => {
    page.value = Math.min(Math.max(1, p), pageCount.value)
  }

  /**
   * The page numbers to draw, with `null` marking a gap: 1 … 4 5 [6] 7 8 … 20.
   * A CA with four thousand certificates would otherwise render 160 buttons.
   */
  const pages = computed<(number | null)[]>(() => {
    const last = pageCount.value
    const current = page.value
    if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1)

    const out: (number | null)[] = [1]
    const first = Math.max(2, current - 1)
    const final = Math.min(last - 1, current + 1)

    if (first > 2) out.push(null)
    for (let i = first; i <= final; i++) out.push(i)
    if (final < last - 1) out.push(null)
    out.push(last)

    return out
  })

  return {
    page, pageCount, pageItems, pages, from, to, total, perPage,
    go,
    next: () => go(page.value + 1),
    prev: () => go(page.value - 1)
  }
}