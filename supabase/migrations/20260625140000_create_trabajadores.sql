-- Tabla: Trabajadores
-- Personal de Quantum Motors. Son la única audiencia con acceso a la
-- plataforma (clientes nunca inician sesión, ver decisión de auth).
--
-- id es un UUID propio (no depende de que exista cuenta de acceso),
-- para poder registrar trabajadores históricos o sin cuenta todavía
-- (ej. migración desde Sofía). auth_user_id conecta con auth.users
-- solo cuando ese trabajador efectivamente tiene cuenta de acceso.

create table public.trabajadores (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  documento_identidad text not null unique,
  nombre text not null,
  apellido text not null,
  email text,
  cargo text,
  area text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.trabajadores is
  'Personal de Quantum Motors. Única audiencia con acceso a la plataforma. auth_user_id es nullable: permite registrar trabajadores históricos (migración desde Sofía) o actuales sin cuenta de acceso creada todavía.';

comment on column public.trabajadores.auth_user_id is
  'Referencia a auth.users(id) cuando el trabajador tiene cuenta de acceso. NULL si todavía no se le creó la cuenta, o si es un trabajador histórico solo para trazabilidad de mantenimientos pasados.';

comment on column public.trabajadores.documento_identidad is
  'Carnet de identidad. Columna única, NO es la clave primaria (un CI puede reemitirse/corregirse sin afectar las relaciones de la tabla).';

-- Nota: la política RLS de esta tabla (y de las que dependan de "quién está
-- logueado") usará auth.uid() = trabajadores.auth_user_id, no auth.uid() = id.
-- Se escribe junto con el resto de políticas al final, como ya acordamos.
