-- Ejecuta este script en Supabase: SQL Editor → New query → Run
-- Dashboard: https://supabase.com/dashboard/project/wnozkdrikzbgoqpyhwis/sql/new

create extension if not exists "pgcrypto";

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null,
  customer_name text not null default '',
  country text not null default '',
  product text not null default '',
  details text not null default '',
  box_data text not null default '',
  design_2d_url text,
  design_3d_url text,
  design_box_url text,
  design_2d_validated boolean default false,
  design_3d_validated boolean default false,
  design_box_validated boolean default false,
  folder_url text, -- SUGGESTED EDIT
  revenue numeric(12, 2) not null default 0,
  status text not null default 'pendiente',
  deadline date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_status_check check (
    status in (
      'pendiente',
      'diseñado feedback ok',
      'impreso',
      'pintado',
      'empaquetado',
      'enviado'
    )
  )
);

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

create index if not exists orders_deadline_idx
  on public.orders (deadline);

-- Si ya creaste la tabla antes, ejecuta solo esto:
-- alter table public.orders add column if not exists deadline date;
-- create index if not exists orders_deadline_idx on public.orders (deadline);

alter table public.orders enable row level security;

drop policy if exists "Allow anon read orders" on public.orders;
drop policy if exists "Allow anon insert orders" on public.orders;
drop policy if exists "Allow anon update orders" on public.orders;
drop policy if exists "Allow anon delete orders" on public.orders;

create policy "Allow anon read orders"
  on public.orders for select
  to anon, authenticated
  using (true);

create policy "Allow anon insert orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

create policy "Allow anon update orders"
  on public.orders for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Allow anon delete orders"
  on public.orders for delete
  to anon, authenticated
  using (true);

insert into storage.buckets (id, name, public)
values ('designs', 'designs', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Allow public read designs" on storage.objects;
drop policy if exists "Allow anon upload designs" on storage.objects;
drop policy if exists "Allow anon update designs" on storage.objects;
drop policy if exists "Allow anon delete designs" on storage.objects;

create policy "Allow public read designs"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'designs');

create policy "Allow anon upload designs"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'designs');

create policy "Allow anon update designs"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'designs');

create policy "Allow anon delete designs"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'designs');

-- SUGGESTED EDIT
UPDATE orders
SET folder_url = 'https://drive.google.com/drive/folders/xxx'
WHERE id = 'pedido-id';

