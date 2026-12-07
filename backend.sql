-- Run once in a NEW Supabase project. Inspect before using with an existing DB.
-- For public production: add CAPTCHA/rate limits via a server/edge function before enabling submissions.
create table if not exists public.comments (
 id bigint generated always as identity primary key,
 display_name text not null check (char_length(btrim(display_name)) between 1 and 60),
 message text not null check (char_length(btrim(message)) between 1 and 1000),
 approved boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.subscribers (
 id bigint generated always as identity primary key,
 email text not null unique check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 consent_at timestamptz not null default now(),
 status text not null default 'pending' check (status in ('pending','confirmed','unsubscribed'))
);
alter table public.comments enable row level security;
alter table public.subscribers enable row level security;
revoke all on public.comments,public.subscribers from anon,authenticated;
grant select(display_name,message,approved,created_at) on public.comments to anon,authenticated;
create policy "public reads approved only" on public.comments for select to anon,authenticated using (approved);
create or replace function public.submit_comment(p_name text,p_message text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_name is null or p_message is null or char_length(btrim(p_name)) not between 1 and 60 or char_length(btrim(p_message)) not between 1 and 1000 then raise exception 'Invalid comment'; end if;
 insert into public.comments(display_name,message) values(btrim(p_name),btrim(p_message));
end; $$;
create or replace function public.subscribe_email(p_email text) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_email is null or char_length(p_email)>254 or lower(btrim(p_email)) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid email'; end if;
 insert into public.subscribers(email) values(lower(btrim(p_email))) on conflict(email) do nothing;
end; $$;
revoke all on function public.submit_comment(text),public.subscribe_email(text) from public;
grant execute on function public.submit_comment(text),public.subscribe_email(text) to anon,authenticated;
-- Approve individual rows via the authenticated Supabase dashboard, not from the website.
-- Subscribers are pending until a genuine double-opt-in email flow is implemented.
