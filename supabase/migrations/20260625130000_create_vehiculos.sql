-- Tabla: Vehiculos
-- Vehículos de clientes existentes de Quantum Motors, migrados desde Sofía.
-- El numero_chasis (NO es un VIN estándar de 17 caracteres, es el código
-- interno de Quantum Motors visto en los formatos de mantenimiento) es,
-- junto con el teléfono del cliente, la base de verificación de identidad.

create table public.vehiculos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id),
  numero_chasis text not null unique,
  placa text unique,
  tipo text not null,
  modelo text not null,
  color text,
  anio integer,
  sofia_id text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.vehiculos is
  'Vehículos de clientes existentes de Quantum Motors, migrados desde Sofía. numero_chasis es un código interno (no VIN estándar), usado junto al teléfono del cliente para verificar identidad al recibir una solicitud de mantenimiento.';

comment on column public.vehiculos.tipo is
  'Categoría del vehículo (ej. Bicicleta, Moto, Auto). Sin CHECK constraint todavía: pendiente confirmar con Quantum Motors el listado completo y oficial de categorías antes de restringir valores.';

comment on column public.vehiculos.placa is
  'Nullable porque bicicletas no tienen placa. Única cuando existe.';

-- Nota: kilometraje NO vive aquí a propósito — es un dato de cada evento
-- de mantenimiento (cambia en cada visita), se guarda en la tabla
-- Mantenimientos. Ver bitácora del proyecto para el razonamiento completo.

-- Nota: RLS sigue bloqueada por defecto (sin políticas aún), igual que Clientes.
