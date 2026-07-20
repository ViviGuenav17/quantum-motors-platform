'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function generarTokenAgendamiento() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('tokens_agendamiento')
    .insert({})
    .select('token')
    .single()

  if (error || !data) {
    return { token: null, error: 'No se pudo generar el link' }
  }

  return { token: data.token, error: null }
}

export async function confirmarSolicitud(solicitudId: string) {
  const supabase = await createClient()

  // Llamamos a la función SQL que ejecuta la transacción atómica:
  // UPDATE solicitud → confirmada + INSERT en mantenimientos
  const { data, error } = await supabase
    .rpc('confirmar_solicitud', { solicitud_id: solicitudId })

  if (error) {
    return { ok: false, error: error.message }
  }

  // Revalidamos la página para que la lista se actualice
  revalidatePath('/mantenimiento/solicitudes')
  return { ok: true, mantenimientoId: data }
}

export async function cancelarSolicitud(solicitudId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('solicitudes_mantenimiento')
    .update({ estado: 'cancelada', updated_at: new Date().toISOString() })
    .eq('id', solicitudId)
    .eq('estado', 'pendiente') // Solo cancela si sigue pendiente — evita race conditions

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath('/mantenimiento/solicitudes')
  return { ok: true }
}