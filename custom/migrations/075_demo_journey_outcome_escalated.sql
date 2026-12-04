-- 075_demo_journey_outcome_escalated.sql
-- demo_support_ticket.journey_outcome gains 'escalated' as a valid option.
--
-- custom_demo-triage?action=finalize writes journey_outcome='escalated'
-- when a retrieval child escalates; the option list never gained the value.
-- Silent until the record-layer field validation (0032 family) began
-- enforcing select options on update — then the write 403'd with
-- "Invalid option selected".
--
-- Updates the live type row (design_schema + generated validation_schema)
-- and stamped copies on existing records — the update path validates
-- against the record's own stamped validation_schema. Idempotent:
-- replaces the option list with the canonical set.

UPDATE public.types t
SET design_schema = jsonb_set(
      t.design_schema, '{fields,journey_outcome,options}',
      '["in_progress","ai_resolved","escalated","completed","retrieval_failed"]'::jsonb),
    validation_schema = jsonb_set(
      COALESCE(t.validation_schema, '{}'::jsonb), '{fields,journey_outcome,options}',
      '["in_progress","ai_resolved","escalated","completed","retrieval_failed"]'::jsonb)
WHERE t.slug = 'demo_support_ticket' AND t.kind = 'item'
  AND t.design_schema -> 'fields' -> 'journey_outcome' IS NOT NULL;

UPDATE public.items i
SET design_schema = jsonb_set(
      i.design_schema, '{fields,journey_outcome,options}',
      '["in_progress","ai_resolved","escalated","completed","retrieval_failed"]'::jsonb),
    validation_schema = jsonb_set(
      COALESCE(i.validation_schema, '{}'::jsonb), '{fields,journey_outcome,options}',
      '["in_progress","ai_resolved","escalated","completed","retrieval_failed"]'::jsonb)
FROM public.types t
WHERE i.type_id = t.id AND t.slug = 'demo_support_ticket' AND t.kind = 'item'
  AND i.design_schema -> 'fields' -> 'journey_outcome' IS NOT NULL;
