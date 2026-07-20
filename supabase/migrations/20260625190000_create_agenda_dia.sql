-- Tabla: Agenda_Dia
-- Cupos disponibles por día calendario. Granularidad por día completo
-- (no por bloque de hora) — decisión consciente de simplicidad para
-- esta etapa, dado que la capacidad por bloque aún no está definida
-- con precisión en Configuracion_Agenda. Migrar a granularidad por
-- bloque de hora más adelante no perdería el historial existente.

create table public.agenda_dia (
  id uuid primary key default gen_random_uuid(),
  fecha date not null unique,
  configuracion_agenda_id uuid not null references public.configuracion_agenda(id),
  cupos_totales integer not null,
  cupos_ocupados integer not null default 0,
  cupos_disponibles integer generated always as (cupos_totales - cupos_ocupados) stored,
  abierto boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint cupos_ocupados_no_negativo check (cupos_ocupados >= 0),
  constraint cupos_ocupados_no_excede_total check (cupos_ocupados <= cupos_totales)
);

comment on table public.agenda_dia is
  'Cupos por día calendario. cupos_totales se copia de Configuracion_Agenda al generarse el día, y queda fijo aunque la configuración cambie después (el día ya generado refleja las reglas vigentes en su momento).';

comment on column public.agenda_dia.cupos_disponibles is
  'Columna calculada por Postgres (cupos_totales - cupos_ocupados). No se actualiza manualmente, nunca puede desincronizarse.';

comment on column public.agenda_dia.abierto is
  'false si el taller no opera ese día (feriado/excepción). Se gestiona junto con Excepciones_Agenda, la siguiente tabla.';

-- Nota: RLS sigue bloqueada por defecto.
