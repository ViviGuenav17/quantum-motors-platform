create or replace function public.confirmar_solicitud(solicitud_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  v_solicitud record;
  v_mantenimiento_id uuid;
begin
  -- 1. Verificar que la solicitud existe y está pendiente
  select * into v_solicitud
  from public.solicitudes_mantenimiento
  where id = solicitud_id
    and estado = 'pendiente';

  if not found then
    raise exception 'Solicitud no encontrada o ya fue procesada';
  end if;

  -- 2. Cambiar estado de la solicitud a confirmada
  update public.solicitudes_mantenimiento
  set 
    estado = 'confirmada',
    updated_at = now()
  where id = solicitud_id;

  -- 3. Crear la orden de mantenimiento asociada
  insert into public.mantenimientos (
    solicitud_id,
    vehiculo_id,
    cliente_id,
    estado,
    fecha_ingreso
  )
  values (
    v_solicitud.id,
    v_solicitud.vehiculo_id,
    v_solicitud.cliente_id,
    'en_diagnostico',
    now()
  )
  returning id into v_mantenimiento_id;

  -- Devuelve el id de la orden creada
  return v_mantenimiento_id;
end;
$$;

comment on function public.confirmar_solicitud is
  'Transacción atómica: confirma una solicitud de mantenimiento y crea
   automáticamente la orden de trabajo asociada. Si cualquier paso falla,
   se revierte todo — nunca queda una solicitud confirmada sin orden.';