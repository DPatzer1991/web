<template>
  <section class="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-8">
    <header class="flex flex-col gap-1">
      <span v-if="preview" class="flex items-center gap-2">
        <span class="rounded-full bg-[#E6EEFC] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#1A4F8A]">
          Draft · v2
        </span>
        <NuxtLink to="/claim" class="text-[12px] font-semibold text-[#4B5063] underline">
          compare with the current form
        </NuxtLink>
      </span>

      <h1 class="text-[clamp(26px,3.2vw,34px)] font-extrabold tracking-[-0.02em] text-[#12172B]">
        Claim a certificate
      </h1>
      <p class="text-[14px] text-[#4B5063]">
        Claim once. DNS3L validates via DNS-01 and keeps it renewed.
      </p>
    </header>

    <ClaimHowTo
      ref="howTo"
      :ca-id="form.ca.value"
      :name="form.name.value"
      @go-to-form="scrollToForm"
    />

    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">

      <!-- ===================== Form ===================== -->
      <form
        ref="formEl"
        class="flex flex-col gap-6 rounded-[16px] border bg-white p-6 transition-all duration-500"
        :class="flash
          ? 'border-[#F3C9DC] shadow-[0_0_0_6px_rgba(226,0,123,0.12)]'
          : 'border-[#ECE7EE]'"
        @submit.prevent="send"
      >

        <!-- ---------- 1 Certificate authority ---------- -->
        <fieldset class="flex flex-col gap-3 border-0 p-0">
          <legend class="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">
            1 – Certificate authority
          </legend>

          <div class="flex w-fit gap-1 rounded-[10px] bg-[#F3F2F7] p-1">
            <button
              v-for="f in filters"
              :key="f.value"
              type="button"
              class="rounded-[7px] px-3 py-1.5 text-[12px] font-bold transition-colors"
              :class="caFilter === f.value ? 'bg-white text-[#12172B]' : 'text-[#4B5063] hover:text-[#12172B]'"
              :aria-pressed="caFilter === f.value"
              @click="caFilter = f.value"
            >
              {{ f.label }} – {{ countFor(f.value) }}
            </button>
          </div>

          <div class="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            <label
              v-for="c in visibleCas"
              :key="c.id"
              class="flex items-center gap-2.5 rounded-[11px] px-3 py-2.5 transition-colors"
              :class="[
                form.ca.value === c.id ? 'border-2 border-[#2457C5] bg-[#F3F7FE]' : 'border border-[#ECE7EE] hover:bg-[#FAFAFD]',
                c.enabled === false ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              ]"
            >
              <input
                v-model="form.ca.value"
                type="radio"
                name="ca-v2"
                :value="c.id"
                :disabled="c.enabled === false"
                class="size-4 shrink-0 accent-[#2457C5]"
              >
              <CaLogo :id="c.id" :name="c.name" :logo="c.logo" size="sm" />
              <span class="flex min-w-0 flex-col">
                <span class="flex min-w-0 items-center gap-1.5">
                  <span class="truncate text-[13px] font-bold text-[#12172B]">{{ c.name }}</span>
                  <span
                    v-if="unreachable.has(c.id)"
                    class="shrink-0 rounded-full bg-[#FDE7EB] px-1.5 py-0.5 text-[9.5px] font-bold text-[#C8364B]"
                  >
                    offline
                  </span>
                </span>
                <span class="truncate text-[11px] text-[#4B5063]">{{ subline(c) }}</span>
              </span>
            </label>
          </div>

          <div
            v-if="selectedCa"
            class="flex flex-col gap-1 rounded-[10px] bg-[#EFF4FD] px-4 py-3 text-[12.5px] leading-snug text-[#2B3044]"
          >
            <p>
              <strong class="font-bold text-[#12172B]">{{ selectedCa.name }} is good for:</strong>
              {{ describeCa(selectedCa).goodFor.join(' · ') }}
            </p>
            <p>
              <strong class="font-bold text-[#12172B]">Choose it when:</strong>
              {{ describeCa(selectedCa).chooseWhen }}
            </p>
          </div>

          <p
            v-if="selectedCa && unreachable.has(selectedCa.id)"
            class="flex flex-col gap-0.5 rounded-[10px] border border-[#F3C9D2] bg-[#FDF2F4] px-4 py-3 text-[12.5px] leading-snug text-[#C8364B]"
          >
            <strong class="font-bold">{{ selectedCa.name }} did not answer on the last check.</strong>
            <span>{{ unreachable.get(selectedCa.id) }} — a claim may fail. The check can be up to 30 seconds old.</span>
          </p>
        </fieldset>

        <!-- ---------- 2 Name ---------- -->
        <fieldset class="flex flex-col gap-4 border-0 p-0">
          <legend class="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">2 – Name</legend>

          <div class="grid gap-4 md:grid-cols-2">
            <!--
              One field that reads as the finished name: the wildcard appears as
              a pill in front, the suffix as a pill behind, and the input holds
              only the part that is really typed.
            -->
            <div class="flex flex-col gap-1.5">
              <label for="cl2-prefix" class="text-[13px] font-bold text-[#2B3044]">FQDN</label>

              <span
                class="flex min-h-10 items-stretch overflow-hidden rounded-[9px] border bg-white"
                :class="form.errors.prefix ? 'border-2 border-[#C8364B]' : 'border-[#DCD8E4] focus-within:border-[#2457C5]'"
              >
                <span
                  v-if="form.wildcard.value"
                  title="Added by the wildcard option"
                  class="flex items-center border-r border-[#C9DAF7] bg-[#E6EEFC] px-2.5 font-mono text-[14px] font-bold text-[#1A4F8A]"
                >*.</span>

                <input
                  id="cl2-prefix"
                  ref="prefixInput"
                  v-model.trim="form.prefix.value"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="app or x5c.foobar"
                  class="min-w-0 flex-1 px-3 font-mono text-[13.5px] text-[#12172B] outline-none placeholder:font-sans placeholder:text-[#9A97A6]"
                  @blur="tidyName"
                  @keydown.enter.prevent="tidyName"
                  @paste="onPaste"
                >

                <button
                  type="button"
                  title="Set by the domain suffix – click to change"
                  class="flex items-center gap-1.5 border-l border-[#BFCBE3] bg-[#F3F7FE] px-2.5 font-mono text-[13px] whitespace-nowrap text-[#1A4F8A]"
                  @click="focusSuffix"
                >
                  <span class="underline decoration-dotted underline-offset-4">.{{ suffixShown }}</span>
                  <span aria-hidden="true">▾</span>
                </button>
              </span>

              <!-- Says what was understood, rather than silently rewriting it -->
              <p v-if="prefixNote" role="status" class="text-[11.5px] text-[#1A4F8A]">
                {{ prefixNote }}
              </p>
              <p v-else class="text-[11.5px] text-[#4B5063]">
                Paste a whole name if you like – the suffix and a leading
                <code class="font-mono">*.</code> are sorted out for you.
              </p>
            </div>

            <div class="flex flex-col gap-1.5">
              <label for="cl2-suffix" class="text-[13px] font-bold text-[#2B3044]">Domain suffix</label>
              <select
                id="cl2-suffix"
                ref="suffixSelect"
                v-model="form.rtz.value"
                class="h-10 rounded-[9px] border bg-white px-2.5 text-[13.5px] text-[#12172B] focus:outline-none"
                :class="form.errors.rtz ? 'border-2 border-[#C8364B]' : 'border-[#DCD8E4] focus:border-[#2457C5]'"
              >
                <option value="">Please select one</option>
                <option v-for="z in form.zones.value" :key="z.root" :value="z.root">
                  {{ z.root.replace(/\.$/, '') }}
                </option>
              </select>
              <p v-if="!form.zonesLoading.value && !form.zones.value.length" class="text-[11.5px] text-[#9A5B1E]">
                No delegated root zone is available for this CA.
              </p>
              <p v-else class="text-[11.5px] text-[#4B5063]">
                Only zones delegated to DNS3L – others cannot be validated.
              </p>
            </div>
          </div>

          <label class="flex cursor-pointer items-start gap-3 rounded-[11px] border border-[#DCD8E4] px-4 py-3">
            <input v-model="form.wildcard.value" type="checkbox" class="mt-0.5 size-4 shrink-0 accent-[#2457C5]">
            <span class="flex flex-col">
              <span class="text-[13.5px] font-bold text-[#12172B]">Wildcard</span>
              <span class="text-[12px] text-[#4B5063]">
                Covers every direct subdomain of
                <code class="font-mono">{{ form.name.value || 'the name' }}</code>
              </span>
            </span>
          </label>
           <label
            class="flex items-start gap-3 rounded-[11px] border border-[#DCD8E4] px-4 py-3"
            :class="form.autodnsAvailable.value ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'"
          >
            <input
              v-model="form.autodns.value"
              type="checkbox"
              :disabled="!form.autodnsAvailable.value"
              class="mt-0.5 size-4 shrink-0 accent-[#2457C5]"
            >
            <span class="flex flex-col">
              <span class="text-[13.5px] font-bold text-[#12172B]">AutoDNS</span>
              <span class="text-[12px] text-[#4B5063]">
                Create the A record for the FQDN in internal DNS
              </span>
              <span v-if="form.wildcard.value" class="text-[11.5px] text-[#9A5B1E]">
                Not available for wildcards – an A record needs one concrete name.
              </span>
              <span v-else-if="form.rtz.value && !form.autodnsAvailable.value" class="text-[11.5px] text-[#9A5B1E]">
                This root zone has no AutoDNS provider configured.
              </span>
            </span>
          </label>

          <div v-if="form.autodns.value" class="ml-7 flex flex-col gap-1.5 rounded-[11px] bg-[#F7F8FD] px-4 py-3">
            <label for="cl2-ip" class="text-[13px] font-bold text-[#2B3044]">
              IPv4 address <span class="font-normal text-[#4B5063]">– required for the A record</span>
            </label>
            <input
              id="cl2-ip"
              v-model.trim="form.ip.value"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              placeholder="10.0.0.1"
              class="h-10 max-w-50 rounded-[9px] border bg-white px-3 font-mono text-[13.5px] text-[#12172B] placeholder:font-sans placeholder:text-[#9A97A6] focus:outline-none"
              :class="form.errors.ip ? 'border-2 border-[#C8364B]' : 'border-[#DCD8E4] focus:border-[#2457C5]'"
            >
            <p v-if="ipNote" class="text-[11.5px]" :class="ipNote.bad ? 'text-[#C8364B]' : 'text-[#9A5B1E]'">
              {{ ipNote.text }}
            </p>
            <p class="text-[11.5px] text-[#4B5063]">
              One A record for <code class="font-mono">{{ form.name.value || 'the FQDN' }}</code>.
              SANs get no DNS record.
            </p>
          </div>
        </fieldset>

        <!-- ---------- 3 SANs ---------- -->
        <fieldset class="flex flex-col gap-3 border-0 p-0">
          <legend class="mb-1 text-[10.5px] font-bold uppercase tracking-wide text-[#4B5063]">
            3 – Additional SANs <span class="font-normal normal-case tracking-normal">– optional</span>
          </legend>

          <div
            v-for="g in sans.resolved.value"
            :key="g.id"
            class="flex flex-col gap-1.5"
            role="group"
            :aria-label="`SANs on .${g.zone || 'the chosen zone'}`"
          >
            <div class="flex flex-wrap items-start gap-2">
              <!-- Chips and the draft input share one box, like a tag field -->
              <div
                class="flex min-h-11 min-w-0 flex-[1_1_300px] flex-wrap items-center gap-1.5 rounded-[9px] border bg-white px-1.5 py-1"
                :class="g.rows.some(r => r.tone === 'bad') ? 'border-[#E8A7B3]' : 'border-[#DCD8E4]'"
              >
                <span
                  v-for="r in g.rows"
                  :key="r.id"
                  :title="r.message || r.full"
                  class="inline-flex items-center gap-0.5 rounded-[7px] border py-0.5 pl-2 pr-0.5"
                  :class="toneChip[r.tone]"
                >
                  <span class="font-mono text-[12.5px]">{{ r.label }}</span>
                  <button
                    type="button"
                    :aria-label="`Remove ${r.label}`"
                    class="flex size-5 items-center justify-center rounded-[5px] text-[#6B7085] hover:bg-black/5"
                    @click="sans.removeRow(groupById(g.id), r.id)"
                  >✕</button>
                </span>

                <input
                  :value="g.draft"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  :placeholder="g.rows.length ? 'add more…' : 'www, api, *.dev'"
                  :aria-label="`Host names on .${g.zone}, separated by commas`"
                  class="min-h-7 min-w-30 flex-[1_1_160px] bg-transparent px-1.5 font-mono text-[13px] text-[#12172B] outline-none placeholder:font-sans placeholder:text-[#9A97A6]"
                  @input="sans.onDraft(groupById(g.id), ($event.target as HTMLInputElement).value)"
                  @keydown="sans.onKey(groupById(g.id), $event)"
                  @blur="sans.commit(groupById(g.id))"
                >
              </div>

              <select
                :value="g.domain"
                :aria-label="'Zone for these SANs'"
                class="h-11 flex-[0_0_240px] max-w-full rounded-[9px] border border-[#DCD8E4] bg-white px-2.5 text-[13px] text-[#12172B] focus:border-[#2457C5] focus:outline-none"
                @change="groupById(g.id).domain = ($event.target as HTMLSelectElement).value"
              >
                <option :value="SAME_ZONE">Same as FQDN (.{{ suffixShown }})</option>
                <option v-for="z in sans.zoneRoots.value" :key="z" :value="z">.{{ z }}</option>
              </select>

              <button
                v-if="g.removable"
                type="button"
                class="h-11 rounded-[9px] border border-[#F1C7CF] bg-[#FFF6F8] px-3 text-[13px] font-bold text-[#A3122B]"
                @click="sans.removeGroup(g.id)"
              >
                Remove row
              </button>
            </div>

            <!-- One line per chip that needs explaining, never a generic one -->
            <p
              v-for="r in g.rows.filter(x => x.message)"
              :key="`m-${r.id}`"
              :role="r.tone === 'bad' ? 'alert' : 'status'"
              class="text-[11.5px]"
              :class="r.tone === 'bad' ? 'text-[#C8364B]' : 'text-[#9A5B1E]'"
            >
              <code class="font-mono">{{ r.label }}</code>: {{ r.message }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
            <button
              type="button"
              class="inline-flex min-h-9 items-center gap-1.5 rounded-[9px] border border-dashed border-[#B9CCF2] bg-white px-3 text-[13px] font-bold text-[#2457C5]"
              :disabled="!sans.zoneRoots.value.length"
              @click="sans.addGroup()"
            >
              + Another domain
            </button>
            <span class="text-[11.5px] text-[#4B5063]">
              Comma or Enter adds a name. For a wildcard type
              <code class="font-mono">*.</code> in front.
            </span>
          </div>

          <details v-if="sans.examples.value.length" class="rounded-[9px] border border-[#ECEEF3] bg-[#FAFBFD]">
            <summary class="cursor-pointer px-3 py-2 text-[12.5px] font-bold text-[#2457C5]">Show examples</summary>
            <ul class="m-0 flex list-none flex-col p-0">
              <li
                v-for="ex in sans.examples.value"
                :key="ex.key"
                class="flex items-center justify-between gap-3 border-t border-[#EEF1F7] px-3 py-2.5"
              >
                <span class="flex min-w-0 flex-col gap-0.5">
                  <span class="text-[12.5px] font-bold text-[#12172B]">{{ ex.title }}</span>
                  <code class="font-mono text-[12px] text-[#1A4F8A]">{{ ex.input }}</code>
                  <span v-if="ex.note" class="text-[11.5px] text-[#4B5063]">{{ ex.note }}</span>
                </span>
                <button
                  type="button"
                  class="min-h-8 shrink-0 rounded-[8px] border border-[#C9DAF7] bg-white px-2.5 text-[12.5px] font-bold text-[#2457C5]"
                  @click="ex.apply()"
                >Use</button>
              </li>
            </ul>
          </details>
        </fieldset>

        <!-- ---------- Footer ---------- -->
        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EEF4] pt-4">
          <p class="flex items-center gap-2 text-[12.5px]" :class="hint ? 'text-[#9A5B1E]' : 'text-[#17663A]'">
            <span aria-hidden="true">●</span>
            {{ hint ?? `Ready to claim ${form.fqdn.value}` }}
          </p>

          <div class="flex items-center gap-3">
            <UButton
              type="button"
              variant="outline"
              color="neutral"
              :disabled="form.loading.value"
              class="rounded-[9px] border-[#DCD5E0] bg-white px-4 text-[#4B5063]"
              @click="resetForm"
            >
              Reset
            </UButton>
            <UButton
              type="submit"
              :loading="form.loading.value"
              :disabled="!loggedIn || !!hint || form.loading.value"
              class="rounded-[9px] bg-navy-800 px-4 font-bold text-white hover:bg-[#16203a] disabled:bg-[#D7DAE3] disabled:text-[#8A8FA0]"
            >
              Get your certificate →
            </UButton>
          </div>
        </div>

        <p v-if="!loggedIn" class="rounded-[9px] bg-[#FDF0D5] px-3.5 py-2.5 text-[13px] text-[#7A4A12]">
          🔒 Please log in to claim a certificate.
        </p>

        <div v-if="form.errorText.value" class="flex flex-col gap-1 rounded-[11px] border border-[#F3C9D2] bg-[#FDF2F4] px-4 py-3">
          <span class="text-[13px] font-bold text-[#C8364B]">The request was rejected</span>
          <code class="wrap-break-word text-[12px] text-[#C8364B]">{{ form.errorText.value }}</code>
        </div>
      </form>

      <!-- ===================== Summary ===================== -->
      <aside class="flex flex-col gap-3 self-start">
        <div class="flex flex-col gap-4 rounded-[16px] bg-navy-800 p-5">
          <span class="text-[10.5px] font-bold uppercase tracking-wide text-[#9FB2D8]">You will get</span>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] text-[#9FB2D8]">Common name</span>
            <span class="break-all font-mono text-[13.5px] font-bold text-white">{{ form.fqdn.value || '–' }}</span>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] text-[#9FB2D8]">Subject alternative names</span>
            <span v-if="!sans.preview.value.length" class="text-[13px] text-white">none</span>
            <!-- Grouped by zone, because that is how they were entered -->
            <div v-for="p in sans.preview.value" :key="p.zone" class="flex flex-col gap-0.5">
              <span v-if="sans.preview.value.length > 1" class="font-mono text-[10.5px] text-[#9DBCF5]">.{{ p.zone }}</span>
              <span v-for="n in p.names" :key="n" class="break-all font-mono text-[12px] text-white">{{ n }}</span>
            </div>
          </div>

          <div v-if="form.autodns.value" class="flex flex-col gap-1">
            <span class="text-[11px] text-[#9FB2D8]">A record</span>
            <span class="font-mono text-[12.5px] text-white">{{ form.ip.value || '–' }}</span>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] text-[#9FB2D8]">Issued by</span>
            <span class="text-[13px] text-white">
              {{ selectedCa ? `${selectedCa.name} – ${selectedCa.type}` : '–' }}
            </span>
          </div>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] text-[#9FB2D8]">Your app polls</span>
            <code class="break-all font-mono text-[11px] text-[#9FB2D8]">{{ form.endpoint.value }}</code>
          </div>
        </div>

        <p class="text-[12.5px] leading-snug text-[#4B5063]">
          Validation runs via DNS-01 in the delegated zone. Your hosts never
          need to be reachable from the internet.
        </p>
      </aside>
    </div>

    <ClaimSuccess
      :result="created"
      @close="created = null"
      @browse="goToCertificates"
      @howto="showGuide"
    />
  </section>
</template>

<script setup lang="ts">
import type { Ca } from '~/composables/useDns3l'
import type { ClaimResult } from '~/components/ClaimSuccess.vue'
import { SAME_ZONE } from '~/composables/useSanGroups'

/**
 * Claim form, second draft.
 *
 * Same request, same rules, same CA picker as Claim.vue - the logic still
 * comes from useClaimForm, so neither form can drift from what the daemon
 * accepts. What changed is the part people get wrong:
 *
 *  - the FQDN reads as one name, with the wildcard and the suffix as pills,
 *    and a pasted "*.app.example.com" is taken apart instead of rejected;
 *  - SANs are chips in rows per delegated zone, each one checked on its own
 *    and told what is wrong with it, instead of one string and one sentence;
 *  - names on a second delegated zone are possible at all;
 *  - AutoDNS names the record it will create.
 *
 * Which of the two the /claim route serves is decided in
 * app/config/claimVariant.ts.
 */
defineProps<{
  /** Shows the "draft" marker. Set on the preview route, not after a swap. */
  preview?: boolean
}>()

const { $auth } = useNuxtApp()
const route = useRoute()
const router = useRouter()

const loggedIn = computed(() => !!$auth?.loggedIn)
const { data: cas } = useCaList()

/**
 * The SAN list is produced by useSanGroups, which in turn needs the name from
 * useClaimForm - so the form reads the names through this hop. A plain getter
 * rather than a watcher: the value must be exact at the moment submit() reads
 * it, not one tick later.
 */
let readSanNames: () => string[] = () => []
const form = useClaimForm(undefined, { sanNames: () => readSanNames() })

const sans = useSanGroups({
  zones: () => form.zones.value,
  suffix: () => form.rtz.value,
  fqdn: () => form.fqdn.value,
  baseName: () => form.name.value,
  wildcard: () => form.wildcard.value
})
readSanNames = () => sans.names.value

/** Submit is blocked by the form's own rules first, then by the chips. */
const hint = computed(() => form.hint.value ?? sans.hint.value)

const toneChip = {
  ok: 'border-[#C9DAF7] bg-[#F3F7FE] text-[#12172B]',
  warn: 'border-[#F3D9A8] bg-[#FFF8EC] text-[#7A4A12]',
  bad: 'border-[#F3C9D2] bg-[#FDF2F4] text-[#C8364B]'
}

/** The editor needs the writable group, the template iterates the resolved one. */
const groupById = (id: number) => sans.groups.value.find(g => g.id === id)!

const suffixShown = computed(() => sans.mainZone.value || 'domain')

/* --- CA picker --------------------------------------------------------- */

const filters = [
  { label: 'All', value: 'all' as const },
  { label: 'Public', value: 'public' as const },
  { label: 'Private', value: 'private' as const }
]
const caFilter = ref<'all' | 'public' | 'private'>('all')

const matches = (type: string, want: 'public' | 'private') =>
  want === 'private' ? type === 'private' : type !== 'private'

const countFor = (v: typeof caFilter.value) => {
  if (v === 'all') return cas.value.length
  return cas.value.filter(c => matches(c.type, v)).length
}

const visibleCas = computed(() => {
  const f = caFilter.value
  if (f === 'all') return cas.value
  return cas.value.filter(c => matches(c.type, f))
})

const selectedCa = computed(() => cas.value.find(c => c.id === form.ca.value))

const { unreachable } = useCaHealth()

const subline = (c: Ca) =>
  [c.type === 'private' ? 'Private' : 'Public', c.acme ? 'ACME' : 'Legacy', ...describeCa(c).tags]
    .join(' · ')

watch(cas, (list) => {
  if (list.some(c => c.id === form.ca.value)) return
  const fromQuery = String(route.query.ca ?? '')
  form.ca.value = list.find(c => c.id === fromQuery)?.id
    ?? list.find(c => c.enabled !== false)?.id
    ?? ''
}, { immediate: true })

/* --- The name field ----------------------------------------------------- */

const prefixNote = ref('')

/**
 * Take the entered text apart instead of refusing it.
 *
 * People paste the name they already have in their head, with the star and
 * the domain attached. v1 marks that red; here the star becomes the wildcard
 * switch, a known delegated zone becomes the suffix, and a note says so - a
 * silent rewrite would be worse than the error it replaces.
 *
 * Runs when the field is left, on Enter and after a paste - never on every
 * keystroke: rewriting the value while someone is still typing it eats the
 * characters that follow.
 */
function tidyName() {
  let value = form.prefix.value.trim().toLowerCase()
  const notes: string[] = []

  if (value.startsWith('*.')) {
    value = value.slice(2)
    form.wildcard.value = true
    notes.push('the * became the wildcard option')
  } else if (/^\*[a-z0-9]/.test(value)) {
    value = value.slice(1)
    form.wildcard.value = true
    notes.push('the dot was missing after the *, we added it')
  } else if (value === '*') {
    value = ''
    form.wildcard.value = true
    notes.push('the * became the wildcard option')
  }

  // Longest zone first: internal.example.com must win over example.com.
  const zone = form.zones.value
    .map(z => z.root.replace(/\.$/, ''))
    .filter(z => value.endsWith(`.${z}`))
    .sort((a, b) => b.length - a.length)[0]

  if (zone) {
    value = value.slice(0, -(zone.length + 1))
    form.rtz.value = form.zones.value.find(z => z.root.replace(/\.$/, '') === zone)!.root
    notes.push(`.${zone} became the domain suffix`)
  }

  form.prefix.value = value
  prefixNote.value = notes.length ? `Understood: ${notes.join(', ')}.` : ''
}

/** A paste is the case this is really for, so sort it out at once. */
function onPaste() {
  nextTick(tidyName)
}

const suffixSelect = ref<HTMLSelectElement | null>(null)
function focusSuffix() {
  suffixSelect.value?.focus()
}

/* --- AutoDNS ------------------------------------------------------------ */

const PRIVATE_V4 = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/

/** Extra context for the address field; the hard check stays in useClaimForm. */
const ipNote = computed(() => {
  const ip = form.ip.value.trim()
  if (!ip) return null
  if (ip.includes(':')) return { bad: true, text: 'AutoDNS creates an A record, so it needs an IPv4 address, not IPv6.' }
  if (form.errors.ip) return null
  if (!PRIVATE_V4.test(ip)) return { bad: false, text: 'This is not a private address. Check that internal DNS should point there.' }
  return null
})

/* --- Prefill, focus and the jump from the guide -------------------------- */

form.prefix.value = String(route.query.prefix ?? '')
form.wildcard.value = route.query.wildcard === '1'
if (route.query.san) {
  const g = sans.groups.value[0]!
  g.draft = String(route.query.san)
  sans.commit(g)
}

const formEl = ref<HTMLFormElement | null>(null)
const prefixInput = ref<HTMLInputElement | null>(null)

onMounted(() => prefixInput.value?.focus({ preventScroll: true }))

const flash = ref(false)
let flashTimer: ReturnType<typeof setTimeout> | undefined

function scrollToForm() {
  formEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  prefixInput.value?.focus({ preventScroll: true })

  flash.value = true
  clearTimeout(flashTimer)
  flashTimer = setTimeout(() => { flash.value = false }, 1200)
}

onBeforeUnmount(() => clearTimeout(flashTimer))

/* --- Actions ------------------------------------------------------------ */

const created = ref<ClaimResult | null>(null)
const howTo = ref<{ openStep: (n?: number) => void } | null>(null)

async function send() {
  const fqdn = form.fqdn.value
  const sent = [...form.sanList.value]
  const caId = form.ca.value
  const caName = selectedCa.value?.name ?? caId
  const caType = selectedCa.value?.type ?? ''

  const name = await form.submit()
  if (!name) return

  created.value = {
    fqdn,
    sans: sent,
    caName,
    caType,
    endpoint: `/api/v1/ca/${caId}/crt/${name}/pem/fullchain`
  }
}

function goToCertificates() {
  const caId = form.ca.value
  created.value = null
  router.push(`/browse/${caId}`)
}

function showGuide() {
  created.value = null
  howTo.value?.openStep(2)
  nextTick(() => {
    document.getElementById('tech-howto')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function resetForm() {
  form.reset()
  sans.clear()
  prefixNote.value = ''
  prefixInput.value?.focus({ preventScroll: true })
}
</script>