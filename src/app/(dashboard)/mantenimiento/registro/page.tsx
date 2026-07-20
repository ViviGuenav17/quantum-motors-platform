import { createClient } from '@/lib/supabase/server'
import { ClipboardList } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import Link from 'next/link'

export default async function RegistroPage() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('mantenimientos')
    .select(`
      id,
      numero_orden,
      estado,
      fecha_agendada,
      fecha_ingreso,
      clientes ( nombre, apellido ),
      vehiculos ( marca, modelo, anio, placa )
    `)
    .in('estado', ['en_diagnostico', 'en_progreso'])
    .order('fecha_agendada', { ascending: true })

  if (error) console.error('Error al cargar registro:', error.message)

  const ordenes = data ?? []

  if (ordenes.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="Sin órdenes activas"
        subtitle="Las órdenes confirmadas aparecen aquí para registrar los trabajos realizados."
        message="Confirmá una solicitud en la pestaña Solicitudes para comenzar."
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

      <div className="flex flex-col gap-3">
        {ordenes.map((orden) => {
          const cliente = orden.clientes as any
          const vehiculo = orden.vehiculos as any
          const fechaAgendada = orden.fecha_agendada
            ? new Date(orden.fecha_agendada + 'T00:00:00').toLocaleDateString('es-BO', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })
            : '—'

          return (
            <Link
              key={orden.id}
              href={`/mantenimiento/registro/${orden.id}`}
              style={{
                backgroundColor: 'var(--color-brand-panel)',
                borderColor: 'var(--color-brand-border)',
              }}
              className="border rounded-xl px-5 py-4 flex items-center justify-between gap-4 hover:opacity-80 transition"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {orden.numero_orden && (
                    <span
                      style={{
                        backgroundColor: '#f0f7ee',
                        color: 'var(--color-brand-primary)',
                      }}
                      className="text-xs font-bold px-2 py-0.5 rounded-full"
                    >
                      {orden.numero_orden}
                    </span>
                  )}
                  <p
                    style={{ color: 'var(--color-brand-dark)' }}
                    className="text-sm font-medium"
                  >
                    {cliente
                      ? `${cliente.nombre} ${cliente.apellido}`
                      : 'Cliente desconocido'}
                  </p>
                </div>
                <p
                  style={{ color: 'var(--color-brand-muted)' }}
                  className="text-xs"
                >
                  {vehiculo
                    ? `${vehiculo.marca} ${vehiculo.modelo} ${vehiculo.anio} · ${vehiculo.placa}`
                    : 'Vehículo desconocido'}
                </p>
                <p
                  style={{ color: 'var(--color-brand-muted)' }}
                  className="text-xs"
                >
                  Agendado: {fechaAgendada}
                </p>
              </div>
              <span
                style={{ color: 'var(--color-brand-muted)' }}
                className="text-xs whitespace-nowrap"
              >
                Registrar Recepción →
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}