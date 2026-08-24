-- =========================================================
-- Agrega el corredor/agente asignado a cada campo.
-- Referencia a perfiles (no directo a auth.users) para poder
-- hacer embed de nombre vía PostgREST: campos -> perfiles.
-- =========================================================

alter table campos
  add column corredor_id uuid references perfiles (id) on delete set null;

create index campos_corredor_id_idx on campos (corredor_id);

-- Deja como corredor asignado al creador de cada campo existente
update campos
set corredor_id = creado_por
where corredor_id is null;
