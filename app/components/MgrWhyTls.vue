<template>
  <!-- Manager path, opening section. Ported from the mockup
       (section#why-tls). -->
  <section
    id="why-tls"
    aria-labelledby="why-tls-title"
    class="mx-auto flex max-w-7xl scroll-mt-16 flex-col gap-4.25 px-5.5 pb-2 pt-8.25"
  >
    <div class="flex flex-wrap items-end justify-between gap-2.75">
      <div class="flex flex-col gap-2">
        <span class="text-[13px] font-bold uppercase tracking-[0.06em] text-[#A3122B]">
          Heads up ⚠️
        </span>
        <h2
          id="why-tls-title"
          class="m-0 text-[clamp(22px,3vw,29px)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#12172B] text-balance"
        >
          Why your services need to be <span class="text-[#2457C5]">TLS-ready now</span>.
        </h2>
      </div>

      <p class="m-0 max-w-100 text-[15px] leading-[1.55] text-[#4B5063]">
        From yearly chore to ongoing business risk.
      </p>
    </div>

    <ul class="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-2.75 p-0">
      <li
        v-for="c in cards"
        :key="c.title"
        class="flex flex-col gap-2 rounded-[18px] border border-[#E6EAF2] bg-white p-3.5"
      >
        <div class="flex items-center justify-between gap-2">
          <span
            aria-hidden="true"
            class="flex size-10 items-center justify-center rounded-[12px]"
            :class="c.tile"
          >
            <!-- Icon markup is a constant in this file, not user input. -->
            <svg
              width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round"
              v-html="icons[c.icon]"
            />
          </span>

          <span
            class="whitespace-nowrap rounded-full px-2.5 py-0.75 text-[12px] font-bold"
            :class="c.chip"
          >{{ c.badge }}</span>
        </div>

        <strong class="text-[15px] tracking-[-0.02em] text-[#12172B]">{{ c.title }}</strong>
        <span class="text-[14px] leading-[1.55] text-[#4B5063]">{{ c.text }}</span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
/**
 * Four reasons a manager cares, before any mechanism is explained: the
 * deadlines are set by the CA/Browser Forum rather than chosen, an expired
 * certificate is an outage, auditors now ask about it, and the work grows with
 * the estate.
 *
 * One line each on purpose. The detail is in the sections that follow, and a
 * decision maker reading four paragraphs here reads none of them.
 */
const icons: Record<string, string> = {
  clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
  alert: '<path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><path d="M14 3v6h6"></path><path d="M8 13h8"></path><path d="M8 17h5"></path>',
  euro: '<path d="M17 7.5A6 6 0 1 0 17 16.5"></path><path d="M5 10.5h8"></path><path d="M5 13.5h8"></path>'
}

const cards = [
  {
    icon: 'clock',
    tile: 'bg-[#E6EEFC] text-[#2457C5]',
    chip: 'bg-[#E6EEFC] text-[#1A4F8A]',
    badge: '8× vs. yearly',
    title: 'Fixed deadlines, not a choice',
    text: '47 days from 2029: 8× more renewals.'
  },
  {
    icon: 'alert',
    tile: 'bg-[#FDE7F2] text-[#C2006A]',
    chip: 'bg-[#FDE7F2] text-[#A8005A]',
    badge: 'Business risk',
    title: 'Outages hit revenue and trust',
    text: 'Expired = service down, browser warnings.'
  },
  {
    icon: 'file',
    tile: 'bg-[#E4E7EF] text-[#1E2A47]',
    chip: 'bg-[#E4E7EF] text-[#1E2A47]',
    badge: 'NIS2 & audits',
    title: 'Compliance expects it',
    text: 'Manual handling is an audit finding.'
  },
  {
    icon: 'euro',
    tile: 'bg-[#E6EEFC] text-[#2457C5]',
    chip: 'bg-[#E6EEFC] text-[#1A4F8A]',
    badge: 'Cost & capacity',
    title: 'Manual work does not scale',
    text: 'Renewals eat team capacity.'
  }
]
</script>