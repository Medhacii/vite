-- PARTOUT — Phase 1: user profiles and public app settings.
-- Apply in the Supabase dashboard (SQL Editor) or with `supabase db push`.

-- ---------------------------------------------------------------------------
-- Profiles: one row per auth user, isolated by row-level security.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  locale text not null default 'en' check (locale in ('en', 'fr', 'ar')),
  timezone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  terms_accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);

-- Users may edit their own profile but never their role.
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- Rows are only created by the trigger below (no insert/delete policy for clients).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, locale, terms_accepted_at)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'locale', ''), 'en'),
    (new.raw_user_meta_data ->> 'terms_accepted_at')::timestamptz
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Helper used by admin policies in later phases.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------------
-- App settings: feature flags, maintenance mode, donation URL.
-- Readable by everyone, writable only by admins.
-- ---------------------------------------------------------------------------
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

create policy "app_settings: public read" on public.app_settings for select using (true);
create policy "app_settings: admin write" on public.app_settings for all using (public.is_admin()) with check (public.is_admin());

insert into public.app_settings (key, value) values
  ('ADS_ENABLED', 'false'),
  ('SUBSCRIPTIONS_ENABLED', 'false'),
  ('PREMIUM_ENABLED', 'false'),
  ('MAINTENANCE_MODE', 'false'),
  ('PAYPAL_DONATION_URL', '""'),
  ('PUBLIC_LAUNCH_DATE', 'null')
on conflict (key) do nothing;
