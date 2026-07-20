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

  -- 3. Crear la orden de mantenimiento con fecha_agendada
  insert into public.mantenimientos (
    solicitud_id,
    vehiculo_id,
    cliente_id,
    estado,
    fecha_ingreso,
    fecha_agendada
  )
  values (
    v_solicitud.id,
    v_solicitud.vehiculo_id,
    v_solicitud.cliente_id,
    'en_diagnostico',
    now(),
    v_solicitud.fecha_deseada  -- ← copia la fecha que eligió el cliente
  )
  returning id into v_mantenimiento_id;

  return v_mantenimiento_id;
end;
$$;

-- Actualizar también el mantenimiento que ya existe (la prueba que hicimos)
-- para que tenga fecha_agendada y aparezca en el calendario
update public.mantenimientos m
set fecha_agendada = s.fecha_deseada
from public.solicitudes_mantenimiento s
where m.solicitud_id = s.id
  and m.fecha_agendada is null;
  