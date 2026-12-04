-- 076_answeronce_sales_handoff_trigger_type.sql
-- Repairs ao_sales_handoff rows created by 066_answeronce_make_integration.sql,
-- which inserted the pipeline without trigger_type (column defaults NULL).
-- Seed upserts never overwrite existing rows, so the NULL persisted — and
-- crashed the admin Pipelines page (trigger_type.replace on null). Every
-- downstream install that applied 066 carries the defect, so this is a
-- data correction, not a seed fix.
UPDATE public.pipelines
SET trigger_type = 'manual'
WHERE slug = 'ao_sales_handoff'
  AND app_id = (SELECT id FROM public.apps WHERE slug = 'answer-once')
  AND trigger_type IS NULL;
