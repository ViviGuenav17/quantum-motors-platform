import { useState } from 'react'

type Props = {
  rangoServicio: string
  onChange: (value: string) => void
}

const OPCIONES_RANGO = [
  { value: 'ninguno', label: 'Ninguno / Reparación correctiva directa' },
  { value: '1500km', label: '1.500 km' },
  { value: '2500km', label: '2.500 km' },
  { value: '5000km', label: '5.000 km' },
  { value: '10000km', label: '10.000 km' },
  { value: '15000km', label: '15.000 km' },
  { value: '20000km', label: '20.000 km' },
  { value: 'otro', label: 'OTRO (especificar)' },
] as const

export function SeccionB({ rangoServicio, onChange }: Props) {
  // Si el valor actual no coincide con ninguna opción estándar (1500km, 2500km, etc.),
  // asumimos que es un valor libre guardado previamente por "OTRO" y mostramos el input.
  const esValorEstandar = OPCIONES_RANGO.some((op) => op.value === rangoServicio)
  const [mostrarOtro, setMostrarOtro] = useState(
    rangoServicio === 'otro' || (!esValorEstandar && rangoServicio !== '')
  )
  const [valorOtro, setValorOtro] = useState(esValorEstandar ? '' : rangoServicio)

  const handleSelectChange = (value: string) => {
    if (value === 'otro') {
      setMostrarOtro(true)
      // No propagamos "otro" como valor final: esperamos a que escriban el texto real.
      onChange(valorOtro)
    } else {
      setMostrarOtro(false)
      onChange(value)
    }
  }

  const handleOtroChange = (value: string) => {
    setValorOtro(value)
    onChange(value)
  }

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
        <span className="text-white text-sm font-bold">B</span>
        <span className="text-white text-sm font-medium uppercase tracking-wide">
          Mantenimiento Preventivo
        </span>
      </div>

      <div className="px-6 py-5">
        <label
          style={{ color: 'var(--color-brand-dark)' }}
          className="block text-xs font-medium uppercase tracking-wide mb-1.5"
        >
          Rango del servicio
        </label>
        <select
          value={mostrarOtro ? 'otro' : rangoServicio}
          onChange={(e) => handleSelectChange(e.target.value)}
          style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
          className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
        >
          {OPCIONES_RANGO.map((op) => (
            <option key={op.value} value={op.value}>
              {op.label}
            </option>
          ))}
        </select>

        {mostrarOtro && (
          <input
            type="text"
            value={valorOtro}
            onChange={(e) => handleOtroChange(e.target.value)}
            placeholder="Especifica el rango de servicio..."
            style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
            className="w-full mt-2.5 rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
          />
        )}
      </div>
    </div>
  )
}
