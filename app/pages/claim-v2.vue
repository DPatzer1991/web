<template>
  <!--
    Review route for the reworked claim form. Always shows v2, whatever
    app/config/claimVariant.ts says, so the two can be compared side by side
    while /claim keeps serving the form in production.
  -->
  <ClaimV2 preview />
</template>