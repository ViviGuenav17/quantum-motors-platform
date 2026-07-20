type Props = {
  orden: any
  kilometraje: string
  diagnostico: string
  observaciones: string
  onChange: (field: string, value: string) => void
}

export function SeccionA({ orden, kilometraje, diagnostico, observaciones, onChange }: Props) {
  const cliente = orden.clientes
  const vehiculo = orden.vehiculos

  return (
    <div
      style={{
        backgroundColor: 'var(--color-brand-panel)',
        borderColor: 'var(--color-brand-border)',
      }}
      className="border rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div
        style={{ backgroundColor: 'var(--color-brand-primary)' }}
        className="px-6 py-3 flex items-center gap-3"
      >
        <span className="text-white text-sm font-bold">A</span>
        <span className="text-white text-sm font-medium uppercase tracking-wide">
          Datos Generales del Vehículo
        </span>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* Datos pre-cargados — solo lectura */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Campo label="VIN / Chasis" valor={vehiculo?.numero_chasis ?? '—'} />
          <Campo label="Cliente" valor={cliente ? `${cliente.nombre} ${cliente.apellido}` : '—'} />
          <Campo label="Placa" valor={vehiculo?.placa ?? '—'} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Campo label="Marca y Modelo" valor={vehiculo ? `${vehiculo.marca} ${vehiculo.modelo}` : '—'} />
          <Campo label="Color" valor={vehiculo?.color ?? '—'} />
          <Campo label="Año" valor={vehiculo?.anio?.toString() ?? '—'} />
        </div>

        {/* Campos editables */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t"
          style={{ borderColor: 'var(--color-brand-border)' }}
        >
          <div>
            <label
              style={{ color: 'var(--color-brand-dark)' }}
              className="block text-xs font-medium uppercase tracking-wide mb-1.5"
            >
              Kilometraje *
            </label>
            <input
              type="number"
              value={kilometraje}
              onChange={(e) => onChange('kilometraje', e.target.value)}
              style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
              className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
              placeholder="Ej: 15000"
            />
          </div>
          <div>
            <label
              style={{ color: 'var(--color-brand-dark)' }}
              className="block text-xs font-medium uppercase tracking-wide mb-1.5"
            >
              Fecha salida de taller
            </label>
            <input
              type="date"
              value={observaciones}
              onChange={(e) => onChange('fecha_salida', e.target.value)}
              style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
              className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
            />
          </div>
        </div>

        {/* Diagnóstico */}
        <div>
          <label
            style={{ color: 'var(--color-brand-dark)' }}
            className="block text-xs font-medium uppercase tracking-wide mb-1.5"
          >
            Diagnóstico
          </label>
          <textarea
            value={diagnostico}
            onChange={(e) => onChange('diagnostico', e.target.value)}
            rows={3}
            style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
            className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition resize-none"
            placeholder="Describe el estado general del vehículo al ingreso..."
          />
        </div>
      </div>
    </div>
  )
}

function Campo({ label, valor }: { label: string; valor: string }) {
  return (
    <div>
      <p
        style={{ color: 'var(--color-brand-muted)' }}
        className="text-xs uppercase tracking-wide mb-1"
      >
        {label}
      </p>
      <p
        style={{
          color: 'var(--color-brand-dark)',
          backgroundColor: 'var(--color-brand-bg)',
          borderColor: 'var(--color-brand-border)',
        }}
        className="text-sm border rounded-lg px-3.5 py-2.5"
      >
        {valor}
      </p>
    </div>
  )
}