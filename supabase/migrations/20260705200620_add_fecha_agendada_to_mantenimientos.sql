alter table public.mantenimientos
  add column fecha_agendada date;

comment on column public.mantenimientos.fecha_agendada is
  'Fecha en que está agendado el mantenimiento. Se inicializa con
   solicitudes_mantenimiento.fecha_deseada al confirmar la solicitud,
   pero puede cambiar independientemente si el cliente reprograma.
   Distinta de fecha_ingreso (cuándo llegó realmente el vehículo).';