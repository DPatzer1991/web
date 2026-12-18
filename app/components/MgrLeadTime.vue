<template>
  <!-- Manager path. Ported from the mockup (div#lead-time in
       section#why-automation). -->
  <div class="mx-auto max-w-7xl px-5.5 pb-11">
    <div
      id="lead-time"
      class="lt-card flex scroll-mt-16 flex-col gap-4.25 rounded-[22px] border border-[#D6E2F7] p-4.75 shadow-[0_30px_60px_-44px_rgba(30,42,71,0.4)]"
    >
      <!-- ── Head ─────────────────────────────────────── -->
      <div class="flex flex-wrap items-end justify-between gap-3.5">
        <div class="flex max-w-160 flex-col gap-2">
          <span
            class="self-start rounded-full bg-[#DDF4E6] px-2.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#17663A]"
          >Lead time ⏱️</span>
          <h3 class="m-0 text-[clamp(21px,2.4vw,24px)] font-extrabold leading-[1.15] tracking-[-0.03em] text-[#12172B]">
            Days vs. <span class="text-[#17663A]">2 minutes</span>
          </h3>
          <p class="m-0 text-[14px] text-[#4B5063]">
            Request to running in your app. DNS3L: <strong class="text-[#12172B]">≤ 2 min</strong>.
          </p>
        </div>
      </div>

      <!-- ── Input: the visitor's own lead time ───────── -->
      <div
        class="flex flex-wrap items-end gap-2.5 rounded-[16px] border border-[#E1E7F3] bg-[#F7F9FD] p-3.25"
      >
        <label class="flex min-w-0 flex-[0_1_180px] flex-col gap-1.5">
          <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">
            Lead time today
          </span>
          <input
            v-model="valueIn"
            type="number" min="1" step="1" inputmode="decimal"
            :aria-invalid="invalid"
            class="min-h-10 rounded-[10px] border bg-white px-2.75 text-[17px] font-extrabold tabular-nums text-[#12172B]"
            :class="invalid ? 'border-[#A3122B]' : 'border-[#C9DAF7]'"
          >
        </label>

        <div
          role="radiogroup"
          aria-label="Unit"
          class="inline-flex gap-0.5 rounded-[12px] bg-[#E9EDF5] p-[3px]"
        >
          <button
            v-for="u in units"
            :key="u.key"
            type="button"
            role="radio"
            :aria-checked="u.on"
            class="min-h-9 rounded-[10px] px-3.5 text-[14px] font-bold"
            :class="u.on
              ? 'bg-white text-[#12172B] shadow-[0_1px_3px_rgba(18,23,43,0.16)]'
              : 'bg-transparent text-[#4B5063]'"
            @click="unit = u.key"
          >{{ u.label }}</button>
        </div>

        <span class="flex flex-wrap gap-1 pb-1.5">
          <button
            v-for="p in presets"
            :key="p.label"
            type="button"
            class="rounded-full border border-[#DCD5E0] bg-white px-2.5 py-0.75 text-[12px] font-bold text-[#2B3044]"
            @click="pickPreset(p)"
          >{{ p.label }}</button>
        </span>
      </div>

      <p v-if="invalid" role="alert" class="-mt-2 mb-0 text-[13px] font-bold text-[#A3122B]">
        Enter a value above 0.
      </p>

      <!-- ── The two bars ─────────────────────────────── -->
      <div
        role="img"
        :aria-label="`Lead time: manual ${text}, DNS3L 2 minutes`"
        class="flex flex-col gap-3.5 rounded-[18px] border border-[#E1E7F3] bg-white p-4"
      >
        <div class="grid grid-cols-[116px_minmax(0,1fr)_90px] items-center gap-3">
          <span class="flex items-center gap-2 text-[14px] font-extrabold text-[#3A3F52]">
            <span
              aria-hidden="true"
              class="flex size-7.5 items-center justify-center rounded-[9px] bg-[#F1EFF4]"
            >🐌</span>Manual
          </span>

          <div class="relative h-9.5 rounded-[12px] bg-[#F4F3F7]">
            <div
              class="lt-stripes absolute inset-y-0 left-0 rounded-[12px] transition-[width] duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)]"
              :style="{ width: manualWidth }"
            />
            <div
              class="pointer-events-none absolute inset-0 flex items-center justify-around px-3.5 text-[17px]"
            >
              <span v-for="s in manualStages" :key="s.title" :title="s.title">{{ s.icon }}</span>
            </div>
          </div>

          <span class="text-right text-[17px] font-extrabold tabular-nums text-[#3A3F52]">{{ text }}</span>
        </div>

        <div class="grid grid-cols-[116px_minmax(0,1fr)_90px] items-center gap-3">
          <span class="flex items-center gap-2 text-[14px] font-extrabold text-[#17663A]">
            <span
              aria-hidden="true"
              class="flex size-7.5 items-center justify-center rounded-[9px] bg-[#DDF4E6]"
            >⚡</span>DNS3L
          </span>

          <div class="relative h-9.5 rounded-[12px] bg-[#F2FAF5]">
            <div
              class="absolute inset-y-0 left-0 min-w-2.5 rounded-[12px] bg-[linear-gradient(90deg,#1F9D57,#17663A)] transition-[width] duration-[450ms] ease-[cubic-bezier(.2,.8,.2,1)]"
              :style="{ width: dns3lWidth }"
            />
            <!-- Label follows the bar's end, so it never sits on top of it. -->
            <span
              class="absolute top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-[13px] font-bold text-[#17663A]"
              :style="{ left: `calc(${dns3lWidth} + 18px)` }"
            >✅ in use</span>
          </div>

          <span class="text-right text-[17px] font-extrabold text-[#17663A]">≤ 2 min</span>
        </div>
      </div>

      <!-- ── What fits into one manual lead time ──────── -->
      <div class="flex flex-wrap gap-3.5">
        <div
          class="flex min-w-0 flex-[2_1_520px] flex-col gap-2.5 rounded-[18px] border border-[#E1E7F3] bg-white p-3.75"
        >
          <h4 class="m-0 text-[15px] font-extrabold text-[#12172B]">
            1 manual certificate ({{ text }}) = {{ countText }} with DNS3L
          </h4>
          <span
            role="img"
            :aria-label="`DNS3L could deliver ${countText} certificates in the same time`"
            class="flex flex-wrap gap-1.25"
          >
            <svg v-for="i in icons" :key="i" width="22" height="27" viewBox="0 0 22 27" aria-hidden="true">
              <rect x="1" y="1" width="20" height="25" rx="4" fill="#DDF4E6" stroke="#17663A" stroke-width="1.5" />
              <path d="M6 8h10M6 12h7" stroke="#17663A" stroke-width="1.6" stroke-linecap="round" />
              <circle cx="15" cy="19" r="3.2" fill="#17663A" />
            </svg>
            <span
              v-if="more"
              class="self-center rounded-full bg-[#DDF4E6] px-2.25 py-0.75 text-[13px] font-extrabold text-[#17663A]"
            >+{{ moreText }}</span>
          </span>
        </div>

        <div class="flex flex-[1_1_260px] flex-col gap-2.5">
          <div class="flex flex-1 flex-col justify-center gap-0.5 rounded-[18px] bg-[#17663A] p-3.5 text-white">
            <span class="text-[12px] font-bold uppercase tracking-[0.08em] text-[#C8EBD6]">
              Faster with DNS3L
            </span>
            <span class="text-[30px] font-extrabold tracking-[-0.03em] tabular-nums">{{ factorText }}</span>
            <span class="text-[14px] text-[#DDF4E6]">{{ text }} → 2 min</span>
          </div>

          <div
            class="flex flex-1 flex-col justify-center gap-0.5 rounded-[18px] border border-[#C9DAF7] bg-[#F3F7FE] p-3.5"
          >
            <span class="text-[12px] font-bold uppercase tracking-[0.08em] text-[#1A4F8A]">
              Waiting / certificate, 2029
            </span>
            <span class="text-[22px] font-extrabold tabular-nums text-[#12172B]">{{ yearText }} / year</span>
            <span class="text-[13px] text-[#4B5063]">DNS3L: 0 min</span>
          </div>
        </div>
      </div>

      <!-- ── Integrate once, then nothing ─────────────── -->
      <div
        class="lt-integrate flex flex-col gap-3.5 rounded-[18px] border border-[#C9DAF7] p-4"
      >
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div class="flex max-w-155 flex-col gap-1">
            <h4 class="m-0 text-[17px] font-extrabold tracking-[-0.02em] text-[#12172B]">
              Integrate once, renewals run by themselves without ACM Client Integration 🔁
            </h4>
          </div>

          <label class="flex flex-[0_0_190px] flex-col gap-1.5">
            <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">
              App integration, once
            </span>
            <span class="flex items-center gap-2">
              <input
                v-model="integrationIn"
                type="number" min="0" step="0.5" inputmode="decimal"
                class="min-h-10 w-25 rounded-[10px] border border-[#C9DAF7] bg-white px-2.75 text-[17px] font-extrabold tabular-nums text-[#12172B]"
              >
              <span class="text-[14px] font-bold text-[#4B5063]">hours</span>
            </span>
          </label>
        </div>

        <!-- DNS3L puts the certificate on an endpoint, the app pulls it -->
        <svg
          viewBox="0 0 760 150" width="100%" role="img" class="mx-auto block max-w-190 font-sans"
          aria-label="DNS3L renews the certificate, the app pulls it from the endpoint automatically"
        >
          <defs>
            <marker id="ltArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" fill="#2457C5" />
            </marker>
            <marker id="ltArrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" fill="#17663A" />
            </marker>
          </defs>

          <rect x="10" y="36" width="190" height="78" rx="16" fill="#1E2A47" />
          <text x="105" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#FFFFFF">DNS3L</text>
          <text x="105" y="90" text-anchor="middle" font-size="12.5" fill="#C9CFE0">issues &amp; renews</text>
          <rect x="16" y="122" width="178" height="24" rx="12" fill="#DDF4E6" stroke="#A8DDBE" />
          <g
            transform="translate(58 127)" fill="none" stroke="#17663A"
            stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
          >
            <path d="M12 6.5A5.5 5.5 0 0 1 2.6 9.9" />
            <path d="M1 3.5A5.5 5.5 0 0 1 10.4 0.1" />
            <path d="M10.4 -1.8v2.2h-2.2" />
            <path d="M2.6 11.8V9.6h2.2" />
          </g>
          <text x="114" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#17663A">auto-renews</text>

          <rect x="285" y="46" width="190" height="58" rx="29" fill="#FFFFFF" stroke="#2457C5" stroke-width="2" />
          <text x="380" y="71" text-anchor="middle" font-size="14" font-weight="800" fill="#12172B">Endpoint</text>
          <text x="380" y="90" text-anchor="middle" font-size="11.5" fill="#4B5063" font-family="JetBrains Mono, ui-monospace, monospace">/certs/app.example.com</text>
          <line x1="204" y1="75" x2="279" y2="75" stroke="#2457C5" stroke-width="2.4" marker-end="url(#ltArr)" />
          <text x="242" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#2457C5">puts</text>

          <rect x="560" y="36" width="190" height="78" rx="16" fill="#DDF4E6" stroke="#17663A" stroke-width="2" />
          <text x="655" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#12172B">Your app</text>
          <text x="655" y="90" text-anchor="middle" font-size="12.5" fill="#17663A" font-weight="700">always valid ✓</text>
          <line x1="556" y1="75" x2="481" y2="75" stroke="#17663A" stroke-width="2.4" marker-end="url(#ltArrG)" />
          <text x="518" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#17663A">pulls</text>
          <rect x="566" y="122" width="178" height="24" rx="12" fill="#FFFFFF" stroke="#C9DAF7" />
          <text x="655" y="138" text-anchor="middle" font-size="12" font-weight="700" fill="#1A4F8A">🔧 connected once</text>
        </svg>

        <!-- One certificate through one year of 47-day validity -->
        <div class="flex flex-col gap-2.5">
          <span class="text-[12px] font-bold uppercase tracking-[0.06em] text-[#4B5063]">
            1 certificate, 1 year (2029)
          </span>

          <div class="grid grid-cols-[96px_minmax(0,1fr)_110px] items-center gap-3">
            <span class="text-[14px] font-extrabold text-[#3A3F52]">🐌 Manual</span>
            <span class="grid grid-cols-8 gap-1.25">
              <span
                v-for="y in yearSlots"
                :key="y.n"
                :title="`Renewal ${y.n}: ${y.t}`"
                class="lt-slot flex h-8.5 items-center justify-center rounded-[9px] text-[15px]"
              >🎫⏳</span>
            </span>
            <span class="text-right text-[15px] font-extrabold tabular-nums text-[#3A3F52]">{{ yearText }}</span>
          </div>

          <div class="grid grid-cols-[96px_minmax(0,1fr)_110px] items-center gap-3">
            <span class="text-[14px] font-extrabold text-[#17663A]">⚡ DNS3L</span>
            <span class="grid grid-cols-[1.6fr_repeat(8,minmax(0,1fr))] gap-1.25">
              <span
                class="flex h-8.5 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-[9px] bg-[#2457C5] text-[12px] font-extrabold text-white"
              >🔧 {{ integrationText }}</span>
              <span
                v-for="y in yearSlots"
                :key="y.n"
                :title="`Renewal ${y.n}: automatic`"
                class="flex h-8.5 items-center justify-center rounded-full border border-[#A8DDBE] bg-[#DDF4E6] text-[14px] font-extrabold text-[#17663A]"
              >✓</span>
            </span>
            <span class="text-right text-[15px] font-extrabold tabular-nums text-[#17663A]">
              {{ integrationText }} once
            </span>
          </div>
        </div>
      </div>

      <!-- ── When the lead time no longer fits at all ─── -->
      <div
        v-if="risk"
        role="alert"
        class="flex items-start gap-2.5 rounded-[14px] border border-[#F1C7CF] bg-[#FFF4F6] px-3.25 py-2.75 text-[14px] text-[#3A3F52]"
      >
        <span aria-hidden="true">⛔</span>
        <span>
          <strong class="text-[#A3122B]">Too slow for 47-day certificates.</strong>
          {{ text }} exceeds the ~16-day renewal window: outage risk.
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Lead time: how long one certificate takes today, against the two minutes
 * DNS3L needs.
 *
 * The visitor types their own figure, and the whole card follows it - the bars,
 * how many certificates would have fitted into the same window, the waiting
 * time across a year of 47-day validity, and the warning that appears once the
 * lead time no longer fits the renewal window at all.
 *
 * The bottom block answers the obvious objection: integration is not free.
 * It is one entry, in hours, paid once - and from then on the row is eight
 * ticks instead of eight tickets.
 */
const {
  valueIn, unit, integrationIn, units, presets, pickPreset,
  invalid, text, manualWidth, dns3lWidth, icons, more, moreText, countText,
  factorText, yearText, yearSlots, risk, integrationText
} = useLeadTime()

/** The five stages of a manual request, laid over the bar. */
const manualStages = [
  { icon: '🎫', title: 'Ticket' },
  { icon: '⏳', title: 'Waiting' },
  { icon: '📧', title: 'Mail / file share' },
  { icon: '🖥️', title: 'Deployment' },
  { icon: '🔍', title: 'Check' }
]
</script>

<style scoped>
.lt-card {
  background:
    radial-gradient(40% 60% at 0% 0%, #DDF4E6 0%, rgba(221, 244, 230, 0) 70%),
    #FFFFFF;
}

.lt-integrate {
  background: linear-gradient(180deg, #F5F8FE 0%, #FFFFFF 100%);
}

/* Hatching: reads as "blocked time" rather than as a measured quantity. */
.lt-stripes {
  background: repeating-linear-gradient(135deg, #D9D7E2 0, #D9D7E2 10px, #CFCDD9 10px, #CFCDD9 20px);
}

.lt-slot {
  background: repeating-linear-gradient(135deg, #E2E0EA 0, #E2E0EA 6px, #D6D4E0 6px, #D6D4E0 12px);
}
</style>