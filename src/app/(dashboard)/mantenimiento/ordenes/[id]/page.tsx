import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { FormularioOrden } from './FormularioOrden/index'
import { SeccionC } from './FormularioOrden/SeccionC'

export default async function OrdenDetallePage({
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
      estado,
      fecha_agendada,
      fecha_ingreso,
      kilometraje,
      diagnostico,
      observaciones,
      rango_servicio,
      codigo_bateria,
      fecha_informe_bateria,
      informe_bateria_url,
      clientes ( id, nombre, apellido, telefono ),
      vehiculos ( id, marca, modelo, anio, placa, numero_chasis, color )
    `)
    .eq('id', id)
    .single()

  if (error || !orden) notFound()

  const { data: sistemasRaw } = await supabase
    .from('sistemas')
    .select(`
      id,
      nombre,
      orden,
      componentes ( id, nombre )
    `)
    .eq('activo', true)
    .order('orden')

  const { data: trabajosRaw } = await supabase
    .from('trabajos_mantenimiento')
    .select(`
      id,
      descripcion,
      tipo_intervencion,
      estado,
      componente_id,
      componentes ( nombre, sistemas ( nombre ) )
    `)
    .eq('mantenimiento_id', id)
    .order('created_at')

  // Convertir a objetos planos garantizados
  const sistemas = (sistemasRaw ?? []).map(s => ({
    id: String(s.id),
    nombre: String(s.nombre),
    orden: Number(s.orden),
    componentes: Array.isArray(s.componentes)
      ? s.componentes.map((c: any) => ({
          id: String(c.id),
          nombre: String(c.nombre),
        }))
      : [],
  }))

  const trabajos = (trabajosRaw ?? []).map(t => ({
    id: String(t.id),
    descripcion: String(t.descripcion ?? ''),
    tipo_intervencion: String(t.tipo_intervencion ?? ''),
    estado: String(t.estado ?? ''),
    componente_id: String(t.componente_id ?? ''),
    componentes: t.componentes
      ? {
          nombre: String((t.componentes as any).nombre ?? ''),
          sistemas: (t.componentes as any).sistemas
            ? { nombre: String((t.componentes as any).sistemas.nombre ?? '') }
            : null,
        }
      : null,
  }))

  const ordenPlana = {
    id: String(orden.id),
    estado: String(orden.estado ?? ''),
    fecha_agendada: orden.fecha_agendada ? String(orden.fecha_agendada) : null,
    fecha_ingreso: orden.fecha_ingreso ? String(orden.fecha_ingreso) : null,
    kilometraje: orden.kilometraje ?? null,
    diagnostico: orden.diagnostico ? String(orden.diagnostico) : null,
    observaciones: orden.observaciones ? String(orden.observaciones) : null,
    rango_servicio: orden.rango_servicio ? String(orden.rango_servicio) : null,
    codigo_bateria: orden.codigo_bateria ? String(orden.codigo_bateria) : null,
    fecha_informe_bateria: orden.fecha_informe_bateria
      ? String(orden.fecha_informe_bateria)
      : null,
    informe_bateria_url: orden.informe_bateria_url
      ? String(orden.informe_bateria_url)
      : null,
    clientes: orden.clientes
      ? {
          id: String((orden.clientes as any).id),
          nombre: String((orden.clientes as any).nombre),
          apellido: String((orden.clientes as any).apellido),
          telefono: String((orden.clientes as any).telefono ?? ''),
        }
      : null,
    vehiculos: orden.vehiculos
      ? {
          id: String((orden.vehiculos as any).id),
          marca: String((orden.vehiculos as any).marca),
          modelo: String((orden.vehiculos as any).modelo),
          anio: Number((orden.vehiculos as any).anio),
          placa: String((orden.vehiculos as any).placa),
          numero_chasis: String((orden.vehiculos as any).numero_chasis),
          color: (orden.vehiculos as any).color
            ? String((orden.vehiculos as any).color)
            : null,
        }
      : null,
  }

  console.log('sistemas planos:', sistemas.length, sistemas[0]?.nombre, sistemas[0]?.componentes.length)

  return (
    <div className="space-y-4">
      <FormularioOrden
        orden={ordenPlana}
        trabajosIniciales={trabajos}
      />
      <SeccionC
        mantenimientoId={ordenPlana.id}
        sistemas={sistemas}
        trabajos={trabajos}
      />
    </div>
  )
}