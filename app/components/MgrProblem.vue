<template>
  <!-- Manager path. Ported from the mockup (section#problem): the problem on
       the left, the pattern change below it. -->
  <section id="problem" class="mx-auto max-w-7xl scroll-mt-16 px-5.5 py-11">
    <div
      class="problem-card relative flex flex-col gap-6.25 overflow-hidden rounded-[24px] border border-[#ECE7EE] px-7.5 pb-8.25 pt-7.5 shadow-[0_40px_80px_-50px_rgba(30,42,71,0.45)]"
    >
      <!-- ── Head ─────────────────────────────────────── -->
      <div class="flex max-w-215 flex-col gap-2.75">
        <span
          class="self-start rounded-full bg-[#F7DDE2] px-2.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#A3122B]"
        >The problem</span>

        <h2 class="m-0 text-[clamp(26px,3.6vw,32px)] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#12172B] text-balance">
          Certificates expire, and take your availability with them. 😬
        </h2>
        <p class="m-0 text-[15px] text-[#4B5063]">More apps, more manual work, more risk.</p>

        <ul class="m-0 flex list-none flex-wrap gap-2 p-0">
          <li
            v-for="c in painChips"
            :key="c.text"
            class="inline-flex items-center gap-2 rounded-full border border-[#ECE7EE] bg-white py-1.5 pl-1.5 pr-2.5 text-[14px] text-[#2B3044]"
          >
            <span
              aria-hidden="true"
              class="flex size-6.5 items-center justify-center rounded-full text-[13px]"
              :class="c.tile"
            >{{ c.icon }}</span>{{ c.text }}
          </li>
        </ul>
      </div>

      <!-- ── Today: the ticket route, next to what users end up seeing ── -->
      <div class="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] items-center gap-7">
        <div
          class="manual-card relative flex min-w-0 flex-col gap-3.25 overflow-hidden rounded-[20px] border border-[#E5E4EC] px-5 pb-4.5 pt-5"
        >
          <!-- Stack of paper, purely decorative -->
          <div aria-hidden="true" class="absolute right-6.5 top-5.5 h-24 w-[130px]">
            <div class="absolute left-3.5 top-5 h-16 w-26 -rotate-10 rounded-lg border border-[#DCDBE4] bg-white shadow-[0_8px_18px_-12px_rgba(30,42,71,0.4)]" />
            <div class="absolute left-2.5 top-3 h-16 w-26 -rotate-3 rounded-lg border border-[#DCDBE4] bg-white shadow-[0_8px_18px_-12px_rgba(30,42,71,0.4)]" />
            <div class="absolute left-3 top-0.5 flex h-16 w-26 rotate-5 flex-col justify-center gap-1.75 rounded-lg border border-[#D2D1DC] bg-white px-2.75 shadow-[0_10px_22px_-12px_rgba(30,42,71,0.45)]">
              <span class="h-[5px] w-3/5 rounded bg-[#C9C8D4]" />
              <span class="h-[5px] w-[85%] rounded bg-[#DDDCE5]" />
              <span class="h-[5px] w-[45%] rounded bg-[#DDDCE5]" />
            </div>
          </div>

          <span
            class="self-start rounded-full border border-[#DEDDE6] bg-white px-2.5 py-1.25 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5A5F73]"
          >Today - manual</span>
          <h3 class="m-0 text-[23px] font-extrabold tracking-[-0.03em] text-[#2B3044]">
            Certificates by ticket 😩
          </h3>

          <ol class="m-0 flex list-none flex-col p-0">
            <li
              v-for="(step, i) in manualSteps"
              :key="step.text"
              class="flex items-center gap-3 py-2.5"
              :class="i < manualSteps.length - 1 ? 'border-b border-[#E2E1E9]' : ''"
            >
              <span
                class="flex h-7 flex-[0_0_28px] items-center justify-center rounded-lg text-[13px] font-bold"
                :class="step.last ? 'bg-[#F7DDE2] text-[#A3122B]' : 'bg-[#E5E4EC] text-[#4B5063]'"
              >{{ i + 1 }}</span>

              <span class="text-[15px] text-[#3A3F52]">
                <!-- Emphasis is part of the sentence, not user input. -->
                <span v-html="step.text" />
              </span>
            </li>
          </ol>

          <div
            class="mt-auto flex items-start gap-2.5 rounded-[14px] border border-[#E2E1E9] bg-white/75 px-3.75 py-2.75"
          >
            <span aria-hidden="true" class="text-2xl font-extrabold leading-[0.9] text-[#A9A8B6]">&ldquo;</span>
            <p class="m-0 text-[15px] italic text-[#3A3F52]">
              Who is organizing and managing X.509 for my app?
            </p>
          </div>
        </div>

        <!-- What the outage looks like from outside -->
        <div
          aria-hidden="true"
          class="w-full max-w-115 justify-self-end overflow-hidden rounded-[18px] border border-[#E3E1EA] bg-white shadow-[0_40px_70px_-36px_rgba(30,42,71,0.55)] rotate-[1.5deg]"
        >
          <div class="flex items-center gap-2 border-b border-[#E8E6EE] bg-[#F4F3F7] px-2.75 py-2.5">
            <div class="flex gap-1.5">
              <span class="size-2.5 rounded-full bg-[#FF5F57]" />
              <span class="size-2.5 rounded-full bg-[#FEBC2E]" />
              <span class="size-2.5 rounded-full bg-[#28C840]" />
            </div>
            <span
              class="mx-auto flex max-w-75 flex-1 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#F1C7CF] bg-white px-2.5 py-1 font-mono text-[11.5px] text-[#4B5063]"
            >
              <span
                class="inline-flex items-center gap-1 rounded-md bg-[#F7DDE2] px-1.5 py-px font-sans text-[11px] font-bold text-[#A3122B]"
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
                  <path d="M12 3 2 20h20z" /><path d="M12 10v4" /><path d="M12 17h.01" />
                </svg>Not secure
              </span>
              <span><span class="text-[#A3122B] line-through">https</span>://shop.example.com</span>
            </span>
          </div>

          <div class="flex flex-col gap-2.5 bg-white px-5 pb-5 pt-4.75">
            <span class="flex size-14 items-center justify-center rounded-[16px] bg-[#F7DDE2] text-[#A3122B]">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3 2 20h20z" /><path d="M12 10v4" /><path d="M12 17h.01" />
              </svg>
            </span>
            <span class="text-[21px] font-extrabold tracking-[-0.02em] text-[#12172B]">
              Your connection is not private
            </span>
            <span class="text-[14px] text-[#4B5063]">
              Attackers might be trying to steal your information from shop.example.com.
            </span>
            <span class="self-start rounded-lg bg-[#F4F3F7] px-2.5 py-1 font-mono text-[12px] text-[#A3122B]">
              NET::ERR_CERT_DATE_INVALID
            </span>
            <span class="text-[26px] font-extrabold tracking-[-0.04em] text-[#C9C4D2]">:(</span>
          </div>
        </div>
      </div>

      <!-- ── Divider ──────────────────────────────────── -->
      <div class="flex items-center gap-2.75">
        <span class="h-px flex-1 bg-[#ECE7EE]" />
        <span
          class="inline-flex items-center gap-2 rounded-full bg-navy-800 px-2.75 py-1.5 text-[12px] font-extrabold uppercase tracking-[0.08em] text-white"
        >
          <svg
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
          >
            <path d="M12 5v14" /><path d="m6 13 6 6 6-6" />
          </svg>The solution
        </span>
        <span class="h-px flex-1 bg-[#ECE7EE]" />
      </div>

      <!-- ── The pattern change ───────────────────────── -->
      <div class="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] items-center gap-7">
        <div class="flex flex-col gap-2.75">
          <h3 class="m-0 text-[clamp(22px,3vw,30px)] font-extrabold leading-[1.1] tracking-[-0.035em] text-[#12172B] text-balance">
            A pattern change for <span class="text-[#2457C5]">(m)TLS automation</span>
          </h3>
          <p class="m-0 text-[15px] text-[#4B5063]">
            Every certificate becomes an endpoint: requested once, renewed automatically.
          </p>

          <ul class="m-0 flex list-none flex-wrap gap-2 p-0">
            <li
              v-for="c in gainChips"
              :key="c.text"
              class="inline-flex items-center gap-2 rounded-full border border-[#C9DAF7] bg-white py-1.5 pl-1.5 pr-2.5 text-[14px] text-[#2B3044]"
            >
              <span
                aria-hidden="true"
                class="flex size-6.5 items-center justify-center rounded-full bg-[#E6EEFC] text-[13px]"
              >{{ c.icon }}</span>{{ c.text }}
            </li>
          </ul>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 self-start text-[15px] font-bold text-[#2457C5]"
            @click="setPath('tech')"
          >
            See how it works
            <svg
              width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
            >
              <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
            </svg>
          </button>
        </div>

        <div
          class="endpoint-card relative flex min-w-0 flex-col gap-3.25 overflow-hidden rounded-[20px] border border-[#C9DAF7] px-5 pb-4.5 pt-5 shadow-[0_34px_60px_-36px_rgba(36,87,197,0.4)]"
        >
          <div
            aria-hidden="true"
            class="shield-tile absolute right-6.5 top-4.5 flex size-23 -rotate-6 items-center justify-center rounded-[24px] border border-[#C9DAF7] shadow-[0_20px_40px_-20px_rgba(226,0,116,0.6)]"
          >
            <svg width="52" height="52" viewBox="0 0 24 24" fill="#E6EEFC" stroke="#2457C5" stroke-width="1.5" stroke-linejoin="round">
              <path d="M12 2.5 4 5.6v6.1c0 5 3.4 8.8 8 9.8 4.6-1 8-4.8 8-9.8V5.6z" />
              <path d="m8.5 12 2.4 2.4 4.6-4.8" fill="none" stroke-width="2" stroke-linecap="round" />
            </svg>
          </div>

          <span
            class="self-start rounded-full bg-navy-800 px-2.5 py-1.25 text-[11px] font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_18px_-10px_rgba(226,0,116,0.8)]"
          >With DNS3L - automated</span>
          <h3 class="m-0 text-[23px] font-extrabold tracking-[-0.03em] text-[#12172B]">
            Certificates as an endpoint 😍
          </h3>

          <ul class="m-0 flex list-none flex-col p-0">
            <li
              v-for="step in endpointSteps"
              :key="step.verb"
              class="flex items-center gap-3 border-b border-[rgba(36,87,197,0.12)] py-2.5"
            >
              <span
                class="flex h-7 flex-[0_0_28px] items-center justify-center rounded-full bg-navy-800 text-white shadow-[0_6px_14px_-6px_rgba(30,42,71,0.5)]"
              >
                <svg
                  width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
                >
                  <path d="m6 12 4 4 8-8" />
                </svg>
              </span>
              <span class="text-[15px] text-[#2B3044]">
                <strong class="text-[#12172B]">{{ step.verb }}</strong> {{ step.text }}
              </span>
            </li>
          </ul>

          <div
            class="mt-auto flex items-start gap-2.5 rounded-[14px] border border-[#C9DAF7] bg-white/80 px-3.75 py-2.75"
          >
            <span aria-hidden="true" class="text-2xl font-extrabold leading-[0.9] text-[#2457C5]">&ldquo;</span>
            <p class="m-0 text-[15px] font-bold italic text-[#12172B]">
              <span class="text-[#2457C5]">Where is the endpoint</span>
              from which my app can always retrieve a valid X.509?
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * The manager path's centre section: the same six steps told twice.
 *
 * Left, today: six manual steps that end in "repeat before expiry, or risk an
 * outage", beside the browser warning a customer actually sees. Right, the
 * pattern change: the certificate stops being a file that is handed over and
 * becomes an endpoint the application reads.
 *
 * The two quotes carry the point for a non-technical reader - the question
 * changes from "who owns this?" to "where do I fetch it?".
 */
const { setPath } = useHomePath()

const painChips = [
  { icon: '⛔', tile: 'bg-[#F7DDE2]', text: 'Outages for your users' },
  { icon: '🔥', tile: 'bg-[#FDEBD3]', text: 'Firefighting, no clear owner' },
  { icon: '📉', tile: 'bg-[#EEF3FD]', text: 'Broken SLAs and lost trust' }
]

const gainChips = [
  { icon: '⚡', text: 'Minutes instead of days' },
  { icon: '🔁', text: 'Renewals without tickets' },
  { icon: '✔️', text: 'Clear ownership' }
]

const manualSteps = [
  { text: 'Generate key and CSR <strong class="text-[#12172B]">by hand</strong>' },
  { text: 'Open a ticket and wait for someone to issue it' },
  { text: 'Receive the certificate by mail or file share' },
  { text: 'Copy it onto every host and reconfigure the app' },
  { text: 'Track the expiry date in a calendar or spreadsheet' },
  { text: 'Repeat it all before expiry, <strong class="text-[#A3122B]">or risk an outage</strong>', last: true }
]

const endpointSteps = [
  { verb: 'Create', text: 'a certificate once, in the UI or via API' },
  { verb: 'Validate', text: 'automatically via the DNS-01 challenge' },
  { verb: 'Deliver', text: 'key and full chain from one stable endpoint' },
  { verb: 'Renew', text: 'before expiry, without a calendar entry' },
  { verb: 'Manage', text: 'all certificates of all CAs in one overview' },
  { verb: 'Delete', text: 'certificates you no longer need, with one click' }
]
</script>

<style scoped>
/* Layered gradients: too long for arbitrary Tailwind values to stay readable. */
.problem-card {
  background:
    radial-gradient(45% 50% at 100% 0%, #FBE9EC 0%, rgba(251, 233, 236, 0) 70%),
    radial-gradient(35% 40% at 0% 100%, #E3EBFC 0%, rgba(227, 235, 252, 0) 70%),
    #FFFFFF;
}

.manual-card {
  background: linear-gradient(180deg, #F7F7FA 0%, #EEEEF4 100%);
}

.endpoint-card {
  background:
    radial-gradient(70% 55% at 100% 0%, #C9DAF7 0%, rgba(255, 194, 226, 0) 70%),
    radial-gradient(60% 40% at 0% 100%, #DCE6FB 0%, rgba(251, 215, 234, 0) 70%),
    linear-gradient(180deg, #F5F8FE 0%, #EAF0FD 100%);
}

.shield-tile {
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.95), rgba(255, 214, 235, 0.7));
}
</style>