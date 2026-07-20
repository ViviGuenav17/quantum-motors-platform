-- Tabla: Repuestos
-- Catálogo/inventario de repuestos. Entidad compartida que también
-- usará el futuro módulo de Inventario (compras, ajustes, devoluciones).

create table public.repuestos (
  id uuid primary key default gen_random_uuid(),
  codigo text unique,
  nombre text not null,
  descripcion text,
  stock_actual integer not null default 0,
  stock_minimo integer,
  precio_unitario numeric(10,2),
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint stock_no_negativo check (stock_actual >= 0)
);

comment on table public.repuestos is
  'Catálogo de repuestos con inventario. stock_minimo se usa en consultas de la app para mostrar alertas de stock bajo (no requiere lógica adicional en la base de datos).';

comment on column public.repuestos.stock_actual is
  'Cantidad disponible. Se descuenta automáticamente vía trigger cuando se registra un uso en Mantenimiento_Repuestos (el trigger se crea junto con esa tabla, más adelante). El constraint stock_no_negativo hace que la base de datos rechace cualquier intento de dejar el stock por debajo de cero — si alguien intenta usar más repuestos de los que hay, la operación completa falla, no solo queda en negativo silenciosamente.';

-- Nota: RLS sigue bloqueada por defecto.
