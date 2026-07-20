-- Tabla: Excepciones_Agenda
-- Registro de auditoría: por qué un día específico se salió de la regla
-- general de Configuracion_Agenda (feriado, cierre, capacidad distinta).
-- NO es la fuente de verdad para saber si se puede agendar — eso lo
-- decide Agenda_Dia.abierto directamente. Esta tabla explica el porqué,
-- para consulta humana posterior.

create table public.excepciones_agenda (
  id uuid primary key default gen_random_uuid(),
  agenda_dia_id uuid not null references public.agenda_dia(id),
  tipo text not null,
  motivo text not null,
  trabajador_id uuid references public.trabajadores(id),
  created_at timestamptz not null default now()
);

comment on table public.excepciones_agenda is
  'Auditoría de por qué un día de Agenda_Dia se salió de la regla general. No se consulta para decidir si se puede agendar (eso lo decide Agenda_Dia.abierto); es registro histórico para consulta humana.';

comment on column public.excepciones_agenda.tipo is
  'Ej. cierre_total, capacidad_reducida, capacidad_extendida. Sin CHECK constraint todavía, mismo criterio que el campo tipo de Vehiculos: se confirma con valores reales de uso antes de restringir.';

comment on column public.excepciones_agenda.trabajador_id is
  'Quién registró la excepción. Nullable por si se genera de forma automática en algún caso futuro (ej. feriados nacionales cargados por script, sin un empleado detrás).';

-- Nota: RLS sigue bloqueada por defecto.
