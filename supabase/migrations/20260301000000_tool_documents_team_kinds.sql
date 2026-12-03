-- CoachHub · Fase 5: plantilla, entrenamientos y partidos reutilizan tool_documents.

alter table public.tool_documents drop constraint if exists tool_documents_kind_check;
alter table public.tool_documents
  add constraint tool_documents_kind_check
  check (kind in ('board', 'session', 'squad', 'training', 'match'));
