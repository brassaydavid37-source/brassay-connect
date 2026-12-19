-- BRASSAY CONNECT marketplace schema
create extension if not exists pgcrypto;

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 120),
  category text not null check (char_length(category) between 2 and 80),
  city text not null check (char_length(city) between 1 and 100),
  country text not null check (char_length(country) between 2 and 100),
  description text not null check (char_length(description) between 10 and 1500),
  listing_type text not null check (listing_type in ('business','service','professional')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists listings_public_search_idx
  on public.listings (status, country, city, category);
create index if not exists listings_owner_idx on public.listings (owner_id);

alter table public.listings enable row level security;

drop policy if exists "Anyone can view approved listings" on public.listings;
create policy "Anyone can view approved listings"
  on public.listings for select to anon, authenticated
  using (status = 'approved' or (select auth.uid()) = owner_id);

drop policy if exists "Signed-in users can submit listings" on public.listings;
create policy "Signed-in users can submit listings"
  on public.listings for insert to authenticated
  with check ((select auth.uid()) = owner_id and status = 'pending');

drop policy if exists "Owners can update their pending listings" on public.listings;
create policy "Owners can update their pending listings"
  on public.listings for update to authenticated
  using ((select auth.uid()) = owner_id and status = 'pending')
  with check ((select auth.uid()) = owner_id and status = 'pending');

drop policy if exists "Owners can delete their pending listings" on public.listings;
create policy "Owners can delete their pending listings"
  on public.listings for delete to authenticated
  using ((select auth.uid()) = owner_id and status = 'pending');

grant select on public.listings to anon, authenticated;
grant insert, update, delete on public.listings to authenticated;
