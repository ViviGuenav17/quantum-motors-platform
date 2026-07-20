-- Migración: agregar campos de "Acción realizada" a trabajos_mantenimiento
-- Contexto: el paso 3 (Acción) del wizard de Órdenes ahora captura acción
-- realizada, pieza instalada (opcional) y notas adicionales (opcional),
-- separado del diagnóstico que ya vive en la columna `descripcion`.

alter table public.trabajos_mantenimiento
  add column if not exists accion_realizada text,
  add column if not exists pieza_instalada text,
  add column if not exists notas_adicionales text;

comment on column public.trabajos_mantenimiento.accion_realizada is
  'Acción concreta realizada sobre el componente (ej. "Reemplazo de rodamiento"). Elegida de una lista dependiente del componente en el wizard.';
comment on column public.trabajos_mantenimiento.pieza_instalada is
  'Nombre/referencia de la pieza instalada, si aplica. Texto libre, opcional.';
comment on column public.trabajos_mantenimiento.notas_adicionales is
  'Notas libres del mecánico: condición especial, próxima revisión, referencia adicional. Opcional.';