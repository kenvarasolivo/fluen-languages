-- Additive migration. Roll back the app feature first; preserve saved writing.
-- A future migration may drop this table after exporting any retained writing.
begin;
create table if not exists public.fluen_paragraphs (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  original text not null check (length(btrim(original)) between 1 and 6000),
  corrected text not null check (length(btrim(corrected)) between 1 and 12000),
  review jsonb not null check (jsonb_typeof(review) = 'object' and jsonb_typeof(review->'lines') = 'array' and review ? 'lines'),
  created_at timestamptz not null default now()
);
create index if not exists fluen_paragraphs_owner_created on public.fluen_paragraphs (user_id, created_at desc, id);
alter table public.fluen_paragraphs enable row level security;
revoke all on public.fluen_paragraphs from anon;
grant select, insert, update, delete on public.fluen_paragraphs to authenticated;
grant all on public.fluen_paragraphs to service_role;
drop policy if exists fluen_paragraphs_owner on public.fluen_paragraphs;
create policy fluen_paragraphs_owner on public.fluen_paragraphs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
notify pgrst, 'reload schema';
commit;
