-- Número de orden automático
alter table public.mantenimientos
  add column numero_orden text unique;

-- Campos de recepción del vehículo
alter table public.mantenimientos
  add column responsable_recepcion text,
  add column motivo_ingreso text,
  -- Funcionamiento básico
  add column func_luces boolean default false,
  add column func_encendido boolean default false,
  add column func_bocina boolean default false,
  add column func_alarma boolean default false,
  add column func_guiñadores boolean default false,
  -- Accesorios entregados
  add column llaves text default 'ninguna'
    check (llaves in ('ninguna', '1 llave', '2 llaves')),
  add column controles text default 'ninguno'
    check (controles in ('ninguno', '1 control', '2 controles')),
  add column accesorio_alfombra boolean default false,
  add column accesorio_retrovisores boolean default false,
  add column accesorio_herramientas boolean default false,
  add column accesorio_cargador boolean default false,
  -- Observaciones
  add column obs_accesorios_1 text,
  add column obs_accesorios_2 text,
  add column obs_generales_1 text,
  add column obs_generales_2 text,
  -- Firma (pendiente hasta confirmar implementación)
  add column firma_cliente_url text;

-- Agregar tipo de foto (exterior/interior) a fotos_mantenimiento
alter table public.fotos_mantenimiento
  add column tipo text default 'exterior'
    check (tipo in ('exterior', 'interior'));

-- Función para generar número de orden automático
create or replace function public.generar_numero_orden()
returns text
language plpgsql
security definer
as $$
declare
  v_ultimo integer;
  v_numero text;
begin
  select coalesce(
    max(cast(substring(numero_orden from 4) as integer)), 0
  )
  into v_ultimo
  from public.mantenimientos
  where numero_orden is not null;

  v_numero := 'ORD-' || lpad((v_ultimo + 1)::text, 4, '0');
  return v_numero;
end;
$$;

comment on function public.generar_numero_orden is
  'Genera el siguiente número de orden correlativo. Formato: ORD-0001.
   Lee el máximo número existente y suma 1.';

-- Actualizar confirmar_solicitud() para asignar número de orden
create or replace function public.confirmar_solicitud(solicitud_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  v_solicitud record;
  v_mantenimiento_id uuid;
begin
  select * into v_solicitud
  from public.solicitudes_mantenimiento
  where id = solicitud_id
    and estado = 'pendiente';

  if not found then
    raise exception 'Solicitud no encontrada o ya fue procesada';
  end if;

  update public.solicitudes_mantenimiento
  set estado = 'confirmada', updated_at = now()
  where id = solicitud_id;

  insert into public.mantenimientos (
    solicitud_id,
    vehiculo_id,
    cliente_id,
    estado,
    fecha_ingreso,
    fecha_agendada,
    numero_orden
  )
  values (
    v_solicitud.id,
    v_solicitud.vehiculo_id,
    v_solicitud.cliente_id,
    'en_diagnostico',
    now(),
    v_solicitud.fecha_deseada,
    public.generar_numero_orden()
  )
  returning id into v_mantenimiento_id;

  return v_mantenimiento_id;
end;
$$;

-- Asignar número de orden al mantenimiento de prueba existente
update public.mantenimientos
set numero_orden = public.generar_numero_orden()
where numero_orden is null;
