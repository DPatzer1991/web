<template>
  <!--
    Page wrapper for the certificate claim workflow.
    Layout and logic live in the Claim components, so the same form can be
    reused elsewhere. Which one runs here is set in app/config/claimVariant.ts.
  -->
  <ClaimV2 v-if="CLAIM_VARIANT === 'v2'" />
  <Claim v-else />
</template>

<script setup lang="ts">
import { CLAIM_VARIANT } from '~/config/claimVariant'
</script>