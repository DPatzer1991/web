<template>
  <!-- Ported from the final mockup (section#paths). Sits directly under the
       hero, above everything the two paths swap, and is the scroll target
       after a switch. -->
  <section
    id="paths"
    aria-label="Choose your view"
    class="mx-auto flex max-w-7xl scroll-mt-16 justify-center px-5.5 pt-6.75"
  >
    <div
      class="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-full border border-[#E6EAF2] bg-white py-1.5 pl-[13px] pr-1.5"
    >
      <span class="text-[13px] text-[#6B7085]">Show me content for</span>

      <div
        role="radiogroup"
        aria-label="Choose your path"
        class="inline-flex gap-0.5 rounded-full bg-[#F3F5F9] p-[3px]"
      >
        <button
          v-for="p in options"
          :key="p.key"
          type="button"
          role="radio"
          :aria-checked="path === p.key"
          :title="p.title"
          class="inline-flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-[11px] text-[13px] font-semibold transition-colors"
          :class="path === p.key
            ? 'bg-white text-[#12172B] shadow-[0_1px_3px_rgba(18,23,43,0.14)]'
            : 'bg-transparent text-[#6B7085]'"
          @click="setPath(p.key)"
        >
          <span aria-hidden="true">{{ p.icon }}</span>{{ p.short }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * The audience switch for the start page.
 *
 * A radiogroup rather than a tab list: the buttons do not reveal panels next to
 * each other, they choose which of two readings of the same product the page
 * tells. Which sections follow is decided in app/config/homeSections.ts.
 */
import type { HomePath } from '~/composables/useHomePath'

const { path, setPath } = useHomePath()

const options: ReadonlyArray<{ key: HomePath, short: string, icon: string, title: string }> = [
  { key: 'tech', short: 'Engineers', icon: '🛠️', title: 'I want to use it' },
  { key: 'mgr', short: 'Managers', icon: '📊', title: 'I want to evaluate it' }
]
</script>