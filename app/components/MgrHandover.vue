<template>
  <!-- Manager path, last section: the hand-over to the technical path.
       Ported from the mockup (the bar that closes the pathMgr block). -->
  <div class="mx-auto max-w-7xl px-5.5 pb-4">
    <div
      class="flex flex-wrap items-center justify-between gap-2.75 rounded-[20px] bg-navy-800 px-4.5 py-3.75 text-white"
    >
      <span class="flex flex-col gap-0.5">
        <strong class="text-[16px]">Convinced? 🦄 Hand it over to your engineers 🤝</strong>
        <span class="text-[14px] text-[#C9CFE0]">
          They can claim the first certificate in minutes and automate renewals.
        </span>
      </span>

      <button
        type="button"
        class="min-h-9.5 rounded-[12px] bg-white px-3.5 text-[15px] font-bold text-[#12172B]"
        @click="setPath('tech')"
      >Show the technical path 🛠️</button>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * The end of the manager path, and the only switch that matters here.
 *
 * A manager who has read this far is not the person who will claim the first
 * certificate - so the section does not end in a sign-up but in a hand-over:
 * one button that swaps the page to the engineers' path, which useHomePath then
 * scrolls back to the switch.
 */
const { setPath } = useHomePath()
</script>