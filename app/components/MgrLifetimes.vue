<template>
  <!-- Manager path. Ported from the mockup: the head of section#why-automation
       plus its first card. The head introduces the whole lifetime story, so it
       lives here rather than in its own component. -->
  <section
    id="why-automation"
    class="mx-auto flex max-w-7xl scroll-mt-16 flex-col justify-center gap-5.5 px-5.5 pb-5.5 pt-11"
  >
    <div class="flex flex-wrap items-end justify-between gap-3.5">
      <div class="flex max-w-180 flex-col gap-2">
        <span class="text-[13px] font-bold uppercase tracking-[0.06em] text-[#2457C5]">
          Why automation ⏱️
        </span>
        <h2 class="m-0 text-[30px] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#12172B] text-balance">
          TLS certificates will soon live just <span class="text-[#2457C5]">47 days</span>.
        </h2>
      </div>
      <p class="m-0 max-w-115 text-[15px] text-[#4B5063]">
        Lifetimes shrink step by step. Manual renewal stops scaling.
      </p>
    </div>

    <div
      class="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-center gap-x-5.5 gap-y-3.25 rounded-[22px] border border-[#ECE7EE] bg-white p-4.75 shadow-[0_24px_50px_-40px_rgba(30,42,71,0.5)]"
    >
      <!-- ── The four steps of the CA/B Forum decision ── -->
      <div class="flex flex-col gap-3.25">
        <div class="flex items-center justify-between gap-2.5">
          <h3 class="m-0 text-[16px] font-extrabold text-[#12172B]">
            Maximum validity of public TLS certificates
          </h3>
          <span class="rounded-full bg-[#F1EFF4] px-2.5 py-0.75 text-[12px] font-bold text-[#3A3F52]">
            CA/B Forum SC-081
          </span>
        </div>

        <div class="flex flex-col gap-3">
          <div
            class="grid grid-cols-[128px_minmax(0,1fr)_76px_104px] items-center gap-3 text-[11px] font-bold uppercase tracking-[0.06em] text-[#4B5063]"
          >
            <span>Effective</span>
            <span>Max. certificate validity</span>
            <span class="text-right">Validity</span>
            <span class="text-right">Domain validation reuse</span>
          </div>

          <div
            v-for="r in rows"
            :key="r.date"
            class="grid grid-cols-[128px_minmax(0,1fr)_76px_104px] items-center gap-3"
            :class="r.current ? '-mx-3 rounded-[12px] bg-[#F3F7FE] p-2.5' : ''"
          >
            <span class="flex flex-col leading-[1.3]">
              <span class="text-[14px]" :class="r.dateClass">{{ r.date }}</span>
              <span class="text-[12px]" :class="r.noteClass">{{ r.note }}</span>
            </span>

            <div class="h-3.5 rounded-full" :class="r.track">
              <div class="h-full rounded-full" :class="r.fill" :style="{ width: r.width }" />
            </div>

            <span class="text-right text-[15px] font-extrabold" :class="r.valueClass">
              {{ r.validity }}
            </span>

            <span
              class="justify-self-end rounded-full px-2.5 py-1 text-[13px]"
              :class="r.reuseClass"
            >{{ r.reuse }}</span>
          </div>
        </div>
      </div>

      <!-- ── The part that is easy to miss: validation reuse ── -->
      <div
        class="flex flex-col items-start gap-3 rounded-[18px] border border-[#F1C7CF] bg-[#FFF4F6] p-3.75"
      >
        <span
          class="flex size-16 shrink-0 flex-col items-center justify-center rounded-[16px] bg-[#A3122B] leading-none text-white"
        >
          <span class="text-[23px] font-extrabold">10</span>
          <span class="text-[11px] font-bold">days</span>
        </span>
        <div class="flex flex-col gap-1">
          <span class="text-[15px] font-extrabold text-[#12172B]">
            From 2029: domain validation counts for only 10 days 🔁
          </span>
          <span class="text-[14px] text-[#3A3F52]">
            A fresh DNS check before almost every issuance. DNS3L does it automatically.
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * The shrinking validity of publicly trusted certificates, as four steps.
 *
 * Bar widths are relative to today's 398 days, so the collapse is visible
 * without reading a number. The second figure matters as much as the first and
 * is usually overlooked: from 2029 a domain validation may be reused for ten
 * days, which means a fresh DNS check before nearly every issuance - the step
 * that is hardest to do by hand and that DNS3L takes over entirely.
 *
 * Source: CA/Browser Forum ballot SC-081.
 */
const rows = [
  {
    date: 'Until 03/2026',
    note: 'previous limit',
    dateClass: 'font-bold text-[#4B5063]',
    noteClass: 'text-[#4B5063]',
    track: 'bg-[#F1EFF4]',
    fill: 'bg-[#C9C4D2]',
    width: '100%',
    validity: '398 days',
    valueClass: 'text-[#4B5063]',
    reuse: '398 days',
    reuseClass: 'bg-[#F1EFF4] font-bold text-[#4B5063]'
  },
  {
    date: '15 Mar 2026',
    note: 'in force today',
    current: true,
    dateClass: 'font-extrabold text-[#1A4F8A]',
    noteClass: 'font-bold text-[#1A4F8A]',
    track: 'bg-[#DCE6FB]',
    fill: 'bg-[#2457C5]',
    width: '50%',
    validity: '200 days',
    valueClass: 'text-[#1A4F8A]',
    reuse: '200 days',
    reuseClass: 'bg-[#DCE6FB] font-bold text-[#1A4F8A]'
  },
  {
    date: '15 Mar 2027',
    note: 'next step',
    dateClass: 'font-bold text-[#12172B]',
    noteClass: 'text-[#4B5063]',
    track: 'bg-[#EEF0F5]',
    fill: 'bg-navy-800',
    width: '25%',
    validity: '100 days',
    valueClass: 'text-[#12172B]',
    reuse: '100 days',
    reuseClass: 'bg-[#EEF3FD] font-bold text-[#1A4F8A]'
  },
  {
    date: '15 Mar 2029',
    note: 'final step',
    dateClass: 'font-bold text-[#12172B]',
    noteClass: 'text-[#4B5063]',
    track: 'bg-[#EEF0F5]',
    fill: 'bg-navy-800',
    width: '12%',
    validity: '47 days',
    valueClass: 'text-[#12172B]',
    reuse: '10 days ⚠️',
    reuseClass: 'bg-[#A3122B] font-extrabold text-white'
  }
]
</script>