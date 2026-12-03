-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  bride_name text not null,
  groom_name text not null,
  couple_names text not null,
  slug text not null unique,
  event_date date,
  event_time text,
  venue text,
  city text,
  family_message text,
  story text,
  cover_image text,
  music_url text,
  maps_url text,
  functions jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists invitations_owner_id_idx on public.invitations(owner_id);
create index if not exists invitations_slug_idx on public.invitations(slug);
alter table public.invitations enable row level security;
drop policy if exists "Admins can read their invitations" on public.invitations;
create policy "Admins can read their invitations" on public.invitations for select to authenticated using (auth.uid() = owner_id);
drop policy if exists "Admins can create invitations" on public.invitations;
create policy "Admins can create invitations" on public.invitations for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Admins can update their invitations" on public.invitations;
create policy "Admins can update their invitations" on public.invitations for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Admins can delete their invitations" on public.invitations;
create policy "Admins can delete their invitations" on public.invitations for delete to authenticated using (auth.uid() = owner_id);
drop policy if exists "Public can view published invitations" on public.invitations;
create policy "Public can view published invitations" on public.invitations for select to anon, authenticated using (status = 'published');
