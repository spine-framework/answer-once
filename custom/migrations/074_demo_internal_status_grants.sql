-- 074_demo_internal_status_grants.sql
-- Extends 073's member status-write model to the demo app's internal
-- bookkeeping types, and grants write on demo_support_reply's
-- agent-attribution fields so the case-analysis summary upsert passes the
-- record layer under member ctx.
--
-- Context: the demo functions stamp function-internal bookkeeping (case
-- analysis records, taxonomy tags, feedback records, KB drafts, analysis
-- summary messages) through admin-data under the caller's member principal.
-- The types' record_permissions always granted member create/read/update —
-- the 0032 system-column guard + field-permission enforcement then denied
-- the two things a record grant never covers: `status` and read-locked
-- `data` fields. These grants restore exactly what the schema intends.
--
-- Member can still write these columns directly via /api/admin-data — the
-- documented trade-off of the grant model (customer:0001). Demo-scoped
-- types only; the blast radius is the demo surface.
--
-- Idempotent: jsonb merge — re-running produces the same schema.

-- 1. status write on internal item types
UPDATE public.types t
SET design_schema = jsonb_set(
  COALESCE(t.design_schema, '{}'::jsonb),
  '{system_fields}',
  COALESCE(t.design_schema -> 'system_fields', '{}'::jsonb)
    || '{"status": {"member": ["write"], "member_admin": ["write"], "system_admin": ["write"]}}'::jsonb,
  true
)
WHERE t.slug IN ('demo_case_analysis', 'demo_tag', 'demo_feedback_record', 'demo_kb_article')
  AND t.kind = 'item';

-- Restamp existing records — the update path reads the record's stamped
-- schema, not the live type row.
UPDATE public.items i
SET design_schema = jsonb_set(
  COALESCE(i.design_schema, '{}'::jsonb),
  '{system_fields}',
  COALESCE(i.design_schema -> 'system_fields', '{}'::jsonb)
    || '{"status": {"member": ["write"], "member_admin": ["write"], "system_admin": ["write"]}}'::jsonb,
  true
)
FROM public.types t
WHERE i.type_id = t.id
  AND t.slug IN ('demo_case_analysis', 'demo_tag', 'demo_feedback_record', 'demo_kb_article')
  AND t.kind = 'item'
  AND i.design_schema IS NOT NULL;

-- 2. demo_support_reply — write on the fields the case-analysis summary
--    upsert touches (member already writes every undeclared field and any
--    field on create; these read-only overrides only ever bound updates).
UPDATE public.types t
SET design_schema = jsonb_set(
  COALESCE(t.design_schema, '{}'::jsonb),
  '{fields}',
  (t.design_schema -> 'fields') || (
    SELECT jsonb_object_agg(v.fname,
      jsonb_set(t.design_schema -> 'fields' -> v.fname, '{permissions}',
        COALESCE(t.design_schema -> 'fields' -> v.fname -> 'permissions', '{}'::jsonb)
        || '{"member": ["read", "write"], "member_admin": ["read", "write"], "system_admin": ["read", "write"]}'::jsonb))
    FROM (VALUES
      ('message_type'), ('case_analysis_id'), ('agent_id'),
      ('analysis_summary'), ('confidence_score')
    ) AS v(fname)
    WHERE t.design_schema -> 'fields' -> v.fname IS NOT NULL
  ),
  true
)
WHERE t.slug = 'demo_support_reply' AND t.kind = 'message';

-- Restamp existing messages.
UPDATE public.messages m
SET design_schema = jsonb_set(
  COALESCE(m.design_schema, '{}'::jsonb),
  '{fields}',
  (m.design_schema -> 'fields') || (
    SELECT jsonb_object_agg(v.fname,
      jsonb_set(m.design_schema -> 'fields' -> v.fname, '{permissions}',
        COALESCE(m.design_schema -> 'fields' -> v.fname -> 'permissions', '{}'::jsonb)
        || '{"member": ["read", "write"], "member_admin": ["read", "write"], "system_admin": ["read", "write"]}'::jsonb))
    FROM (VALUES
      ('message_type'), ('case_analysis_id'), ('agent_id'),
      ('analysis_summary'), ('confidence_score')
    ) AS v(fname)
    WHERE m.design_schema -> 'fields' -> v.fname IS NOT NULL
  ),
  true
)
FROM public.types t
WHERE m.type_id = t.id
  AND t.slug = 'demo_support_reply' AND t.kind = 'message'
  AND m.design_schema IS NOT NULL;
