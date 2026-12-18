<template>
  <div>
    <component
      :is="s.component"
      v-for="s in sections"
      :key="s.key"
    />
  </div>
</template>

<script setup lang="ts">
/**
 * Conductor of the start page: sections only, no logic of its own.
 *
 * Which sections exist, in which order and for which audience is decided in
 * app/config/homeSections.ts - this file just renders what is left after
 * filtering by the chosen path.
 */
import { homeSections } from '~/config/homeSections'

const { path, openFromUrl } = useHomePath()

const sections = computed(() => homeSections.filter(
  s => s.enabled !== false && (s.path === 'all' || s.path === path.value)
))

/**
 * A link may name the path it wants (/?path=mgr), which is how the login
 * page - a separate application - sends a manager straight to their sections.
 * Done on mount so the sections below exist before we scroll to them.
 */
onMounted(openFromUrl)
</script>