-- Campos específicos para vehículos eléctricos en mantenimientos
alter table public.mantenimientos
  add column rango_servicio text
    check (rango_servicio in ('ninguno', 'preventivo', 'correctivo')),
  add column codigo_bateria text,
  add column fecha_informe_bateria date,
  add column informe_bateria_url text;

comment on column public.mantenimientos.rango_servicio is
  'Tipo de mantenimiento preventivo EV. NULL si es correctivo directo sin rango.';

comment on column public.mantenimientos.codigo_bateria is
  'Código del módulo de batería de alta tensión. Solo aplica si se intervino la batería.';

comment on column public.mantenimientos.informe_bateria_url is
  'URL del PDF de informe técnico de batería en Supabase Storage. Nullable.';

-- Tipo de intervención en trabajos
alter table public.trabajos_mantenimiento
  add column tipo_intervencion text
    check (tipo_intervencion in ('preventivo', 'correctivo', 'reemplazo'));

comment on column public.trabajos_mantenimiento.tipo_intervencion is
  'Tipo de intervención realizada en este trabajo específico.';

-- Agregar componentes faltantes para vehículos eléctricos
insert into public.componentes (nombre) values
  ('Corona'),
  ('Batería'),
  ('Puertas'),
  ('Neumáticos')
on conflict (nombre) do nothing;