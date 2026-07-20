type Props = {
  codigoBateria: string
  fechaInformeBateria: string
  onChange: (field: string, value: string) => void
}

export function SeccionD({ codigoBateria, fechaInformeBateria, onChange }: Props) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-brand-panel)',
        borderColor: 'var(--color-brand-border)',
      }}
      className="border rounded-xl overflow-hidden"
    >
      <div
        style={{ backgroundColor: 'var(--color-brand-primary)' }}
        className="px-6 py-3 flex items-center gap-3"
      >
        <span className="text-white text-sm font-bold">D</span>
        <span className="text-white text-sm font-medium uppercase tracking-wide">
          Módulo de Batería de Alta Tensión
        </span>
      </div>

      <div className="px-6 py-5 space-y-4">
        <div
          style={{
            backgroundColor: '#f0f7ee',
            borderColor: 'var(--color-brand-primary)',
          }}
          className="border rounded-lg px-4 py-3"
        >
          <p style={{ color: 'var(--color-brand-primary)' }} className="text-xs">
            Complete estos campos solo si se realizó inspección o servicio al pack de baterías en esta visita.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              style={{ color: 'var(--color-brand-dark)' }}
              className="block text-xs font-medium uppercase tracking-wide mb-1.5"
            >
              Código de batería
            </label>
            <input
              type="text"
              value={codigoBateria}
              onChange={(e) => onChange('codigo_bateria', e.target.value)}
              style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
              className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
              placeholder="Ej: BAT-2024-001"
            />
          </div>
          <div>
            <label
              style={{ color: 'var(--color-brand-dark)' }}
              className="block text-xs font-medium uppercase tracking-wide mb-1.5"
            >
              Fecha de informe técnico
            </label>
            <input
              type="date"
              value={fechaInformeBateria}
              onChange={(e) => onChange('fecha_informe_bateria', e.target.value)}
              style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
              className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
            />
          </div>
        </div>
      </div>
    </div>
  )
}