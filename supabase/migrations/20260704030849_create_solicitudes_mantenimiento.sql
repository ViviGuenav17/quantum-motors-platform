create table public.solicitudes_mantenimiento (
  id uuid primary key default gen_random_uuid(),

  -- Token que originó esta solicitud (vía /agendar)
  token_id uuid not null references public.tokens_agendamiento(id) on delete restrict,

  -- Quién solicita y qué vehículo
  cliente_id uuid not null references public.clientes(id) on delete restrict,
  vehiculo_id uuid not null references public.vehiculos(id) on delete restrict,

  -- Cuándo y qué quiere el cliente
  fecha_deseada date not null,
  motivo text not null,

  -- Estado del ciclo de vida
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'confirmada', 'cancelada')),

  -- Quién gestionó la solicitud (recepcionista que aprobó o canceló)
  gestionado_por uuid references public.trabajadores(id) on delete set null,
  fecha_gestion timestamptz,

  -- Notas internas opcionales
  notas text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.solicitudes_mantenimiento is
  'Intención de agendamiento antes de que el vehículo llegue al taller.
   Nace cuando el cliente completa /agendar?token=xyz.
   No toda solicitud se convierte en mantenimiento (cancelaciones, no-shows).
   Separada de mantenimientos porque tienen ciclo de vida y datos distintos.';

comment on column public.solicitudes_mantenimiento.token_id is
  'Referencia al token usado para crear esta solicitud.
   on delete restrict: no se puede eliminar un token si ya generó una solicitud
   — preserva la trazabilidad del origen.';

comment on column public.solicitudes_mantenimiento.gestionado_por is
  'Trabajador que confirmó o canceló la solicitud.
   NULL mientras está pendiente de gestión.';