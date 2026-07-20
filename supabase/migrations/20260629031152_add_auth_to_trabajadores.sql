alter table public.trabajadores
  add column rol text not null check (rol in ('mecanico', 'recepcionista', 'administrador'));