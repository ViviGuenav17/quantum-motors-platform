'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function submitAgendamiento(formData: FormData) {
  const token = formData.get('token') as string
  const token_id = formData.get('token_id') as string
  const vin = (formData.get('vin') as string).trim().toUpperCase()
  const fecha_deseada = formData.get('fecha_deseada') as string
  const motivo = formData.get('motivo') as string

  const supabase = await createClient()

  // 1. Revalidar el token — segunda validación para prevenir doble envío
  const { data: tokenData, error: tokenError } = await supabase
    .from('tokens_agendamiento')
    .select('id, usado, expira_at')
    .eq('token', token)
    .eq('id', token_id)
    .single()

  if (tokenError || !tokenData || tokenData.usado || new Date(tokenData.expira_at) < new Date()) {
    redirect('/agendar/error')
  }

  // 2. Buscar el vehículo por VIN — aquí obtenemos cliente_id y vehiculo_id
  const { data: vehiculo, error: vehiculoError } = await supabase
    .from('vehiculos')
    .select('id, cliente_id')
    .eq('numero_chasis', vin)
    .single()

  if (vehiculoError || !vehiculo) {
    // VIN no encontrado — redirigimos con parámetro para mostrar mensaje específico
    redirect(`/agendar/error?motivo=vin_no_encontrado`)
  }

  // 3. Crear la solicitud de mantenimiento
  const { error: insertError } = await supabase
    .from('solicitudes_mantenimiento')
    .insert({
      token_id: tokenData.id,
      cliente_id: vehiculo.cliente_id,
      vehiculo_id: vehiculo.id,
      fecha_deseada,
      motivo,
      estado: 'pendiente',
    })

  if (insertError) {
    redirect('/agendar/error')
  }

  // 4. Marcar el token como usado
  await supabase
    .from('tokens_agendamiento')
    .update({ usado: true })
    .eq('id', tokenData.id)

  redirect('/agendar/confirmacion')
}