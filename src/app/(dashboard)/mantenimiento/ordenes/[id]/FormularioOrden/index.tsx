'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SeccionA } from './SeccionA'
import { SeccionB } from './SeccionB'
import { SeccionD } from './SeccionD'
import { guardarOrden, completarOrden } from '../../actions'

export function FormularioOrden({
  orden,
  trabajosIniciales,
}: {
  orden: any
  trabajosIniciales: any[]
}) {
  const router = useRouter()
  const [guardando, setGuardando] = useState(false)
  const [completando, setCompletando] = useState(false)

  const [campos, setCampos] = useState({
    kilometraje: orden.kilometraje?.toString() ?? '',
    diagnostico: orden.diagnostico ?? '',
    observaciones: orden.observaciones ?? '',
    rango_servicio: orden.rango_servicio ?? 'ninguno',
    codigo_bateria: orden.codigo_bateria ?? '',
    fecha_informe_bateria: orden.fecha_informe_bateria ?? '',
    fecha_salida: '',
  })

  function handleChange(field: string, value: string) {
    setCampos((prev) => ({ ...prev, [field]: value }))
  }

  async function handleGuardar() {
    setGuardando(true)
    const resultado = await guardarOrden({
      id: orden.id,
      kilometraje: campos.kilometraje ? parseInt(campos.kilometraje) : null,
      diagnostico: campos.diagnostico,
      observaciones: campos.observaciones,
      rango_servicio: campos.rango_servicio,
      codigo_bateria: campos.codigo_bateria,
      fecha_informe_bateria: campos.fecha_informe_bateria,
    })
    setGuardando(false)
    if (!resultado.ok) console.error(resultado.error)
  }

  async function handleCompletar() {
    setCompletando(true)
    const resultado = await completarOrden(orden.id)
    if (resultado.ok) router.push('/mantenimiento/ordenes')
    setCompletando(false)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div
        style={{ backgroundColor: 'var(--color-brand-dark)' }}
        className="rounded-xl px-6 py-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div
            style={{ backgroundColor: 'var(--color-brand-primary)' }}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
          >
            <span className="text-white font-bold text-sm">Q</span>
          </div>
          <div>
            <p className="text-white text-sm font-medium">Registro de Mantenimiento</p>
            <p style={{ color: '#76BA1B' }} className="text-xs">QUANTUM MOTORS</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGuardar}
            disabled={guardando}
            style={{ backgroundColor: 'var(--color-brand-primary)' }}
            className="rounded-lg text-white text-xs font-medium px-4 py-2 uppercase tracking-wide hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
          >
            {guardando ? 'Guardando...' : 'Guardar'}
          </button>
          <button
            onClick={handleCompletar}
            disabled={completando}
            style={{ color: 'var(--color-brand-muted)', borderColor: 'rgba(255,255,255,0.2)' }}
            className="border rounded-lg text-xs font-medium px-4 py-2 uppercase tracking-wide hover:opacity-70 disabled:opacity-50 transition cursor-pointer"
          >
            {completando ? 'Completando...' : 'Marcar completado'}
          </button>
        </div>
      </div>

      <SeccionA
        orden={orden}
        kilometraje={campos.kilometraje}
        diagnostico={campos.diagnostico}
        observaciones={campos.observaciones}
        onChange={handleChange}
      />

      <SeccionB
        rangoServicio={campos.rango_servicio}
        onChange={(val) => handleChange('rango_servicio', val)}
      />

      <SeccionD
        codigoBateria={campos.codigo_bateria}
        fechaInformeBateria={campos.fecha_informe_bateria}
        onChange={handleChange}
      />
    </div>
  )
}