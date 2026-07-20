create table public.fotos_mantenimiento (
  id uuid primary key default gen_random_uuid(),

  -- A qué orden pertenece esta foto
  mantenimiento_id uuid not null references public.mantenimientos(id) on delete cascade,

  -- URL del archivo en Supabase Storage
  url text not null,

  -- Momento del ciclo en que se tomó la foto
  momento text not null default 'durante'
    check (momento in ('antes', 'durante', 'despues')),

  -- Descripción opcional de lo que muestra la foto
  descripcion text,

  -- Quién subió la foto
  subido_por uuid references public.trabajadores(id) on delete set null,

  created_at timestamptz not null default now()
);

comment on table public.fotos_mantenimiento is
  'Evidencia fotográfica de cada orden de mantenimiento.
   Las fotos viven en Supabase Storage; esta tabla solo guarda la URL
   y metadatos. on delete cascade: si se elimina la orden, sus fotos
   también se eliminan de la tabla.';

comment on column public.fotos_mantenimiento.momento is
  'antes = estado del vehículo al ingresar.
   durante = trabajo en proceso.
   despues = resultado final antes de entregar al cliente.
   Útil para mostrar evidencia del trabajo al cliente.';