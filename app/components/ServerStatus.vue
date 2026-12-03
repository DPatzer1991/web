<template>
  <!--
    Nothing at all while loading, for signed-out visitors, on an older daemon
    without the endpoint, or when the instance reports no components. A
    placeholder saying "unknown" would only raise a question it cannot answer.
  -->
  <UPopover
    v-if="groups.length"
    :content="{ align: 'end', sideOffset: 8 }"
    :ui="{ content: 'rounded-[16px] bg-white ring-1 ring-[#ECE7EE] shadow-[0_24px_48px_-24px_rgba(18,23,43,0.35)]' }"
  >
    <button
      type="button"
      class="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-bold transition-colors"
      :class="issues
        ? 'border-[#F3C9D2] bg-[#FDF2F4] text-[#C8364B] hover:bg-[#FBE7EB]'
        : 'border-[#CDE8D9] bg-[#E4F3EA] text-[#1E7A44] hover:bg-[#D8EDE2]'"
      :aria-label="`System health: ${healthyGroups} of ${groups.length} services active`"
    >
      <span class="size-2 shrink-0 rounded-full" :class="issues ? 'bg-[#C8364B]' : 'bg-[#1E7A44]'" />
      <span>{{ healthyGroups }}/{{ groups.length }} healthy</span>
      <UIcon name="i-lucide-chevron-down" class="size-3.5 opacity-70" />
    </button>

    <template #content>
      <div class="w-88 max-w-[92vw] p-4">

        <!-- Header: what this is, how current it is, and how much is wrong -->
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-[15px] font-extrabold text-[#12172B]">System health</h2>
            <p class="mt-0.5 text-[11.5px] text-[#9A97A6]">
              <template v-if="checkedAt">Last check {{ checkedAt }} · </template>
              cached up to 30 s
            </p>
            <!-- Demo and development are served by the mock. Saying so keeps
                 a green badge from reading as a statement about a real
                 installation. -->
            <p v-if="isExample" class="mt-1 text-[11.5px] font-bold text-[#9A5B1E]">
              Example data, not a real installation.
            </p>
          </div>
          <span
            class="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
            :class="issues ? 'bg-[#FDF2F4] text-[#C8364B]' : 'bg-[#E4F3EA] text-[#1E7A44]'"
          >
            {{ issues ? `${issues} ${issues === 1 ? 'issue' : 'issues'}` : 'All active' }}
          </span>
        </div>

        <!-- One row per service group, not per endpoint: five lines answer the
             question faster than fifteen, and the detail only matters where
             something failed. -->
        <ul class="mt-3.5 flex list-none flex-col gap-0.5 p-0">
          <li
            v-for="g in groups"
            :key="g.label"
            class="flex items-start gap-2.5 rounded-[10px] px-2 py-2"
            :class="g.failing.length ? 'bg-[#FDF6F7]' : ''"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full"
              :class="g.failing.length ? 'bg-[#C8364B]' : 'bg-[#1E7A44]'"
            />

            <span class="min-w-0 flex-1">
              <span class="block text-[13.5px] font-bold text-[#12172B]">{{ g.label }}</span>
              <span class="block text-[12px] text-[#4B5063]">
                {{ g.healthy }} of {{ g.items.length }} reachable
              </span>

              <!-- The daemon's own wording, verbatim. Whether a failure
                   matters is for an operator to judge, not for this component. -->
              <span
                v-for="f in g.failing"
                :key="f.id"
                class="mt-0.5 block text-[12px] text-[#C8364B]"
              >
                {{ f.id }}: {{ f.message || 'not reachable' }}
              </span>
            </span>

            <span
              class="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold"
              :class="g.failing.length ? 'bg-[#FDE7EB] text-[#C8364B]' : 'bg-[#E4F3EA] text-[#1E7A44]'"
            >
              {{ g.failing.length ? 'Inactive' : 'Active' }}
            </span>
          </li>
        </ul>

        <!-- Footer: the consequence, and a way to ask again -->
        <div class="mt-3 flex items-center justify-between gap-3 border-t border-[#F0EEF4] pt-3">
          <p class="text-[11.5px] text-[#9A97A6]">
            {{ issues
              ? 'Claims may fail while a service is inactive.'
              : 'All services responded on the last check.' }}
          </p>
          <button
            type="button"
            class="flex shrink-0 items-center gap-1.5 rounded-[8px] border border-[#ECE7EE] bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#4B5063] hover:bg-[#FAFAFD] disabled:opacity-50"
            :disabled="checking"
            @click="checkNow"
          >
            <UIcon name="i-lucide-refresh-cw" class="size-3.5" :class="checking ? 'animate-spin' : ''" />
            Refresh
          </button>
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type { HealthInfo } from '~/composables/useDns3l'

/**
 * Compact health indicator for the header.
 *
 * Deliberately in the header and not the footer: a failed DNS provider is
 * something to notice while claiming a certificate, not after scrolling to
 * the bottom of the page.
 *
 * Summarised per service group rather than per endpoint. An operator wants to
 * know whether CAs are reachable; which of the four it was only matters once
 * one of them is not, and that detail appears exactly then.
 */
const { data: status, refresh } = useServerStatus()

const nuxtApp = useNuxtApp()
/** True while the figures come from the built-in mock (demo, development). */
const isExample = computed(() => apiSource(nuxtApp) === 'mock')

/* --- Grouping ----------------------------------------------------------- */

/** The five groups, in the order an operator would read them. */
const groups = computed(() => {
  const s = status.value
  if (!s) return []

  return [
    { label: 'Certificate authorities', items: s.ca ?? [] },
    { label: 'DNS servers', items: s.dns ?? [] },
    { label: 'Resolvers', items: s.resolver ?? [] },
    { label: 'Database', items: s.db ?? [] },
    { label: 'Auth endpoints', items: s.auth ?? [] }
  ]
    .filter(g => g.items.length)
    .map(g => ({
      ...g,
      healthy: g.items.filter((c: HealthInfo) => c.healthy).length,
      failing: g.items.filter((c: HealthInfo) => !c.healthy)
    }))
})

const healthyGroups = computed(() => groups.value.filter(g => !g.failing.length).length)
const issues = computed(() => groups.value.length - healthyGroups.value)

/* --- Freshness ---------------------------------------------------------- */

/**
 * The clock time of the daemon's last real probe.
 *
 * The API carries no timestamp, only `age`: how many seconds before our fetch
 * the cached answer was produced. Subtracting it from the time of the fetch
 * gives the moment that was actually measured, which is what the line is
 * meant to say.
 */
const fetchedAt = ref<number | null>(null)

watch(status, (v) => {
  if (v) fetchedAt.value = Date.now()
}, { immediate: true })

const checkedAt = computed(() => {
  if (!fetchedAt.value) return ''
  const at = new Date(fetchedAt.value - (status.value?.age ?? 0) * 1000)
  return at.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
})

/* --- Polling ------------------------------------------------------------ */

/**
 * Re-asks once a minute while the tab is visible.
 *
 * The daemon caches its own answer for 30 seconds, so a shorter interval
 * would mostly fetch the same bytes back. Polling pauses when the tab is
 * hidden - a window left open overnight should not keep a resolver check
 * running - and asks again the moment the user returns.
 */
const checking = ref(false)
let timer: ReturnType<typeof setInterval> | undefined

const poll = async () => {
  if (document.visibilityState !== 'visible') return
  await refresh()
}

/**
 * Manual re-fetch. Named "Refresh" and not "Ping", because it cannot force a
 * probe: the daemon answers from its own cache for up to 30 seconds, and the
 * API has no parameter to bypass that.
 */
const checkNow = async () => {
  checking.value = true
  try {
    await refresh()
  } finally {
    checking.value = false
  }
}

onMounted(() => {
  timer = setInterval(poll, 60_000)
  document.addEventListener('visibilitychange', poll)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('visibilitychange', poll)
})
</script>