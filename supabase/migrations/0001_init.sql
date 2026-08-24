-- =========================================================
-- CRM Campos — schema inicial
-- =========================================================

-- ---------------------------------------------------------
-- Extensiones
-- ---------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------
-- Enums
-- ---------------------------------------------------------
create type estado_campo as enum ('disponible', 'reservado', 'vendido');

create type estado_embudo as enum (
  'nuevo',
  'contactado',
  'visita_agendada',
  'oferta',
  'cerrado_ganado',
  'cerrado_perdido'
);

-- ---------------------------------------------------------
-- Función utilitaria: updated_at automático
-- ---------------------------------------------------------
create function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------
-- perfiles — datos del agente/corredora (para ficha PDF y multiusuario futuro)
-- ---------------------------------------------------------
create table perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  telefono text,
  email text,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger perfiles_set_updated_at
  before update on perfiles
  for each row execute function set_updated_at();

-- Crea automáticamente un perfil vacío cuando se registra un usuario nuevo
create function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.perfiles (id, nombre, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre', new.email), new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------
-- campos
-- ---------------------------------------------------------
create table campos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  comuna text,
  ubicacion text,
  superficie_hectareas numeric(10, 2),
  precio_clp numeric(14, 0),
  descripcion text,
  estado estado_campo not null default 'disponible',
  creado_por uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index campos_estado_idx on campos (estado);
create index campos_comuna_idx on campos (comuna);
create index campos_precio_idx on campos (precio_clp);
create index campos_superficie_idx on campos (superficie_hectareas);

create trigger campos_set_updated_at
  before update on campos
  for each row execute function set_updated_at();

-- ---------------------------------------------------------
-- campo_caracteristicas — puntos destacados libres por campo
-- (especies frutales, viñas, riego, construcciones, etc. — sin categoría fija)
-- ---------------------------------------------------------
create table campo_caracteristicas (
  id uuid primary key default gen_random_uuid(),
  campo_id uuid not null references campos (id) on delete cascade,
  titulo text not null,
  descripcion text,
  orden int not null default 0,
  created_at timestamptz not null default now()
);

create index campo_caracteristicas_campo_id_idx
  on campo_caracteristicas (campo_id, orden);

-- ---------------------------------------------------------
-- campo_fotos
-- ---------------------------------------------------------
create table campo_fotos (
  id uuid primary key default gen_random_uuid(),
  campo_id uuid not null references campos (id) on delete cascade,
  url text not null,
  orden int not null default 0,
  created_at timestamptz not null default now()
);

create index campo_fotos_campo_id_idx on campo_fotos (campo_id, orden);

-- ---------------------------------------------------------
-- contactos
-- ---------------------------------------------------------
create table contactos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text,
  email text,
  campo_id uuid references campos (id) on delete set null,
  estado_embudo estado_embudo not null default 'nuevo',
  notas text,
  proximo_seguimiento date,
  creado_por uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contactos_campo_id_idx on contactos (campo_id);
create index contactos_estado_embudo_idx on contactos (estado_embudo);
create index contactos_proximo_seguimiento_idx on contactos (proximo_seguimiento);

create trigger contactos_set_updated_at
  before update on contactos
  for each row execute function set_updated_at();

-- =========================================================
-- Row Level Security
-- Modelo: "workspace compartido" — cualquier usuario autenticado
-- puede ver y administrar todos los campos/contactos. Pensado para
-- una corredora + agentes futuros que comparten la misma cartera.
-- =========================================================

alter table perfiles enable row level security;
alter table campos enable row level security;
alter table campo_caracteristicas enable row level security;
alter table campo_fotos enable row level security;
alter table contactos enable row level security;

-- perfiles: todos los autenticados pueden leer (para mostrar datos
-- de contacto en la ficha), pero cada quien solo edita el suyo.
create policy "perfiles_select_authenticated"
  on perfiles for select
  to authenticated
  using (true);

create policy "perfiles_update_own"
  on perfiles for update
  to authenticated
  using (auth.uid() = id);

-- campos
create policy "campos_select_authenticated"
  on campos for select
  to authenticated
  using (true);

create policy "campos_insert_authenticated"
  on campos for insert
  to authenticated
  with check (true);

create policy "campos_update_authenticated"
  on campos for update
  to authenticated
  using (true);

create policy "campos_delete_authenticated"
  on campos for delete
  to authenticated
  using (true);

-- campo_caracteristicas
create policy "campo_caracteristicas_select_authenticated"
  on campo_caracteristicas for select
  to authenticated
  using (true);

create policy "campo_caracteristicas_insert_authenticated"
  on campo_caracteristicas for insert
  to authenticated
  with check (true);

create policy "campo_caracteristicas_update_authenticated"
  on campo_caracteristicas for update
  to authenticated
  using (true);

create policy "campo_caracteristicas_delete_authenticated"
  on campo_caracteristicas for delete
  to authenticated
  using (true);

-- campo_fotos
create policy "campo_fotos_select_authenticated"
  on campo_fotos for select
  to authenticated
  using (true);

create policy "campo_fotos_insert_authenticated"
  on campo_fotos for insert
  to authenticated
  with check (true);

create policy "campo_fotos_update_authenticated"
  on campo_fotos for update
  to authenticated
  using (true);

create policy "campo_fotos_delete_authenticated"
  on campo_fotos for delete
  to authenticated
  using (true);

-- contactos
create policy "contactos_select_authenticated"
  on contactos for select
  to authenticated
  using (true);

create policy "contactos_insert_authenticated"
  on contactos for insert
  to authenticated
  with check (true);

create policy "contactos_update_authenticated"
  on contactos for update
  to authenticated
  using (true);

create policy "contactos_delete_authenticated"
  on contactos for delete
  to authenticated
  using (true);

-- =========================================================
-- Storage — bucket de fotos de campos
-- =========================================================

insert into storage.buckets (id, name, public)
values ('campos-fotos', 'campos-fotos', true)
on conflict (id) do nothing;

create policy "campos_fotos_public_read"
  on storage.objects for select
  using (bucket_id = 'campos-fotos');

create policy "campos_fotos_authenticated_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'campos-fotos');

create policy "campos_fotos_authenticated_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'campos-fotos');

create policy "campos_fotos_authenticated_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'campos-fotos');

-- bucket separado para logo(s) de la corredora
insert into storage.buckets (id, name, public)
values ('config-assets', 'config-assets', true)
on conflict (id) do nothing;

create policy "config_assets_public_read"
  on storage.objects for select
  using (bucket_id = 'config-assets');

create policy "config_assets_authenticated_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'config-assets');

create policy "config_assets_authenticated_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'config-assets');
