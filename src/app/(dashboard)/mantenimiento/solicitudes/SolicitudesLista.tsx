'use client'

import { useState } from 'react'
import { confirmarSolicitud, cancelarSolicitud } from './actions'

type Solicitud = {
  id: string
  estado: 'pendiente' | 'confirmada' | 'cancelada'
  fecha_deseada: string
  motivo: string
  created_at: string
  clientes: { nombre: string; apellido: string } | null
  vehiculos: { marca: string; modelo: string; anio: number; placa: string } | null
}

type Filtro = 'todas' | 'pendiente' | 'confirmada' | 'cancelada'

const BADGE: Record<string, { label: string; bg: string; color: string }> = {
  pendiente:  { label: 'Pendiente',  bg: '#FEF9C3', color: '#713F12' },
  confirmada: { label: 'Confirmada', bg: '#DCFCE7', color: '#14532D' },
  cancelada:  { label: 'Cancelada',  bg: '#FEE2E2', color: '#7F1D1D' },
}

export function SolicitudesLista({ solicitudes }: { solicitudes: Solicitud[] }) {
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [cargando, setCargando] = useState<string | null>(null)

  const filtradas = filtro === 'todas'
    ? solicitudes
    : solicitudes.filter((s) => s.estado === filtro)

  async function handleConfirmar(id: string) {
    setCargando(id + '-confirmar')
    await confirmarSolicitud(id)
    setCargando(null)
  }

  async function handleCancelar(id: string) {
    setCargando(id + '-cancelar')
    await cancelarSolicitud(id)
    setCargando(null)
  }

  const FILTROS: { key: Filtro; label: string }[] = [
    { key: 'todas',     label: 'Todas' },
    { key: 'pendiente', label: 'Pendientes' },
    { key: 'confirmada', label: 'Confirmadas' },
    { key: 'cancelada', label: 'Canceladas' },
  ]

  return (
    <div>
      {/* Chips de filtro */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {FILTROS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFiltro(f.key)}
            style={{
              backgroundColor: filtro === f.key
                ? 'var(--color-brand-primary)'
                : 'var(--color-brand-panel)',
              color: filtro === f.key
                ? 'white'
                : 'var(--color-brand-muted)',
              borderColor: filtro === f.key
                ? 'var(--color-brand-primary)'
                : 'var(--color-brand-border)',
            }}
            className="border rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer"
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      {filtradas.length === 0 ? (
        <p
          style={{ color: 'var(--color-brand-muted)' }}
          className="text-sm text-center py-12"
        >
          No hay solicitudes {filtro !== 'todas' ? `en estado "${filtro}"` : ''}.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {filtradas.map((s) => {
            const badge = BADGE[s.estado]
            const fechaDeseada = new Date(s.fecha_deseada + 'T00:00:00')
              .toLocaleDateString('es-BO', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })

            return (
              <div
                key={s.id}
                style={{
                  backgroundColor: 'var(--color-brand-panel)',
                  borderColor: 'var(--color-brand-border)',
                }}
                className="border rounded-xl px-5 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Info */}
                <div className="flex flex-col gap-1 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p
                      style={{ color: 'var(--color-brand-dark)' }}
                      className="text-sm font-medium"
                    >
                      {s.clientes
                        ? `${s.clientes.nombre} ${s.clientes.apellido}`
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
                    {s.vehiculos
                      ? `${s.vehiculos.marca} ${s.vehiculos.modelo} ${s.vehiculos.anio} · ${s.vehiculos.placa}`
                      : 'Vehículo desconocido'}
                  </p>
                  <p
                    style={{ color: 'var(--color-brand-muted)' }}
                    className="text-xs"
                  >
                    Fecha deseada: {fechaDeseada}
                  </p>
                  <p
                    style={{ color: 'var(--color-brand-dark)' }}
                    className="text-sm mt-1"
                  >
                    {s.motivo}
                  </p>
                </div>

                {/* Acciones — solo si está pendiente */}
                {s.estado === 'pendiente' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleConfirmar(s.id)}
                      disabled={cargando !== null}
                      style={{ backgroundColor: 'var(--color-brand-primary)' }}
                      className="rounded-lg text-white text-xs font-medium px-3 py-1.5 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                    >
                      {cargando === s.id + '-confirmar' ? 'Confirmando...' : 'Confirmar'}
                    </button>
                    <button
                      onClick={() => handleCancelar(s.id)}
                      disabled={cargando !== null}
                      style={{
                        borderColor: 'var(--color-brand-border)',
                        color: 'var(--color-brand-muted)',
                      }}
                      className="rounded-lg border text-xs font-medium px-3 py-1.5 hover:opacity-70 disabled:opacity-50 transition cursor-pointer"
                    >
                      {cargando === s.id + '-cancelar' ? 'Cancelando...' : 'Cancelar'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}