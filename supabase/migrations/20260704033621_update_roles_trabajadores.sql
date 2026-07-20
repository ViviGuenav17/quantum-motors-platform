alter table public.trabajadores
  drop constraint if exists trabajadores_rol_check;

alter table public.trabajadores
  add constraint trabajadores_rol_check
  check (rol in ('administrador', 'mecanico'));

comment on column public.trabajadores.rol is
  'administrador: acceso total a la plataforma (jefe de mantenimiento, dueño, developer).
   mecanico: acceso limitado a sus órdenes asignadas y trabajos.
   recepcionista eliminado — no existe este rol en Quantum Motors.';