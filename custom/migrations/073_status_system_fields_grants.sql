-- Migration 073: grant member/member_admin/system_admin write on the status
-- system column for the demo + answer-once workflow types.
--
-- Decision spine-framework:0032 made status/is_active protected system
-- columns: non-system principals may not set them on create or update unless
-- the type's design_schema grants it via system_fields.<col>.<role>:
-- ["write"]. Both apps stamp status under the caller's principal —
-- custom_demo-triage ('ai_responding' ticket, 'active' thread, finalize),
-- custom_answeronce-journey (ticket/thread/article/directive lifecycle), and
-- the member UI itself (TicketPage/KBArticlePage/DirectivesPage and
-- useSupportThreads write status through admin-data directly). Demo visitors
-- and portal members are member, so these paths began returning 403
-- 'Insufficient permissions to set system column status'.
--
-- Member write on status is the intended model for these types: the member
-- portal IS the state-machine surface — support roles move tickets, articles,
-- and directives through statuses from the UI.
--
-- The seeds (custom/apps/demo/seed/types.json,
-- custom/apps/answer-once/seed/types.json) declare the grant for fresh
-- installs; this migration restamps installed type rows and the design_schema
-- copies carried by already-created records — the update-path check reads
-- the record's stamped schema, not the live type's. Merge is additive and
-- idempotent; no-ops where the slugs are absent.

UPDATE public.types
SET design_schema = jsonb_set(design_schema, '{system_fields}',
        COALESCE(design_schema->'system_fields', '{}'::jsonb) || '{
          "status": {"member": ["write"], "member_admin": ["write"], "system_admin": ["write"]}
        }'::jsonb, true)
WHERE kind = 'item' AND slug IN (
  'demo_support_ticket', 'ao_support_ticket',
  'ao_kb_article', 'ao_kb_shared', 'ao_triage_directive'
);

UPDATE public.types
SET design_schema = jsonb_set(design_schema, '{system_fields}',
        COALESCE(design_schema->'system_fields', '{}'::jsonb) || '{
          "status": {"member": ["write"], "member_admin": ["write"], "system_admin": ["write"]}
        }'::jsonb, true)
WHERE kind = 'thread' AND slug IN ('demo_support_thread', 'ao_ticket_thread');

UPDATE public.items i
SET design_schema = jsonb_set(i.design_schema, '{system_fields}',
        COALESCE(i.design_schema->'system_fields', '{}'::jsonb) || '{
          "status": {"member": ["write"], "member_admin": ["write"], "system_admin": ["write"]}
        }'::jsonb, true)
WHERE i.type_id IN (
        SELECT id FROM public.types
        WHERE kind = 'item' AND slug IN (
          'demo_support_ticket', 'ao_support_ticket',
          'ao_kb_article', 'ao_kb_shared', 'ao_triage_directive'
        )
      )
  AND jsonb_typeof(i.design_schema) = 'object';

UPDATE public.threads t
SET design_schema = jsonb_set(t.design_schema, '{system_fields}',
        COALESCE(t.design_schema->'system_fields', '{}'::jsonb) || '{
          "status": {"member": ["write"], "member_admin": ["write"], "system_admin": ["write"]}
        }'::jsonb, true)
WHERE t.type_id IN (
        SELECT id FROM public.types
        WHERE kind = 'thread' AND slug IN ('demo_support_thread', 'ao_ticket_thread')
      )
  AND jsonb_typeof(t.design_schema) = 'object';
