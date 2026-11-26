-- Additive upgrade: existing paragraphs retain their original German language.
-- Roll back the app without removing this column or any saved writing.
begin;
alter table public.fluen_paragraphs add column if not exists language text not null default 'german'
  check (language in ('german', 'chinese'));
create index if not exists fluen_paragraphs_owner_language_created
  on public.fluen_paragraphs (user_id, language, created_at desc, id);
notify pgrst, 'reload schema';
commit;
