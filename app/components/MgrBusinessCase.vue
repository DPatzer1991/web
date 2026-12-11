<template>
  <!-- Manager path. Ported from the mockup: the "Business case" card in
       section#why-automation. -->
  <div class="mx-auto max-w-7xl px-5.5 pb-5.5">
    <div
      class="bc-card flex flex-col gap-4.25 rounded-[22px] border border-[#D6E2F7] p-4.75 shadow-[0_30px_60px_-44px_rgba(30,42,71,0.4)]"
    >
      <!-- ── Head ─────────────────────────────────────── -->
      <div class="flex flex-wrap items-end justify-between gap-3.5">
        <div class="flex max-w-160 flex-col gap-2">
          <span
            class="self-start rounded-full bg-[#E6EEFC] px-2.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#1A4F8A]"
          >Business case 💶</span>
          <h3 class="m-0 text-[clamp(21px,2.4vw,24px)] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#12172B]">
            What manual renewals really cost you
          </h3>
          <p class="m-0 text-[14px] text-[#4B5063]">
            <strong class="text-[#12172B]">{{ minutesText }} min</strong>
            manual work per renewal. Change the numbers below.
          </p>
        </div>

        <button
          type="button"
          class="min-h-9.5 rounded-[10px] border border-[#DCD5E0] bg-white px-2.75 text-[13px] font-semibold text-[#3A3F52]"
          @click="reset()"
        >↺ Reset to defaults</button>
      </div>

      <!-- ── Inputs ───────────────────────────────────── -->
      <div
        class="grid grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] gap-2.5 rounded-[16px] border border-[#E1E7F3] bg-[#F7F9FD] p-3.25 max-md:grid-cols-2"
      >
        <label class="flex min-w-0 flex-col gap-1.5">
          <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">Certificates</span>
          <input
            v-model="countIn"
            type="number" min="1" step="1" inputmode="numeric"
            class="min-h-9.5 rounded-[10px] border border-[#C9DAF7] bg-white px-2.75 text-[15px] font-extrabold tabular-nums text-[#12172B]"
          >
          <span class="flex flex-wrap gap-1">
            <button
              v-for="c in chips"
              :key="c.value"
              type="button"
              :aria-pressed="c.on"
              class="rounded-full border px-2.5 py-0.75 text-[12px] font-bold"
              :class="c.on
                ? 'border-navy-800 bg-navy-800 text-white'
                : 'border-[#DCD5E0] bg-white text-[#2B3044]'"
              @click="countIn = String(c.value)"
            >{{ c.label }}</button>
          </span>
        </label>

        <label class="flex min-w-0 flex-col gap-1.5">
          <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">Minutes per renewal</span>
          <input
            v-model="minutesIn"
            type="number" min="1" step="5" inputmode="numeric"
            class="min-h-9.5 rounded-[10px] border border-[#DCD5E0] bg-white px-2.75 text-[15px] font-extrabold text-[#12172B]"
          >
          <span class="text-[12px] text-[#4B5063]">manual work, default 30</span>
        </label>

        <label class="flex min-w-0 flex-col gap-1.5">
          <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">Working days / year</span>
          <input
            v-model="daysIn"
            type="number" min="1" max="366" step="1" inputmode="numeric"
            class="min-h-9.5 rounded-[10px] border border-[#DCD5E0] bg-white px-2.75 text-[15px] font-extrabold text-[#12172B]"
          >
          <span class="text-[12px] text-[#4B5063]">after vacation and holidays</span>
        </label>

        <label class="flex min-w-0 flex-col gap-1.5">
          <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">Hours / week per FTE</span>
          <input
            v-model="hoursPerWeekIn"
            type="number" min="1" max="80" step="0.5" inputmode="decimal"
            class="min-h-9.5 rounded-[10px] border border-[#DCD5E0] bg-white px-2.75 text-[15px] font-extrabold text-[#12172B]"
          >
          <span class="text-[12px] font-bold text-[#1A4F8A]">1 FTE = {{ fteHoursText }} h / year</span>
        </label>
      </div>

      <!-- ── Chart, and the three figures beside it ───── -->
      <div class="flex flex-wrap gap-3.5">
        <div
          class="flex min-w-0 flex-[2_1_560px] flex-col gap-2.75 rounded-[18px] border border-[#E1E7F3] bg-white p-3.75"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h4 class="m-0 text-[15px] font-extrabold text-[#12172B]">
              Manual effort per year - {{ countText }} certificates
            </h4>
            <span class="text-[12px] text-[#4B5063]">hours per year</span>
          </div>

          <div class="bc-grid relative grid h-65 grid-cols-5 items-end gap-3 border-b border-[#E1E7F3] pt-2">
            <div
              v-for="b in bars"
              :key="b.year"
              class="flex h-full flex-col items-center justify-end gap-1.5"
            >
              <span
                class="whitespace-nowrap text-[14px] font-extrabold tabular-nums"
                :style="{ color: b.valueColor }"
              >{{ b.hoursText }} h</span>
              <div
                class="min-h-1.5 w-[72%] max-w-22 rounded-t-[10px] rounded-b-[4px] transition-[height] duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)]"
                :style="{ height: b.height, background: b.bg }"
              />
            </div>
          </div>

          <div class="-mt-1.5 grid grid-cols-5 gap-3 text-center">
            <div v-for="b in bars" :key="b.year" class="flex flex-col gap-0.5">
              <span class="text-[14px] font-extrabold text-[#12172B]">{{ b.year }}</span>
              <span class="text-[12px] text-[#4B5063]">{{ b.validity }} - {{ b.rate }}× / year</span>
              <span class="text-[12px] font-bold text-[#1A4F8A]">≈ {{ b.fte }} FTE</span>
            </div>
          </div>

          <div
            class="flex items-center gap-2 rounded-[12px] border border-[#C9DAF7] bg-[#F3F7FE] px-2.75 py-2.5 text-[14px] text-[#2B3044]"
          >
            <span aria-hidden="true">✅</span>
            <span><strong class="text-[#12172B]">With DNS3L: 0 h</strong> renewal effort.</span>
          </div>
        </div>

        <div class="flex flex-[1_1_280px] flex-col gap-2.5">
          <div class="flex flex-1 flex-col justify-center gap-1 rounded-[18px] bg-navy-800 p-3.5 text-white">
            <span class="text-[12px] font-bold uppercase tracking-[0.08em] text-[#C9CFE0]">
              Manual effort from 2029
            </span>
            <span class="text-[30px] font-extrabold tracking-[-0.03em] tabular-nums">
              {{ peakText }} h
            </span>
            <span class="text-[14px] text-[#DCE3F2]">
              per year - that is
              <strong class="text-white">≈ {{ peakFte }} full-time employees</strong> 😬
            </span>

            <span
              role="img"
              :aria-label="`${peakFte} people`"
              class="mt-2 flex flex-wrap items-end gap-1"
            >
              <span v-for="(p, i) in people" :key="i" class="relative h-7.5 w-6">
                <svg
                  width="24" height="30" viewBox="0 0 24 30" fill="rgba(255,255,255,0.18)"
                  aria-hidden="true" class="absolute left-0 top-0"
                >
                  <circle cx="12" cy="7" r="5.5" />
                  <path d="M1.5 29.5c0-7.2 4.6-11.5 10.5-11.5s10.5 4.3 10.5 11.5z" />
                </svg>
                <!-- The last figure is cut to the fraction of an FTE that is left. -->
                <span class="absolute left-0 top-0 h-7.5 overflow-hidden" :style="{ width: p.width }">
                  <svg width="24" height="30" viewBox="0 0 24 30" fill="#FFFFFF" aria-hidden="true">
                    <circle cx="12" cy="7" r="5.5" />
                    <path d="M1.5 29.5c0-7.2 4.6-11.5 10.5-11.5s10.5 4.3 10.5 11.5z" />
                  </svg>
                </span>
              </span>

              <span v-if="peopleMore > 0" class="pl-1 text-[13px] font-extrabold text-white">
                +{{ peopleMore }}
              </span>
            </span>

            <span class="text-[12px] text-[#C9CFE0]">1 figure = 1 FTE</span>
          </div>

          <div
            class="flex flex-1 flex-col justify-center gap-0.5 rounded-[18px] border border-[#C9DAF7] bg-[#F3F7FE] px-3.5 py-3.75"
          >
            <span class="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1A4F8A]">
              Total 2025–2029
            </span>
            <span class="text-[22px] font-extrabold tabular-nums text-[#12172B]">{{ totalText }} h</span>
            <span class="text-[13px] text-[#4B5063]">
              {{ totalRenewalsText }} manual renewals in five years
            </span>
          </div>

          <div
            class="flex flex-1 flex-col justify-center gap-0.5 rounded-[18px] border border-[#E1E7F3] bg-white px-3.5 py-3.75"
          >
            <span class="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4B5063]">
              Growth 2025 → 2029
            </span>
            <span class="text-[22px] font-extrabold text-[#12172B]">8× 📈</span>
            <span class="text-[13px] text-[#4B5063]">same certificates, 8× the work</span>
          </div>
        </div>
      </div>

      <!-- ── All numbers, on request ──────────────────── -->
      <button
        type="button"
        :aria-expanded="tableOpen"
        class="inline-flex items-center gap-2 self-start rounded-[10px] border border-[#C9DAF7] bg-white px-2.75 py-2 text-[14px] font-bold text-[#1A4F8A]"
        @click="tableOpen = !tableOpen"
      >
        {{ tableOpen ? 'Hide all numbers' : 'Show all numbers' }}
        <svg
          width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
          class="transition-transform duration-200"
          :class="tableOpen ? 'rotate-180' : ''"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div v-if="tableOpen" class="overflow-x-auto rounded-[16px] border border-[#E1E7F3]">
        <table class="w-full min-w-180 border-collapse text-[14px] tabular-nums">
          <thead>
            <tr class="bg-[#F7F9FD] text-right text-[12px] uppercase tracking-[0.06em] text-[#4B5063]">
              <th scope="col" class="p-[10px_13px] text-left font-bold">Certificates</th>
              <th v-for="h in headers" :key="h" scope="col" class="p-[10px_13px] font-bold">{{ h }}</th>
              <th scope="col" class="p-[10px_13px] font-bold">Total</th>
              <th scope="col" class="p-[10px_13px] font-bold">FTE 2029</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in rows"
              :key="r.value"
              class="cursor-pointer border-t border-[#EEF1F7] text-right transition-colors"
              :class="r.on ? 'bg-[#E6EEFC] text-[#12172B]' : 'bg-white text-[#3A3F52]'"
              @click="countIn = String(r.value)"
            >
              <th scope="row" class="p-[10px_13px] text-left font-extrabold">{{ r.label }}</th>
              <td
                v-for="(cell, i) in r.cells"
                :key="i"
                class="p-[10px_13px]"
                :class="i === r.cells.length - 1 ? 'font-extrabold' : ''"
              >{{ cell }} h</td>
              <td class="p-[10px_13px] font-bold">{{ r.total }} h</td>
              <td class="p-[10px_13px] font-extrabold">{{ r.fte }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="-mt-2 mb-0 text-[12px] text-[#4B5063]">
        Renewals per year rounded up (renew before expiry). 1 FTE = working days × hours per week
        ÷ 5 (default 200 × 40 ÷ 5 = 1,600 h). Not included: outages, incidents, coordination and
        audit effort. Validity steps: 200 days from 15 Mar 2026, 100 days from 15 Mar 2027,
        47 days from 15 Mar 2029.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * The cost of doing nothing, in the visitor's own numbers.
 *
 * Four inputs, five bars, three summary tiles. The arithmetic and the
 * assumptions live in useBusinessCase; the footnote names what is deliberately
 * not counted, because a business case that also claims outages and audit
 * effort invites an argument about those instead of about renewals.
 *
 * The head-count figures are the part that gets remembered: the same estate
 * turns into whole people once validity drops to 47 days.
 */
const {
  countIn, minutesIn, daysIn, hoursPerWeekIn, tableOpen, reset,
  bars, chips, rows, people, peopleMore,
  countText, minutesText, fteHoursText, peakText, peakFte, totalText, totalRenewalsText
} = useBusinessCase()

const headers = ['2025 - 1×', '2026 - 2×', '2027 - 4×', '2028 - 4×', '2029 - 8×']
</script>

<style scoped>
.bc-card {
  background:
    radial-gradient(40% 60% at 100% 0%, #E6EEFC 0%, rgba(230, 238, 252, 0) 70%),
    #FFFFFF;
}

/* Horizontal rules every 64px, so bar heights can be compared by eye. */
.bc-grid {
  background: repeating-linear-gradient(
    to top,
    transparent 0,
    transparent 64px,
    #F1F4FA 64px,
    #F1F4FA 65px
  );
}
</style>