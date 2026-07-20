-- Tabla: Clientes
-- Clientes existentes de Quantum Motors, migrados desde Sofía.
-- El teléfono es único: junto con el VIN del vehículo, es la base de
-- verificación de identidad al recibir una solicitud de mantenimiento.

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  apellido text not null,
  telefono text not null unique,
  documento_identidad text unique,
  email text,
  direccion text,
  sofia_id text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.clientes is
  'Clientes existentes de Quantum Motors, migrados desde Sofía. El teléfono es único y se usa junto con el VIN del vehículo para verificar la identidad del cliente al recibir una solicitud de mantenimiento.';

comment on column public.clientes.sofia_id is
  'Referencia al ID del cliente en el sistema legacy (Sofía), solo para trazabilidad/auditoría de la migración. No se usa en lógica de negocio.';

-- Nota: RLS ya está activo por defecto en este proyecto Supabase (automático),
-- así que esta tabla queda bloqueada para cualquier acceso hasta que
-- definamos explícitamente las políticas (lo haremos en un archivo separado
-- una vez tengamos las 11 tablas creadas, para revisar todas las políticas juntas).
