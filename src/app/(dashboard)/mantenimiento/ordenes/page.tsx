import { createClient } from '@/lib/supabase/server'
import { OrdenesLista } from './OrdenesLista'
import { ClipboardList } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

export default async function OrdenesPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('mantenimientos')
    .select(`
      id,
      estado,
      fecha_agendada,
      fecha_ingreso,
      diagnostico,
      clientes ( nombre, apellido ),
      vehiculos ( marca, modelo, anio, placa )
    `)
    .in('estado', ['en_diagnostico', 'en_progreso'])
    .order('fecha_agendada', { ascending: true })

  if (error) {
    console.error('Error al cargar órdenes:', error.message)
  }

  const ordenes = data ?? []

  if (ordenes.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Sin órdenes activas"
        subtitle="Las órdenes aparecen automáticamente cuando confirmás una solicitud."
        message="Confirmá una solicitud en la pestaña Solicitudes para crear una orden."
      />
    )
  }

  return (
    <div>
      <p
        style={{ color: 'var(--color-brand-muted)' }}
        className="text-sm mb-4"
      >
        {ordenes.length} orden{ordenes.length !== 1 ? 'es' : ''} activa{ordenes.length !== 1 ? 's' : ''}
      </p>
      <OrdenesLista ordenes={ordenes as any} />
    </div>
  )
}