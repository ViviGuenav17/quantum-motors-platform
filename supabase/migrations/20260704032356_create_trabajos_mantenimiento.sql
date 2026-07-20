-- Primero creamos componentes porque trabajos_mantenimiento depende de ella
create table public.componentes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  descripcion text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.componentes is
  'Catálogo de partes del vehículo trabajables en un mantenimiento.
   Tabla administrada para que el personal agregue componentes sin cambios de código.';

insert into public.componentes (nombre) values
  ('Motor'),
  ('Frenos'),
  ('Suspensión'),
  ('Transmisión'),
  ('Sistema eléctrico'),
  ('Dirección'),
  ('Escape'),
  ('Refrigeración'),
  ('Aire acondicionado'),
  ('Carrocería');

-- Ahora sí trabajos_mantenimiento, que referencia componentes
create table public.trabajos_mantenimiento (
  id uuid primary key default gen_random_uuid(),
  mantenimiento_id uuid not null references public.mantenimientos(id) on delete cascade,
  componente_id uuid references public.componentes(id) on delete set null,
  descripcion text not null,
  repuesto_id uuid references public.repuestos(id) on delete set null,
  cantidad_repuesto integer check (cantidad_repuesto > 0),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'completado')),
  mecanico_id uuid references public.trabajadores(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.trabajos_mantenimiento is
  'Líneas individuales de trabajo dentro de una orden de mantenimiento.
   Cada fila es una tarea específica: cambio de aceite, revisión de frenos, etc.';