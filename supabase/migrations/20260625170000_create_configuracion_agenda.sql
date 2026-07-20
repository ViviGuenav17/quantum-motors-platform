-- Tabla: Configuracion_Agenda
-- Reglas de agendamiento del taller. No es una fila única fija: son
-- versiones con vigencia (fecha_inicio_vigencia / fecha_fin_vigencia),
-- porque las reglas del negocio pueden cambiar con el tiempo (ej. más
-- capacidad al contratar personal). Agenda_Dia referencia qué versión
-- de estas reglas estaba activa al generarse cada día del calendario.

create table public.configuracion_agenda (
  id uuid primary key default gen_random_uuid(),
  hora_apertura time not null,
  hora_cierre time not null,
  duracion_slot_minutos integer not null,
  capacidad_por_slot integer,
  atiende_lunes boolean not null default false,
  atiende_martes boolean not null default false,
  atiende_miercoles boolean not null default false,
  atiende_jueves boolean not null default false,
  atiende_viernes boolean not null default false,
  atiende_sabado boolean not null default false,
  atiende_domingo boolean not null default false,
  fecha_inicio_vigencia date not null,
  fecha_fin_vigencia date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint fecha_fin_posterior_a_inicio
    check (fecha_fin_vigencia is null or fecha_fin_vigencia > fecha_inicio_vigencia)
);

comment on table public.configuracion_agenda is
  'Reglas de agendamiento del taller, versionadas en el tiempo. fecha_fin_vigencia = null significa que esta es la configuración vigente actualmente; no existe columna "activa" separada para evitar datos redundantes.';

comment on column public.configuracion_agenda.capacidad_por_slot is
  'Vehículos simultáneos por bloque de horario. Nullable: aún no definido con precisión por Quantum Motors, se deja flexible hasta que se confirme el número real.';

-- Nota: RLS sigue bloqueada por defecto, igual que las tablas anteriores.
