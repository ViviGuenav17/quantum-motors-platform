'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function guardarOrden(formData: {
  id: string
  kilometraje: number | null
  diagnostico: string
  observaciones: string
  rango_servicio: string
  codigo_bateria: string
  fecha_informe_bateria: string
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('mantenimientos')
    .update({
      kilometraje: formData.kilometraje,
      diagnostico: formData.diagnostico,
      observaciones: formData.observaciones,
      rango_servicio: formData.rango_servicio || null,
      codigo_bateria: formData.codigo_bateria || null,
      fecha_informe_bateria: formData.fecha_informe_bateria || null,
      estado: 'en_progreso',
      updated_at: new Date().toISOString(),
    })
    .eq('id', formData.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath(`/mantenimiento/ordenes/${formData.id}`)
  revalidatePath('/mantenimiento/ordenes')
  return { ok: true }
}

export async function agregarTrabajo(data: {
  mantenimiento_id: string
  componente_id: string
  descripcion: string
  tipo_intervencion: string
  accion_realizada: string
  pieza_instalada?: string | null
  notas_adicionales?: string | null
  cantidad: number
  tipo_item: string
  precio_unitario: number | null
  cobro_cliente: number | null
}) {
  const supabase = await createClient()

  // costo_total NO se inserta: es una columna generada en Postgres
  // (cantidad * precio_unitario), calculada automáticamente por la BD.
  const { error } = await supabase
    .from('trabajos_mantenimiento')
    .insert({
      mantenimiento_id: data.mantenimiento_id,
      componente_id: data.componente_id,
      descripcion: data.descripcion,
      tipo_intervencion: data.tipo_intervencion,
      accion_realizada: data.accion_realizada || null,
      pieza_instalada: data.pieza_instalada || null,
      notas_adicionales: data.notas_adicionales || null,
      cantidad: data.cantidad,
      tipo_item: data.tipo_item || null,
      precio_unitario: data.precio_unitario,
      cobro_cliente: data.cobro_cliente,
      estado: 'pendiente',
    })

  if (error) return { ok: false, error: error.message }

  revalidatePath(`/mantenimiento/ordenes/${data.mantenimiento_id}`)
  return { ok: true }
}

export async function completarOrden(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('mantenimientos')
    .update({
      estado: 'completado',
      fecha_completado: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { ok: false, error: error.message }

  revalidatePath('/mantenimiento/ordenes')
  revalidatePath('/mantenimiento/historial')
  return { ok: true }
}