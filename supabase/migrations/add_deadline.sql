-- Migración: añadir fecha límite a pedidos existentes
alter table public.orders add column if not exists deadline date;

create index if not exists orders_deadline_idx on public.orders (deadline);
