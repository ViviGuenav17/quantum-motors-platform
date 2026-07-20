import { createClient } from '@/lib/supabase/server'
import { Wrench } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { GenerarLinkBtn } from './GenerarLinkBtn'
import { SolicitudesLista } from './SolicitudesLista'

export default async function SolicitudesPage() {
  const supabase = await createClient()

  const { data: solicitudes, error } = await supabase
    .from('solicitudes_mantenimiento')
    .select(`
      id,
      estado,
      fecha_deseada,
      motivo,
      created_at,
      clientes ( nombre, apellido ),
      vehiculos ( marca, modelo, anio, placa )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error al cargar solicitudes:', error.message)
  }

  const datos = solicitudes ?? []

  return (
    <div>
      {/* Encabezado con botón */}
      <div className="flex items-center justify-between mb-6">
        <h2
          style={{ color: 'var(--color-brand-dark)' }}
          className="text-sm font-medium"
        >
          {datos.length > 0
            ? `${datos.length} solicitud${datos.length !== 1 ? 'es' : ''}`
            : 'Sin solicitudes'}
        </h2>
        <GenerarLinkBtn />
      </div>

      {/* Lista o estado vacío */}
      {datos.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Sin solicitudes de mantenimiento"
          subtitle="Los agendamientos que completen los clientes aparecerán aquí."
          message="Generá un link de agendamiento y enviáselo a un cliente para comenzar."
        />
      ) : (
        <SolicitudesLista solicitudes={datos as any} />
      )}
    </div>
  )
}