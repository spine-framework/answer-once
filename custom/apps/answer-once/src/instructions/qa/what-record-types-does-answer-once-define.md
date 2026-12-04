---
title: "What record types does Answer Once define"
audience: developers, agents
kind: qa
verified_against: 16caea8e
verified_on: 2026-12-03
suggested_kb_tag: faq
source_files:
  - custom/apps/answer-once/seed/types.json
---

## Q

What record types does Answer Once define?

## A

Eight `ao_*` types, all `item`/`thread`/`message` kinds:
`ao_support_ticket`, `ao_ticket_thread`, `ao_ticket_message`,
`ao_kb_article` (account scope), plus `ao_kb_shared`,
`ao_change_marker`, `ao_triage_directive`, and `ao_directive_subscription`
(platform scope). Link types: `ao_source_ticket` records provenance from an
article back to its source ticket; `ao_article_directive` links an article to
the triage directive it answers. Types
are seeded globally (`conflict: kind,slug`) — they're shared infrastructure,
not per-app copies.
