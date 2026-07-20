'use client'

import { useRouter } from 'next/navigation'

type Orden = {
  id: string
  estado: string
  fecha_agendada: string | null
  diagnostico: string | null
  clientes: { nombre: string; apellido: string } | null
  vehiculos: { marca: string; modelo: string; anio: number; placa: string } | null
}

const BADGE: Record<string, { label: string; bg: string; color: string }> = {
  en_diagnostico: { label: 'En diagnóstico', bg: '#FEF9C3', color: '#713F12' },
  en_progreso:    { label: 'En progreso',    bg: '#DBEAFE', color: '#1E3A5F' },
}

export function OrdenesLista({ ordenes }: { ordenes: Orden[] }) {
  const router = useRouter()

  return (
    <div className="flex flex-col gap-3">
      {ordenes.map((orden) => {
        const badge = BADGE[orden.estado] ?? { label: orden.estado, bg: '#F3F4F6', color: '#374151' }
        const fechaAgendada = orden.fecha_agendada
          ? new Date(orden.fecha_agendada + 'T00:00:00').toLocaleDateString('es-BO', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
          : 'Sin fecha'

        return (
          <button
            key={orden.id}
            onClick={() => router.push(`/mantenimiento/ordenes/${orden.id}`)}
            style={{
              backgroundColor: 'var(--color-brand-panel)',
              borderColor: 'var(--color-brand-border)',
            }}
            className="border rounded-xl px-5 py-4 flex items-center justify-between gap-4 hover:opacity-80 transition cursor-pointer text-left w-full"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p
                  style={{ color: 'var(--color-brand-dark)' }}
                  className="text-sm font-medium"
                >
                  {orden.clientes
                    ? `${orden.clientes.nombre} ${orden.clientes.apellido}`
                    : 'Cliente desconocido'}
                </p>
                <span
                  style={{ backgroundColor: badge.bg, color: badge.color }}
                  className="text-xs px-2 py-0.5 rounded-full font-medium"
                >
                  {badge.label}
                </span>
              </div>
              <p
                style={{ color: 'var(--color-brand-muted)' }}
                className="text-xs"
              >
                {orden.vehiculos
                  ? `${orden.vehiculos.marca} ${orden.vehiculos.modelo} ${orden.vehiculos.anio} · ${orden.vehiculos.placa}`
                  : 'Vehículo desconocido'}
              </p>
              <p
                style={{ color: 'var(--color-brand-muted)' }}
                className="text-xs"
              >
                Agendado: {fechaAgendada}
              </p>
              {orden.diagnostico && (
                <p
                  style={{ color: 'var(--color-brand-dark)' }}
                  className="text-xs mt-1"
                >
                  {orden.diagnostico}
                </p>
              )}
            </div>
            <span
              style={{ color: 'var(--color-brand-muted)' }}
              className="text-xs"
            >
              Ver orden →
            </span>
          </button>
        )
      })}
    </div>
  )
}