import type React from 'react'

/**
 * AO module slot contract.
 *
 * An AO module is a separate npm package whose installer copies files into
 * `custom/apps/<slug>/`. It mounts inside Answer Once by exporting a default
 * `AOModule` from `custom/apps/<slug>/module.tsx`, discovered at build time
 * by an eager import.meta.glob over sibling `ao-*` directories in
 * `answer-once/index.tsx`. Absent module directories resolve to an empty
 * glob — no bundle impact.
 *
 * Host-owned extension point — see decision
 * `custom/decisions/0002-ao-module-platform.md`. Modules must not edit AO
 * files to mount.
 */

export interface AOModuleRoute {
  /** Path relative to the app root, e.g. 'community/:channelId'. */
  path: string
  element: React.ReactElement
}

export interface AOModuleNavSection {
  /** Sidebar group label, e.g. 'Community'. */
  group: string
  icon: React.ComponentType<{ className?: string }>
  /**
   * When set, the section renders as a single nav link to this app-relative
   * path (e.g. 'community') instead of a group label + Component — for
   * modules whose navigation lives entirely inside their content columns.
   */
  path?: string
  /** Renders inside the group's content — e.g. a live channel list. */
  Component?: React.ComponentType
}

export interface AOModule {
  slug: string
  routes: AOModuleRoute[]
  navSection?: AOModuleNavSection
  /**
   * Slugs of roles that may see this module's nav section. When set and the
   * user holds none of them, the sidebar group is hidden. Routes are not
   * role-gated by the slot (v1: AO requires auth globally; direct URL access
   * to a module page is the module's own concern).
   */
  requiresRoles?: string[]
}
