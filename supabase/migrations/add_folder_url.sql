-- Añade columna folder_url para almacenar el link de la carpeta del Drive
alter table public.orders add column if not exists folder_url text;
