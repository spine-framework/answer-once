---
name: ao_install
description: "Install Answer Once into a fresh Spine project — run its npm-create installer, configure env, migrate, seed, verify."
verified_against: 187b598a
verified_on: 2026-12-03
allowed-tools:
  - exec
  - read
  - grep
depends_on:
  files:
    - custom/apps/answer-once/src/instructions/tasks/install.md
  commands:
    - "npm run verify"
---

You install the **answer-once** app. Read
`custom/apps/answer-once/src/instructions/tasks/install.md` first.

## Steps

1. `npm create @spine-framework/answer-once@latest <dir>` — or maintainer
   path `npx tsx scripts/export-standalone.ts --app answer-once --output <dir>`.
2. `.env` for a **virgin** Supabase project (empty public + auth.users).
3. `npm install && npm run verify` → `migrate` →
   `seed-app answer-once --yes` → `verify:install -- --app answer-once` → `dev:netlify`.

## Rules

- Never reuse a non-empty Supabase project.
- The KB starts empty — do not seed articles.
- `OPENAI_API_KEY` required for live triage.
