create table public.tokens_agendamiento (
  id uuid primary key default gen_random_uuid(),

  -- El token que va en la URL: /agendar?token=xyz
  -- gen_random_uuid() es suficiente para este volumen —
  -- no necesitamos JWT ni firmas criptográficas complejas
  token text not null unique default gen_random_uuid()::text,

  -- A qué cliente y vehículo apunta este token
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  vehiculo_id uuid not null references public.vehiculos(id) on delete cascade,

  -- Seguridad básica: el token expira y es de un solo uso
  expira_at timestamptz not null default (now() + interval '72 hours'),
  usado boolean not null default false,

  -- Quién generó el token (trazabilidad)
  generado_por uuid references public.trabajadores(id) on delete set null,

  created_at timestamptz not null default now()
);

comment on table public.tokens_agendamiento is
  'Tokens de un solo uso para que clientes existentes agenden mantenimiento
   vía /agendar?token=xyz sin necesidad de login. Generados por la recepcionista,
   enviados por WhatsApp. Expiran en 72 horas.';

comment on column public.tokens_agendamiento.token is
  'UUID aleatorio como string. Simple y suficiente para el volumen de Quantum Motors.
   No usar JWT — añade complejidad innecesaria sin beneficio real a esta escala.';

comment on column public.tokens_agendamiento.expira_at is
  '72 horas desde la creación. Si el cliente no agenda en ese plazo,
   la recepcionista genera un token nuevo.';