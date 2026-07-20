'use client'

import { Calendar, dateFnsLocalizer, Views } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { useState } from 'react'
import 'react-big-calendar/lib/css/react-big-calendar.css'

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  getDay,
  locales: { es },
})

type Mantenimiento = {
  id: string
  fecha_agendada: string
  estado: string
  clientes: { nombre: string; apellido: string } | null
  vehiculos: { marca: string; modelo: string; placa: string } | null
}

type Evento = {
  id: string
  title: string
  start: Date
  end: Date
  resource: Mantenimiento
}

const MENSAJES = {
  next: 'Siguiente',
  previous: 'Anterior',
  today: 'Hoy',
  month: 'Mes',
  week: 'Semana',
  day: 'Día',
  agenda: 'Lista',
  date: 'Fecha',
  time: 'Hora',
  event: 'Evento',
  noEventsInRange: 'No hay mantenimientos agendados en este período.',
  showMore: (total: number) => `+ ${total} más`,
}

export function CalendarioAgenda({
  mantenimientos,
}: {
  mantenimientos: Mantenimiento[]
}) {
  const [vista, setVista] = useState<(typeof Views)[keyof typeof Views]>(
    Views.MONTH
  )
  const [fecha, setFecha] = useState(new Date())
  const [eventoSeleccionado, setEventoSeleccionado] = useState<Evento | null>(null)

  const eventos: Evento[] = mantenimientos.map((m) => {
    const fechaAgendada = new Date(m.fecha_agendada + 'T09:00:00')
    const fechaFin = new Date(m.fecha_agendada + 'T10:00:00')
    const cliente = m.clientes
      ? `${m.clientes.nombre} ${m.clientes.apellido}`
      : 'Cliente'
    const vehiculo = m.vehiculos
      ? `${m.vehiculos.marca} ${m.vehiculos.modelo} · ${m.vehiculos.placa}`
      : 'Vehículo'

    return {
      id: m.id,
      title: `${cliente} — ${vehiculo}`,
      start: fechaAgendada,
      end: fechaFin,
      resource: m,
    }
  })

  return (
    <div>
      {/* Calendario */}
      <div
        style={{
          backgroundColor: 'var(--color-brand-panel)',
          borderColor: 'var(--color-brand-border)',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '0.5px solid var(--color-brand-border)',
        }}
      >
        <style>{`
          .rbc-calendar { background: transparent; font-family: inherit; }
          .rbc-header { background: var(--color-brand-bg); color: var(--color-brand-muted); font-size: 12px; font-weight: 500; padding: 10px 8px; border-color: var(--color-brand-border); }
          .rbc-month-view, .rbc-time-view, .rbc-agenda-view { border-color: var(--color-brand-border); }
          .rbc-day-bg { border-color: var(--color-brand-border); }
          .rbc-off-range-bg { background: var(--color-brand-bg); }
          .rbc-today { background: #f0f7ee; }
          .rbc-event { background-color: var(--color-brand-primary); border: none; border-radius: 6px; font-size: 12px; padding: 2px 6px; }
          .rbc-event:focus { outline: 2px solid var(--color-brand-primary); }
          .rbc-event.rbc-selected { background-color: var(--color-brand-dark); }
          .rbc-show-more { color: var(--color-brand-primary); font-size: 11px; }
          .rbc-toolbar { padding: 12px 16px; background: var(--color-brand-bg); border-bottom: 0.5px solid var(--color-brand-border); }
          .rbc-toolbar button { color: var(--color-brand-muted); border: 0.5px solid var(--color-brand-border); border-radius: 8px; padding: 4px 12px; font-size: 13px; background: white; }
          .rbc-toolbar button:hover { background: var(--color-brand-panel); color: var(--color-brand-dark); }
          .rbc-toolbar button.rbc-active { background: var(--color-brand-primary); color: white; border-color: var(--color-brand-primary); }
          .rbc-toolbar-label { color: var(--color-brand-dark); font-weight: 600; font-size: 14px; }
          .rbc-date-cell { color: var(--color-brand-muted); font-size: 12px; padding: 4px 8px; }
          .rbc-date-cell.rbc-now { color: var(--color-brand-primary); font-weight: 700; }
          .rbc-agenda-date-cell, .rbc-agenda-time-cell { color: var(--color-brand-muted); font-size: 13px; }
          .rbc-agenda-event-cell { font-size: 13px; color: var(--color-brand-dark); }
        `}</style>

        <Calendar
          localizer={localizer}
          events={eventos}
          view={vista}
          date={fecha}
          onView={setVista}
          onNavigate={setFecha}
          onSelectEvent={(evento) => setEventoSeleccionado(evento as Evento)}
          messages={MENSAJES}
          culture="es"
          style={{ height: 600, padding: '0' }}
          popup
        />
      </div>

      {/* Panel de detalle al hacer clic en un evento */}
      {eventoSeleccionado && (
        <div
          style={{
            backgroundColor: 'var(--color-brand-panel)',
            borderColor: 'var(--color-brand-border)',
          }}
          className="border rounded-xl px-6 py-5 mt-4"
        >
          <div className="flex items-start justify-between">
            <div>
              <p
                style={{ color: 'var(--color-brand-dark)' }}
                className="text-sm font-medium"
              >
                {eventoSeleccionado.resource.clientes
                  ? `${eventoSeleccionado.resource.clientes.nombre} ${eventoSeleccionado.resource.clientes.apellido}`
                  : 'Cliente desconocido'}
              </p>
              <p
                style={{ color: 'var(--color-brand-muted)' }}
                className="text-xs mt-1"
              >
                {eventoSeleccionado.resource.vehiculos
                  ? `${eventoSeleccionado.resource.vehiculos.marca} ${eventoSeleccionado.resource.vehiculos.modelo} · ${eventoSeleccionado.resource.vehiculos.placa}`
                  : 'Vehículo desconocido'}
              </p>
              <p
                style={{ color: 'var(--color-brand-muted)' }}
                className="text-xs mt-1"
              >
                Fecha agendada:{' '}
                {new Date(
                  eventoSeleccionado.resource.fecha_agendada + 'T00:00:00'
                ).toLocaleDateString('es-BO', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
            <button
              onClick={() => setEventoSeleccionado(null)}
              style={{ color: 'var(--color-brand-muted)' }}
              className="text-xs hover:opacity-70 transition cursor-pointer"
            >
              Cerrar ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}