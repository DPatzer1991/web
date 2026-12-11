/**
 * What the start page is made of, in the order it is shown.
 *
 * This is the one file to edit when a section should move, go away or come
 * back. Home.vue only walks the list.
 *
 *   - switch a section off → `enabled: false` (keeps the line, and the reason)
 *   - reorder              → move the line
 *   - restrict to a path   → `path: 'mgr' | 'tech'`; 'all' shows it in both
 *
 * `path` refers to the audience switch (PathSwitch, useHomePath): engineers get
 * the three-step rail and the walkthrough, managers get risk, timeline,
 * business case and lead time. Sections marked 'all' frame both.
 *
 * Components are imported rather than named as strings, so a typo is a build
 * error instead of a blank section.
 */
import type { Component } from 'vue'
import type { HomePath } from '~/composables/useHomePath'

import HeroSection from '~/components/HeroSection.vue'
import PathSwitch from '~/components/PathSwitch.vue'

// Manager path
import MgrWhyTls from '~/components/MgrWhyTls.vue'
import MgrProblem from '~/components/MgrProblem.vue'
import MgrLifetimes from '~/components/MgrLifetimes.vue'
import MgrRenewalCount from '~/components/MgrRenewalCount.vue'
import MgrEuRules from '~/components/MgrEuRules.vue'
import MgrBusinessCase from '~/components/MgrBusinessCase.vue'
import MgrLeadTime from '~/components/MgrLeadTime.vue'
import MgrHandover from '~/components/MgrHandover.vue'

// Technical path
import MtlsExplainer from '~/components/MtlsExplainer.vue'
import WhyNow from '~/components/WhyNow.vue'
import ProblemSolution from '~/components/ProblemSolution.vue'
import StepWalkthrough from '~/components/StepWalkthrough.vue'

// Both paths
import UseCaseGrid from '~/components/UseCaseGrid.vue'
import GetStartedSection from '~/components/GetStartedSection.vue'

export interface HomeSection {
  /** Stable key for :key and for talking about the section. */
  key: string
  component: Component
  /** Which audience sees it. 'all' is always shown. */
  path: HomePath | 'all'
  /** Set to false to switch the section off. Defaults to on. */
  enabled?: boolean
}

export const homeSections: HomeSection[] = [
  { key: 'hero', component: HeroSection, path: 'all' },
  { key: 'path-switch', component: PathSwitch, path: 'all' },

  // ── Manager path ────────────────────────────────────────────────
  // Order tells a story: risk first, then the pattern change, then the
  // numbers, then the hand-over. Switching one off leaves the rest readable.
  { key: 'mgr-why-tls', component: MgrWhyTls, path: 'mgr' },
  { key: 'mgr-problem', component: MgrProblem, path: 'mgr' },
  // Carries the "Why automation / 47 days" heading for the three cards below.
  { key: 'mgr-lifetimes', component: MgrLifetimes, path: 'mgr' },
  { key: 'mgr-renewal-count', component: MgrRenewalCount, path: 'mgr' },
  { key: 'mgr-eu-rules', component: MgrEuRules, path: 'mgr' },
  { key: 'mgr-business-case', component: MgrBusinessCase, path: 'mgr' },
  { key: 'mgr-lead-time', component: MgrLeadTime, path: 'mgr' },
  { key: 'mgr-handover', component: MgrHandover, path: 'mgr' },

  // ── Technical path ──────────────────────────────────────────────
  // The first three are one numbered rail and belong together: the rail is
  // drawn per component, so dropping the middle one breaks the line.
  { key: 'tech-mtls', component: MtlsExplainer, path: 'tech' },
  { key: 'tech-why-now', component: WhyNow, path: 'tech' },
  { key: 'tech-difference', component: ProblemSolution, path: 'tech' },
  { key: 'tech-walkthrough', component: StepWalkthrough, path: 'tech' },

  // ── Both paths ──────────────────────────────────────────────────
  { key: 'use-cases', component: UseCaseGrid, path: 'all' },
  { key: 'get-started', component: GetStartedSection, path: 'all' }
]