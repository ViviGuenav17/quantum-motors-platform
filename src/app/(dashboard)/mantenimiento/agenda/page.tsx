import { createClient } from '@/lib/supabase/server'
import { CalendarioAgenda } from './CalendarioAgenda'
import { Calendar } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'

export default async function AgendaPage() {
  const supabase = await createClient()

  // Solo traemos mantenimientos con fecha_agendada
  // — los que fueron confirmados desde una solicitud
  const { data, error } = await supabase
    .from('mantenimientos')
    .select(`
      id,
      fecha_agendada,
      estado,
      clientes ( nombre, apellido ),
      vehiculos ( marca, modelo, placa )
    `)
    .not('fecha_agendada', 'is', null)
    .order('fecha_agendada', { ascending: true })

  if (error) {
    console.error('Error al cargar agenda:', error.message)
  }

  const mantenimientos = data ?? []

  if (mantenimientos.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="Sin servicios agendados"
        subtitle="Los mantenimientos confirmados aparecerán aquí en el calendario."
        message="Confirmá una solicitud en la pestaña Solicitudes para verla aquí."
      />
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p
          style={{ color: 'var(--color-brand-muted)' }}
          className="text-sm"
        >
          {mantenimientos.length} servicio{mantenimientos.length !== 1 ? 's' : ''} agendado{mantenimientos.length !== 1 ? 's' : ''}
        </p>
      </div>
      <CalendarioAgenda mantenimientos={mantenimientos as any} />
    </div>
  )
}