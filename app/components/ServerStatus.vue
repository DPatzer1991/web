<template>
  <!--
    Always present, in every state. The pill is the control that fetches the
    status, so hiding it until data exists would leave no way to ask for any.
  -->
  <UPopover
    v-model:open="open"
    :content="{ align: 'end', sideOffset: 8 }"
    :ui="{ content: 'rounded-[16px] bg-white ring-1 ring-[#ECE7EE] shadow-[0_24px_48px_-24px_rgba(18,23,43,0.35)]' }"
  >

       <!--
      Spacing via margins on the children, not a flex gap: the gap was not
      reaching the icon, and a margin cannot be lost. The icon sits in its own
      tinted disc, which carries the state colour far better than a thin
      stroke on white and gives the label room to breathe.
    -->
    <button
      type="button"
      class="flex w-max items-center whitespace-nowrap rounded-full border py-[5px] pl-[5px] pr-3 text-[13px] leading-none font-bold transition-colors"      :class="pillTone"
      :aria-label="!status
        ? 'Check system health'
        : issues
          ? `System health: ${issues} of ${groups.length} services inactive`
          : `System health: all ${groups.length} services active`"
    >
      <span
        class="mr-2.5 flex size-5.5 shrink-0 items-center justify-center rounded-full"
        :class="discTone"
      >
        <UIcon name="i-lucide-activity" class="size-3.25" :class="iconTone" />
      </span>
      <span>{{ pillLabel }}</span>
      <UIcon name="i-lucide-chevron-down" class="ml-2 size-3.5 shrink-0 opacity-45" />
    </button>
    <template #content>
      <div class="w-88 max-w-[92vw] p-4">

        <!-- Header: what this is, how current it is, and how much is wrong -->
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-[15px] font-extrabold text-[#12172B]">System health</h2>
            <p v-if="status" class="mt-0.5 text-[11.5px] text-[#9A97A6]">
              <template v-if="checkedAt">Last check {{ checkedAt }} · </template>
              cached up to 30 s
            </p>
            <!-- Demo and development are served by the mock. Saying so keeps
                 a green badge from reading as a statement about a real
                 installation. -->
            <p v-if="status && isExample" class="mt-1 text-[11.5px] font-bold text-[#9A5B1E]">
              Example data, not a real installation.
            </p>
          </div>
          <span
            v-if="status"
            class="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
            :class="issues ? 'bg-[#FDF2F4] text-[#C8364B]' : 'bg-[#E4F3EA] text-[#1E7A44]'"
          >
            {{ issues ? `${issues} ${issues === 1 ? 'issue' : 'issues'}` : 'All active' }}
          </span>
        </div>

        <!-- Before the first answer. Opening this panel has just asked for
             one, so this is normally visible for a moment only. -->
        <p v-if="!groups.length" class="mt-3 text-[12.5px] text-[#4B5063]">
          <template v-if="checking">Checking the services…</template>
          <template v-else-if="status">This installation reports no components.</template>
          <template v-else>Nothing checked yet. Use Refresh to ask the daemon.</template>
        </p>

        <!-- One row per service group, not per endpoint: five lines answer the
             question faster than fifteen, and the detail only matters where
             something failed. -->
        <ul v-else class="mt-3.5 flex list-none flex-col gap-0.5 p-0">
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
            {{ !status
              ? 'The status is only fetched when you ask for it.'
              : issues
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
/**
 * What the pill says.
 *
 * The count of healthy groups while everything answered, the count of
 * failures when something did not - the number that needs attention is the
 * one worth putting in the header.
 */
const pillLabel = computed(() => {
  if (!status.value) return 'System status'
  return issues.value
    ? `${issues.value} ${issues.value === 1 ? 'issue' : 'issues'}`
    : `${healthyGroups.value}/${groups.value.length} healthy`
})

/* --- Appearance --------------------------------------------------------- */

const pillTone = computed(() =>
  !status.value
    ? 'border-[#DCD8E4] bg-white text-[#4B5063] hover:bg-[#FAFAFD]'
    : issues.value
      ? 'border-[#F3C9D2] bg-[#FDF2F4] text-[#C8364B] hover:bg-[#FBE7EB]'
      : 'border-[#CDE8D9] bg-white text-[#17663A] hover:bg-[#F6FBF8]'
)

const discTone = computed(() =>
  !status.value ? 'bg-[#F1F0F5]' : issues.value ? 'bg-[#FDE7EB]' : 'bg-[#DDF4E6]'
)

const iconTone = computed(() =>
  !status.value ? 'text-[#8A90A6]' : issues.value ? 'text-[#C8364B]' : 'text-[#17864A]'
)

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

/* --- Fetching ----------------------------------------------------------- */

/**
 * Asked for, never pushed.
 *
 * Nothing is fetched on page load; opening the panel is what asks, and
 * Refresh asks again. A health check reaches DNS providers, the database and
 * the auth endpoint, so every open browser window polling in the background
 * would keep that running for an answer nobody is reading.
 */
const checking = ref(false)
const open = ref(false)

/**
 * Named "Refresh" and not "Ping", because it cannot force a probe: the daemon
 * answers from its own cache for up to 30 seconds, and the API has no
 * parameter to bypass that.
 */
const checkNow = async () => {
  checking.value = true
  try {
    await refresh()
  } finally {
    checking.value = false
  }
}

watch(open, (isOpen) => {
  if (isOpen) checkNow()
})
</script>