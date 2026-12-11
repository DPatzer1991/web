<template>
  <!-- Manager path. Ported from the mockup: the "In pictures" card in
       section#why-automation. -->
  <div class="mx-auto max-w-7xl px-5.5 pb-5.5">
    <div
      class="grid grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] items-center gap-x-6.5 gap-y-3.25 rounded-[22px] border border-[#ECE7EE] bg-white p-4.75 shadow-[0_24px_50px_-40px_rgba(30,42,71,0.5)]"
    >
      <div class="flex flex-col gap-2">
        <span
          class="self-start rounded-full bg-[#E6EEFC] px-2.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#1A4F8A]"
        >In pictures 🖼️</span>
        <h3 class="m-0 text-[clamp(20px,2.4vw,24px)] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#12172B]">
          One certificate, <span class="text-[#A3122B]">eight renewals</span> a year
        </h3>
        <p class="m-0 text-[15px] text-[#4B5063]">1 card = 1 renewal.</p>
      </div>

      <ul
        aria-label="Renewals per certificate and year"
        class="m-0 flex list-none flex-col gap-0.5 p-0"
      >
        <li
          v-for="y in years"
          :key="y.year"
          class="grid grid-cols-[92px_minmax(0,1fr)_64px] items-center gap-3 rounded-[12px] px-2.5 py-2"
        >
          <span class="flex flex-col leading-[1.25]">
            <strong class="text-[15px] text-[#12172B]">{{ y.year }}</strong>
            <span class="text-[12px] text-[#4B5063]">{{ y.validity }}</span>
          </span>

          <span class="flex flex-wrap gap-1.5">
            <svg
              v-for="n in y.count"
              :key="n"
              width="22" height="27" viewBox="0 0 22 27" aria-hidden="true"
            >
              <rect
                x="1" y="1" width="20" height="25" rx="4"
                :fill="y.cardFill" :stroke="y.cardStroke" stroke-width="1.5"
              />
              <path d="M6 8h10M6 12h7" :stroke="y.cardStroke" stroke-width="1.6" stroke-linecap="round" />
              <circle cx="15" cy="19" r="3.2" :fill="y.cardStroke" />
            </svg>
          </span>

          <strong
            class="text-right text-[17px] tabular-nums"
            :class="y.last ? 'text-[#A3122B]' : 'text-[#12172B]'"
          >{{ y.count }}×</strong>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * The same figures as the lifetime card, counted instead of measured.
 *
 * One certificate, one row per year, one card per renewal: the point is that
 * nothing about the estate changes between 2025 and 2029 - the same single
 * certificate simply has to be renewed eight times instead of once.
 */
const years = [
  { year: '2025', validity: '398 days', count: 1, cardFill: '#F1EFF4', cardStroke: '#8A8FA3' },
  { year: '2026', validity: '200 days', count: 2, cardFill: '#E6EEFC', cardStroke: '#2457C5' },
  { year: '2027', validity: '100 days', count: 4, cardFill: '#E6EEFC', cardStroke: '#2457C5' },
  { year: '2028', validity: '100 days', count: 4, cardFill: '#E6EEFC', cardStroke: '#2457C5' },
  { year: '2029', validity: '47 days', count: 8, cardFill: '#FBE4E9', cardStroke: '#A3122B', last: true }
]
</script>