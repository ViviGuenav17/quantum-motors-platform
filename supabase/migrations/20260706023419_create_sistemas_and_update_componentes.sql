-- Tabla de sistemas (nivel 1 del wizard)
create table public.sistemas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  orden integer not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.sistemas is
  'Sistemas del vehículo eléctrico (nivel 1 del wizard de trabajos).
   Cada sistema agrupa componentes relacionados.
   Separado de componentes para permitir gestión independiente.';

-- Agregar FK de componentes a sistemas
alter table public.componentes
  add column sistema_id uuid references public.sistemas(id) on delete set null;

-- Corregir el constraint de unicidad — antes era solo por nombre,
-- ahora es por (nombre + sistema_id) porque el mismo componente
-- puede existir en dos sistemas distintos (ej: "Capuchón de muñón"
-- existe tanto en Suspensión como en Dirección)
alter table public.componentes
  drop constraint if exists componentes_nombre_key;

alter table public.componentes
  add constraint componentes_nombre_sistema_unique unique (nombre, sistema_id);

comment on column public.componentes.sistema_id is
  'Sistema al que pertenece este componente. Nullable temporalmente
   durante la migración — todos los componentes deben tener
   sistema_id asignado en producción.';

-- RLS para sistemas (mismo patrón que componentes)
alter table public.sistemas enable row level security;

create policy "administrador_full_sistemas"
on public.sistemas for all to authenticated
using (public.get_rol_actual() = 'administrador')
with check (public.get_rol_actual() = 'administrador');

create policy "mecanico_read_sistemas"
on public.sistemas for select to authenticated
using (public.get_rol_actual() = 'mecanico');

-- Insertar los 9 sistemas en orden
insert into public.sistemas (nombre, orden) values
  ('Frenos',      1),
  ('Suspensión',  2),
  ('Dirección',   3),
  ('Corona',      4),
  ('Eléctrico',   5),
  ('Batería',     6),
  ('Carrocería',  7),
  ('Puertas',     8),
  ('Neumáticos',  9);

-- Limpiar componentes anteriores y repoblar con catálogo completo
delete from public.componentes;

-- Insertar componentes por sistema
insert into public.componentes (nombre, sistema_id)
select nombre, (select id from public.sistemas where nombre = sistema)
from (values
  -- FRENOS
  ('Limpieza de frenos',    'Frenos'),
  ('Freno de mano',         'Frenos'),
  ('Pastillas delanteras',  'Frenos'),
  ('Pastillas traseras',    'Frenos'),
  ('Disco delantero',       'Frenos'),
  ('Disco trasero',         'Frenos'),
  ('Líquido de frenos',     'Frenos'),
  ('Bomba de freno',        'Frenos'),
  ('Sistema ABS',           'Frenos'),
  ('Freno regenerativo',    'Frenos'),
  ('Bulbo de freno',        'Frenos'),

  -- SUSPENSIÓN
  ('Amortiguador delantero',    'Suspensión'),
  ('Amortiguador trasero',      'Suspensión'),
  ('Buje de amortiguador',      'Suspensión'),
  ('Muñón de suspensión',       'Suspensión'),
  ('Capuchón de muñón',         'Suspensión'),
  ('Brazo de suspensión',       'Suspensión'),
  ('Buje de brazo',             'Suspensión'),
  ('Barra estabilizadora',      'Suspensión'),
  ('Buje de barra transversal', 'Suspensión'),
  ('Tacos',                     'Suspensión'),
  ('Resorte delantero',         'Suspensión'),
  ('Resorte trasero',           'Suspensión'),

  -- DIRECCIÓN
  ('Rodamiento delantero',          'Dirección'),
  ('Rótula',                        'Dirección'),
  ('Muñón de dirección',            'Dirección'),
  ('Cremallera',                    'Dirección'),
  ('Capuchón de muñón',             'Dirección'),
  ('Capuchón de cremallera',        'Dirección'),
  ('Columna de dirección',          'Dirección'),
  ('Alineación',                    'Dirección'),
  ('Sistema de dirección asistida', 'Dirección'),
  ('Sensor de ángulo de dirección', 'Dirección'),

  -- CORONA
  ('Retén de corona',     'Corona'),
  ('Retén de motor',      'Corona'),
  ('Rodamiento de motor', 'Corona'),
  ('Rodamiento de palier','Corona'),
  ('Rodamientos de nido', 'Corona'),
  ('Aceite',              'Corona'),
  ('Palier',              'Corona'),

  -- ELÉCTRICO
  ('Motor eléctrico',      'Eléctrico'),
  ('Cargador OBC',         'Eléctrico'),
  ('Puerto de carga',      'Eléctrico'),
  ('Convertidor DC-DC',    'Eléctrico'),
  ('Controlador',          'Eléctrico'),
  ('RND',                  'Eléctrico'),
  ('Farol',                'Eléctrico'),
  ('Guiñador',             'Eléctrico'),
  ('Stop',                 'Eléctrico'),
  ('Cable cargador',       'Eléctrico'),
  ('Sistema A/C',          'Eléctrico'),
  ('Pantalla principal',   'Eléctrico'),
  ('Pantalla secundaria',  'Eléctrico'),
  ('Radio',                'Eléctrico'),
  ('Cámara trasera',       'Eléctrico'),
  ('Cámara delantera',     'Eléctrico'),
  ('Cámara lateral',       'Eléctrico'),
  ('Acelerador',           'Eléctrico'),
  ('Botón encendido',      'Eléctrico'),
  ('Bocina',               'Eléctrico'),
  ('Control',              'Eléctrico'),
  ('Sensor de proximidad', 'Eléctrico'),
  ('Fusibles y relés',     'Eléctrico'),
  ('Cableado HV',          'Eléctrico'),
  ('ECU / VCU',            'Eléctrico'),
  ('Cableado',             'Eléctrico'),

  -- BATERÍA
  ('Batería de 12v',                'Batería'),
  ('Batería principal',             'Batería'),
  ('BMS',                           'Batería'),
  ('Conector HV',                   'Batería'),
  ('Módulos / celdas de batería',   'Batería'),
  ('Sistema de refrigeración',      'Batería'),
  ('Sensor de temperatura',         'Batería'),
  ('Sensor de corriente (shunt)',   'Batería'),
  ('Relé precharge',                'Batería'),
  ('Pack batería plomo ácido',      'Batería'),
  ('Relé principal HV',             'Batería'),

  -- CARROCERÍA
  ('Aplicación de silicona',          'Carrocería'),
  ('Cambio pieza plástica delantera', 'Carrocería'),
  ('Cambio pieza plástica trasera',   'Carrocería'),
  ('Pulido exterior',                 'Carrocería'),
  ('Reparación de golpe',             'Carrocería'),
  ('Pintura parcial',                 'Carrocería'),

  -- PUERTAS
  ('Mantenimiento general',         'Puertas'),
  ('Ajuste de manija',              'Puertas'),
  ('Mecanismo levanta vidrio',      'Puertas'),
  ('Mecanismo de cierre',           'Puertas'),
  ('Vidrio',                        'Puertas'),
  ('Sistema de seguro',             'Puertas'),
  ('Reparación de bisagra',         'Puertas'),
  ('Plástico',                      'Puertas'),
  ('Regulador de vidrio eléctrico', 'Puertas'),

  -- NEUMÁTICOS
  ('Delantero izquierdo', 'Neumáticos'),
  ('Delantero derecho',   'Neumáticos'),
  ('Trasero izquierdo',   'Neumáticos'),
  ('Trasero derecho',     'Neumáticos'),
  ('Sensor de presión',   'Neumáticos')
) as datos(nombre, sistema);