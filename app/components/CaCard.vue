<template>
  <article
    class="flex flex-col overflow-hidden rounded-[18px] border border-[#ECE7EE] bg-white"
    :class="{ 'opacity-60': ca.enabled === false }"
  >
    <header class="flex flex-col gap-3 px-5 pt-5">
      <div class="flex items-start gap-3">
        <CaLogo :id="ca.id" :name="ca.name" :logo="ca.logo" />
        <div class="flex min-w-0 flex-col gap-0.5">
          <h3 class="truncate text-[17px] font-extrabold tracking-[-0.01em] text-[#12172B]">
            {{ ca.name }}
          </h3>
          <p
            class="line-clamp-2 min-h-[2.75em] text-[13px] leading-snug text-[#4B5063]"
            :title="ca.desc"
          >
            {{ ca.desc }}
          </p>
        </div>
      </div>

      <!--
        Badges are limited to properties the API really reports:
        `type` (public/private) and `acme`. Labels such as DV, OV,
        "Not trusted" or "Test only" exist in the design mockup but in no
        backend field, so they are left out rather than guessed.
      -->
      <ul class="m-0 flex list-none flex-wrap gap-1.5 p-0">
        <li
          class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
          :class="isPrivate ? 'bg-[#EDE7FB] text-[#6D43C8]' : 'bg-[#FDF0D5] text-[#9A5B1E]'"
        >
          {{ isPrivate ? 'Private' : 'Public' }}
        </li>
        <li class="rounded-full bg-[#F1F0F5] px-2.5 py-0.5 text-[11px] font-bold text-[#4B5063]">
          {{ ca.acme ? 'ACME' : 'Legacy' }}
        </li>
        <li v-if="ca.enabled === false" class="rounded-full bg-[#FBE3E7] px-2.5 py-0.5 text-[11px] font-bold text-[#C8364B]">
          Disabled
        </li>
        <li
          v-if="offline"
          class="rounded-full bg-[#FDE7EB] px-2.5 py-0.5 text-[11px] font-bold text-[#C8364B]"
          :title="offline"
        >
          Not reachable
        </li>
      </ul>
    </header>

        <!--
      One line, on every card, in the same place. Reporting only the
      exceptions left the untroubled cards with a hole where the warning
      sometimes sits, and that made them look unfinished rather than calm.
      A line that is always there keeps the grid even.

      Grey when there is nothing to report, never green: a card that
      announces "all good" in colour stops being read, and then the one card
      with a real problem goes unread with it.
    -->
    <div
      class="mx-5 mt-4 flex items-center gap-2 border-t border-[#F0EEF4] pt-3 text-[12.5px]"
      :class="expiredCount > 0 ? 'font-bold text-[#C8364B]' : 'text-[#9A97A6]'"
    >
      <UIcon
        :name="expiredCount > 0 ? 'i-lucide-triangle-alert' : 'i-lucide-check'"
        class="size-3.75 shrink-0"
      />
      <span v-if="expiredCount > 0">
        {{ expiredCount }} {{ expiredCount === 1 ? 'certificate' : 'certificates' }} expired
      </span>
      <span v-else>Nothing expired</span>
    </div>

    <!-- Link to the CA's root certificates, when the operator configured one -->
    <a
      v-if="ca.roots"
      :href="ca.roots"
      target="_blank"
      rel="noopener noreferrer"
      class="mx-5 mt-3 text-[13px] font-bold text-[#2457C5] hover:underline"
    >
      Root certificates ↗
    </a>
    <div class="mt-auto p-5">
      <UButton
        :to="`/browse/${ca.id}`"
        :disabled="ca.enabled === false"
        block
        class="rounded-[10px] bg-navy-800 py-3 font-bold text-white hover:bg-[#16203a]"
      >
        Browse {{ ca.totalIssued }} {{ ca.totalIssued === 1 ? 'certificate' : 'certificates' }} →
      </UButton>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { Ca } from '~/composables/useDns3l'

/**
 * One certificate authority, rendered as a card.
 *
 * Deliberate scope
 * ----------------
 * This component issues no request of its own. Everything it shows is part of
 * the single `GET /ca` response, so the overview page costs exactly one
 * request no matter how many CAs are configured.
 *
 * An earlier draft showed a preview of the two certificates closest to expiry.
 * That was dropped for two reasons: it would add one request per card, and the
 * daemon offers no way to ask for "the ones expiring next" - it orders by
 * domain name and has no sort parameter. Sorting in the browser works only as
 * long as the full list is loaded, which stops being true the moment anyone
 * has a few thousand certificates. The per-CA certificate list lives on the
 * detail page, where loading it fully is the point.
 *
  * What the counters mean
 * ----------------------
 * `totalIssued` counts all rows stored for this CA; `totalValid` counts those
 * whose validity window contains the current time (ca/state/dbstate.go). The
 * difference between them is the only thing worth reporting here: expired
 * certificates still on record.
 *
 * A percentage built from these two was actively misleading - a CA with one
 * expired entry read 0 % while working perfectly.
 *
 * A renewal that failed while the certificate is still valid cannot be seen
 * from these numbers at all: such an entry counts as valid right up to the
 * day it expires. That needs a
 */
const props = defineProps<{ ca: Ca }>()

const isPrivate = computed(() => props.ca.type === 'private')

/** Difference between both counters: expired, but not yet deleted. */
const expiredCount = computed(() => Math.max(0, props.ca.totalIssued - props.ca.totalValid))

const { unreachable } = useCaHealth()
const offline = computed(() => unreachable.value.get(props.ca.id))

</script>