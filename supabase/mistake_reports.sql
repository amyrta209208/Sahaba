create table public.mistake_reports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  message text not null check (char_length(btrim(message)) between 3 and 2000),
  page text check (char_length(page) <= 300),
  lang text check (lang in ('ar', 'en'))
);
comment on table public.mistake_reports is 'Mistakes that visitors report at the bottom of the website';
create index mistake_reports_created_at on public.mistake_reports (created_at);

alter table public.mistake_reports enable row level security;
revoke all on public.mistake_reports from anon, authenticated;
grant insert (message, page, lang) on public.mistake_reports to anon;
create policy "Visitors can add a report" on public.mistake_reports
  for insert to anon with check (true);

-- Stops a script from filling the free database: at most 100 reports an hour from everyone together.
create schema if not exists private;
create function private.limit_mistake_reports() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.mistake_reports where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'Too many reports right now, try again later';
  end if;
  return new;
end $$;
revoke all on function private.limit_mistake_reports() from public;
create trigger limit_mistake_reports before insert on public.mistake_reports
  for each row execute function private.limit_mistake_reports();
