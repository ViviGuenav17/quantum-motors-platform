'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function guardarRegistro(formData: {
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

  revalidatePath(`/mantenimiento/registro/${formData.id}`)
  revalidatePath('/mantenimiento/registro')
  return { ok: true }
}

export async function agregarTrabajo(data: {
  mantenimiento_id: string
  componente_id: string
  descripcion: string
  tipo_intervencion: string
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('trabajos_mantenimiento')
    .insert({
      mantenimiento_id: data.mantenimiento_id,
      componente_id: data.componente_id,
      descripcion: data.descripcion,
      tipo_intervencion: data.tipo_intervencion,
      estado: 'pendiente',
    })

  if (error) return { ok: false, error: error.message }

  revalidatePath(`/mantenimiento/registro/${data.mantenimiento_id}`)
  return { ok: true }
}

export async function completarRegistro(id: string) {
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

  revalidatePath('/mantenimiento/registro')
  revalidatePath('/mantenimiento/historial')
  return { ok: true }
}

export async function guardarRecepcion(data: {
  id: string
  responsable_recepcion: string
  motivo_ingreso: string
  kilometraje: number | null
  func_luces: boolean
  func_encendido: boolean
  func_bocina: boolean
  func_alarma: boolean
  'func_guiñadores': boolean
  llaves: string
  controles: string
  accesorio_alfombra: boolean
  accesorio_retrovisores: boolean
  accesorio_herramientas: boolean
  accesorio_cargador: boolean
  obs_accesorios_1: string
  obs_accesorios_2: string
  obs_generales_1: string
  obs_generales_2: string
}) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('mantenimientos')
    .update({
      responsable_recepcion: data.responsable_recepcion || null,
      motivo_ingreso: data.motivo_ingreso || null,
      kilometraje: data.kilometraje,
      func_luces: data.func_luces,
      func_encendido: data.func_encendido,
      func_bocina: data.func_bocina,
      func_alarma: data.func_alarma,
      'func_guiñadores': data['func_guiñadores'],
      llaves: data.llaves,
      controles: data.controles,
      accesorio_alfombra: data.accesorio_alfombra,
      accesorio_retrovisores: data.accesorio_retrovisores,
      accesorio_herramientas: data.accesorio_herramientas,
      accesorio_cargador: data.accesorio_cargador,
      obs_accesorios_1: data.obs_accesorios_1 || null,
      obs_accesorios_2: data.obs_accesorios_2 || null,
      obs_generales_1: data.obs_generales_1 || null,
      obs_generales_2: data.obs_generales_2 || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', data.id)

  if (error) return { ok: false, error: error.message }

  revalidatePath(`/mantenimiento/registro/${data.id}`)
  return { ok: true }
}