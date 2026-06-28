-- Añade campos de validación para cada diseño
alter table public.orders add column if not exists design_2d_validated boolean default false;
alter table public.orders add column if not exists design_3d_validated boolean default false;
alter table public.orders add column if not exists design_box_validated boolean default false;
