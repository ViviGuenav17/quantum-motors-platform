import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { RecepcionVehiculo } from './RecepcionVehiculo'

export default async function RegistroDetallePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: orden, error } = await supabase
    .from('mantenimientos')
    .select(`
      id,
      numero_orden,
      estado,
      fecha_ingreso,
      kilometraje,
      responsable_recepcion,
      motivo_ingreso,
      func_luces,
      func_encendido,
      func_bocina,
      func_alarma,
      obs_accesorios_1,
      obs_accesorios_2,
      obs_generales_1,
      obs_generales_2,
      llaves,
      controles,
      accesorio_alfombra,
      accesorio_retrovisores,
      accesorio_herramientas,
      accesorio_cargador,
      clientes ( nombre, apellido, telefono ),
      vehiculos ( marca, modelo, anio, placa, numero_chasis )
    `)
    .eq('id', id)
    .single()

  if (error || !orden) notFound()

  const ordenPlana = {
    id: String(orden.id),
    numero_orden: orden.numero_orden ? String(orden.numero_orden) : 'ORD-????',
    estado: String(orden.estado ?? ''),
    fecha_ingreso: orden.fecha_ingreso ? String(orden.fecha_ingreso) : null,
    kilometraje: orden.kilometraje ?? null,
    responsable_recepcion: orden.responsable_recepcion ? String(orden.responsable_recepcion) : '',
    motivo_ingreso: orden.motivo_ingreso ? String(orden.motivo_ingreso) : '',
    func_luces: Boolean(orden.func_luces),
    func_encendido: Boolean(orden.func_encendido),
    func_bocina: Boolean(orden.func_bocina),
    func_alarma: Boolean(orden.func_alarma),
    func_guiñadores: Boolean((orden as any)['func_guiñadores']),
    llaves: String(orden.llaves ?? 'ninguna'),
    controles: String(orden.controles ?? 'ninguno'),
    accesorio_alfombra: Boolean(orden.accesorio_alfombra),
    accesorio_retrovisores: Boolean(orden.accesorio_retrovisores),
    accesorio_herramientas: Boolean(orden.accesorio_herramientas),
    accesorio_cargador: Boolean(orden.accesorio_cargador),
    obs_accesorios_1: orden.obs_accesorios_1 ? String(orden.obs_accesorios_1) : '',
    obs_accesorios_2: orden.obs_accesorios_2 ? String(orden.obs_accesorios_2) : '',
    obs_generales_1: orden.obs_generales_1 ? String(orden.obs_generales_1) : '',
    obs_generales_2: orden.obs_generales_2 ? String(orden.obs_generales_2) : '',
    clientes: orden.clientes ? {
      nombre: String((orden.clientes as any).nombre),
      apellido: String((orden.clientes as any).apellido),
      telefono: String((orden.clientes as any).telefono ?? ''),
    } : null,
    vehiculos: orden.vehiculos ? {
      marca: String((orden.vehiculos as any).marca),
      modelo: String((orden.vehiculos as any).modelo),
      anio: Number((orden.vehiculos as any).anio),
      placa: String((orden.vehiculos as any).placa),
      numero_chasis: String((orden.vehiculos as any).numero_chasis),
    } : null,
  }

  return <RecepcionVehiculo orden={ordenPlana} />
}