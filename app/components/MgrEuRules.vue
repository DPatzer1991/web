<template>
  <!-- Manager path. Ported from the mockup: the regulation strip in
       section#why-automation. -->
  <div class="mx-auto max-w-7xl px-5.5 pb-5.5">
    <div
      class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border border-[#D6E2F7] bg-white px-3.75 py-2.5 text-[14px] text-[#3A3F52]"
    >
      <span aria-hidden="true" class="text-[16px]">🇪🇺</span>
      <strong class="text-[#12172B]">EU regulation raises the bar:</strong>

      <span v-for="r in rules" :key="r.act" class="inline-flex items-center gap-1.5">
        <span class="rounded-md bg-[#E6EEFC] px-2 py-px text-[12px] font-extrabold text-[#1A4F8A]">
          {{ r.act }}
        </span>{{ r.when }}
      </span>

      <span class="ml-auto text-[12px] text-[#4B5063]">Not legal advice.</span>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Two dates that turn certificate hygiene into a reporting duty.
 *
 * Deliberately a one-line strip, not a section: it is context for the business
 * case above it, and the disclaimer at the end is not decoration - naming
 * regulation on a product page invites being read as legal advice.
 */
const rules = [
  { act: 'NIS2', when: 'in force since Dec 2025' },
  { act: 'CRA', when: 'reporting from 11 Sep 2026' }
]
</script>