---
title: "Can customers write knowledge base articles directly"
audience: developers, agents
kind: qa
verified_against: 16caea8e
verified_on: 2026-12-03
suggested_kb_tag: faq
source_files:
  - custom/apps/answer-once/seed/types.json
---

## Q

Can customers write knowledge base articles directly?

## A

Not through the UI — articles are earned from resolved tickets and the UI
only publishes them after staff review (candidate → KB review → publish). At
the data layer, members hold `update` + `status` write on `ao_kb_article` via
`/api/admin-data` (decision `customer:0001-member-status-writes-on-workflow-types`),
so a member CAN technically self-publish — the review flow is a UI contract,
not a permission wall. For a tip or correction, open a ticket; that ticket
becomes the input for a reviewed article update. Unreviewed knowledge would
poison the auto-answering.
