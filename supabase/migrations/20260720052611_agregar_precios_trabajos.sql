-- Migración: agregar campos de precio a trabajos_mantenimiento
-- Contexto: el wizard de Órdenes (paso "Acción") ahora captura cantidad,
-- tipo de ítem (Servicio/Autoparte/Parte) y precio unitario, para poder
-- generar el PDF de resumen de mantenimiento (formato IQ-MV-21-001).
--
-- Nota: esta es una versión rápida sin catálogo de precios. Cuando se
-- construya el módulo Repuestos, estos campos se pueden alimentar desde
-- ahí en vez de escribirse a mano, sin cambiar la forma de esta tabla.

alter table public.trabajos_mantenimiento
  add column if not exists cantidad numeric not null default 1,
  add column if not exists tipo_item text
    check (tipo_item is null or tipo_item in ('Servicio', 'Autoparte', 'Parte')),
  add column if not exists precio_unitario numeric(10, 2),
  add column if not exists costo_total numeric(10, 2)
    generated always as (cantidad * coalesce(precio_unitario, 0)) stored,
  add column if not exists cobro_cliente numeric(10, 2);

comment on column public.trabajos_mantenimiento.cantidad is
  'Cantidad de unidades del ítem (piezas o servicios). Default 1.';
comment on column public.trabajos_mantenimiento.tipo_item is
  'Categoría del ítem para el PDF de resumen: Servicio, Autoparte o Parte. Distinto de tipo_intervencion (preventivo/correctivo/reemplazo).';
comment on column public.trabajos_mantenimiento.precio_unitario is
  'Precio unitario en bolivianos. Puede ser negativo para representar descuentos (ej. "Descuento por recepción de piezas antiguas").';
comment on column public.trabajos_mantenimiento.costo_total is
  'Calculado automáticamente = cantidad * precio_unitario. No se inserta directo, Postgres lo genera.';
comment on column public.trabajos_mantenimiento.cobro_cliente is
  'Monto final cobrado al cliente por este ítem. Normalmente igual a costo_total, pero editable para reflejar descuentos o coberturas de garantía (ej. rodamiento cubierto por la empresa, cobro_cliente = 0).';