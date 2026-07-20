create table public.mantenimientos (
  id uuid primary key default gen_random_uuid(),

  -- Origen: toda orden nace de una solicitud confirmada
  solicitud_id uuid not null references public.solicitudes_mantenimiento(id) on delete restrict,

  -- Vehículo y cliente (redundante con solicitud, pero necesario para
  -- consultas rápidas sin hacer JOIN a solicitudes cada vez)
  vehiculo_id uuid not null references public.vehiculos(id) on delete restrict,
  cliente_id  uuid not null references public.clientes(id) on delete restrict,

  -- Mecánico responsable
  mecanico_id uuid references public.trabajadores(id) on delete set null,

  -- Kilometraje al momento del ingreso (atributo del evento, no del vehículo)
  kilometraje integer,

  -- Diagnóstico inicial y observaciones finales
  diagnostico text,
  observaciones text,

  -- Estado del ciclo de vida de la orden
  estado text not null default 'en_diagnostico'
    check (estado in (
      'en_diagnostico',
      'en_progreso',
      'completado',
      'entregado'
    )),

  -- Fechas del ciclo de vida
  fecha_ingreso timestamptz not null default now(),
  fecha_completado timestamptz,
  fecha_entrega timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.mantenimientos is
  'Orden de trabajo real. Nace cuando el vehículo llega físicamente al taller
   a partir de una solicitud confirmada. Separada de solicitudes_mantenimiento
   porque tienen ciclo de vida y datos completamente distintos —
   no toda solicitud se convierte en mantenimiento.';

comment on column public.mantenimientos.kilometraje is
  'Kilometraje al momento del ingreso. Es un atributo del evento de mantenimiento,
   no del vehículo — el vehículo no tiene un único kilometraje, sino uno por cada
   visita al taller.';

comment on column public.mantenimientos.solicitud_id is
  'on delete restrict: no se puede eliminar una solicitud si ya generó una orden.
   Preserva la trazabilidad completa del origen de cada trabajo.';