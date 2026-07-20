'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { guardarRecepcion } from '../actions'

type Orden = {
  id: string
  numero_orden: string
  estado: string
  fecha_ingreso: string | null
  kilometraje: number | null
  responsable_recepcion: string
  motivo_ingreso: string
  func_luces: boolean
  func_encendido: boolean
  func_bocina: boolean
  func_alarma: boolean
  func_guiñadores: boolean
  llaves: string
  controles: string
  accesorio_alfombra: boolean
  accesorio_retrovisores: boolean
  accesorio_herramientas: boolean
  accesorio_cargador: boolean
  obs_accesorios_1: string
  obs_accesorios_2: string
  obs_generales_1: string
  obs_generales_2: string
  clientes: { nombre: string; apellido: string; telefono: string } | null
  vehiculos: { marca: string; modelo: string; anio: number; placa: string; numero_chasis: string } | null
}

export function RecepcionVehiculo({ orden }: { orden: Orden }) {
  const router = useRouter()
  const [guardando, setGuardando] = useState(false)

  const [campos, setCampos] = useState({
    responsable_recepcion: orden.responsable_recepcion,
    motivo_ingreso: orden.motivo_ingreso,
    kilometraje: orden.kilometraje?.toString() ?? '',
    func_luces: orden.func_luces,
    func_encendido: orden.func_encendido,
    func_bocina: orden.func_bocina,
    func_alarma: orden.func_alarma,
    func_guiñadores: orden.func_guiñadores,
    llaves: orden.llaves,
    controles: orden.controles,
    accesorio_alfombra: orden.accesorio_alfombra,
    accesorio_retrovisores: orden.accesorio_retrovisores,
    accesorio_herramientas: orden.accesorio_herramientas,
    accesorio_cargador: orden.accesorio_cargador,
    obs_accesorios_1: orden.obs_accesorios_1,
    obs_accesorios_2: orden.obs_accesorios_2,
    obs_generales_1: orden.obs_generales_1,
    obs_generales_2: orden.obs_generales_2,
  })

  function set(field: string, value: string | boolean) {
    setCampos(prev => ({ ...prev, [field]: value }))
  }

  async function handleGuardar() {
    setGuardando(true)
    await guardarRecepcion({
      id: orden.id,
      responsable_recepcion: campos.responsable_recepcion,
      motivo_ingreso: campos.motivo_ingreso,
      kilometraje: campos.kilometraje ? parseInt(campos.kilometraje) : null,
      func_luces: campos.func_luces,
      func_encendido: campos.func_encendido,
      func_bocina: campos.func_bocina,
      func_alarma: campos.func_alarma,
      'func_guiñadores': campos.func_guiñadores,
      llaves: campos.llaves,
      controles: campos.controles,
      accesorio_alfombra: campos.accesorio_alfombra,
      accesorio_retrovisores: campos.accesorio_retrovisores,
      accesorio_herramientas: campos.accesorio_herramientas,
      accesorio_cargador: campos.accesorio_cargador,
      obs_accesorios_1: campos.obs_accesorios_1,
      obs_accesorios_2: campos.obs_accesorios_2,
      obs_generales_1: campos.obs_generales_1,
      obs_generales_2: campos.obs_generales_2,
    })
    setGuardando(false)
  }

  const fechaHora = orden.fecha_ingreso
    ? new Date(orden.fecha_ingreso).toLocaleString('es-BO', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })
    : new Date().toLocaleString('es-BO', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">

      {/* Header con número de orden — ancho completo, fuera de las columnas */}
      <div
        style={{ backgroundColor: 'var(--color-brand-primary)' }}
        className="rounded-xl px-6 py-4 flex items-start justify-between"
      >
        <div>
          <p className="text-white text-xs uppercase tracking-wide opacity-80 mb-1">
            Taller Quantum Motors
          </p>
          <p className="text-white text-2xl font-bold">{orden.numero_orden}</p>
        </div>
        <div className="text-right">
          <p className="text-white text-xs uppercase tracking-wide opacity-80 mb-1">
            Fecha y hora
          </p>
          <p className="text-white text-sm font-medium">{fechaHora}</p>
        </div>
      </div>

      {/* Layout de dos columnas en desktop, apiladas en celular */}
      <div className="lg:flex lg:items-start lg:gap-6">

        {/* Columna izquierda: referencia (fija al scrollear en desktop) */}
        <div className="lg:w-2/5 lg:sticky lg:top-6 space-y-4">

          <Seccion titulo="Datos del Cliente">
            <Campo label="Nombre completo"
              value={orden.clientes ? `${orden.clientes.nombre} ${orden.clientes.apellido}` : ''}
              readonly />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <Campo label="Número de celular" value={orden.clientes?.telefono ?? ''} readonly />
              <Campo label="Nro de VIN" value={orden.vehiculos?.numero_chasis ?? ''} readonly />
            </div>
          </Seccion>

          <Seccion titulo="Datos del Vehículo">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <Campo label="Año" value={orden.vehiculos?.anio?.toString() ?? ''} readonly />
              <Campo label="Marca" value={orden.vehiculos?.marca ?? ''} readonly />
            </div>
            <Campo label="Modelo" value={orden.vehiculos?.modelo ?? ''} readonly />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
              <Campo label="Placa" value={orden.vehiculos?.placa ?? ''} readonly />
              <Campo
                label="Kilometraje"
                value={campos.kilometraje}
                onChange={v => set('kilometraje', v)}
                type="number"
                placeholder="Ej: 15000"
              />
            </div>
            <Campo
              label="Responsable de recepción"
              value={campos.responsable_recepcion}
              onChange={v => set('responsable_recepcion', v)}
              placeholder="Nombre del responsable"
            />
          </Seccion>

        </div>

        {/* Columna derecha: trabajo activo del mecánico */}
        <div className="lg:w-3/5 space-y-4 mt-4 lg:mt-0">

          {/* Motivo de Ingreso */}
          <Seccion titulo="Motivo de Ingreso">
            <textarea
              value={campos.motivo_ingreso}
              onChange={e => set('motivo_ingreso', e.target.value)}
              rows={3}
              style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
              className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition resize-none"
              placeholder="Describe el motivo de ingreso"
            />
          </Seccion>

          {/* Funcionamiento Básico */}
          <Seccion titulo="Funcionamiento Básico">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { key: 'func_luces', label: 'Luces' },
                { key: 'func_alarma', label: 'Alarma' },
                { key: 'func_encendido', label: 'Encendido' },
                { key: 'func_guiñadores', label: 'Guiñadores' },
                { key: 'func_bocina', label: 'Bocina' },
              ].map(item => (
                <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={campos[item.key as keyof typeof campos] as boolean}
                    onChange={e => set(item.key, e.target.checked)}
                    className="w-4 h-4 accent-green-700"
                  />
                  <span style={{ color: 'var(--color-brand-dark)' }} className="text-sm">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </Seccion>

          {/* Accesorios Entregados */}
          <Seccion titulo="Accesorios Entregados">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Llaves */}
              <div>
                <p style={{ color: 'var(--color-brand-primary)' }} className="text-xs font-medium mb-2">
                  Llaves:
                </p>
                {['ninguna', '1 llave', '2 llaves'].map(op => (
                  <label key={op} className="flex items-center gap-2 mb-2 cursor-pointer">
                    <input
                      type="radio"
                      name="llaves"
                      value={op}
                      checked={campos.llaves === op}
                      onChange={() => set('llaves', op)}
                      className="accent-green-700"
                    />
                    <span style={{ color: 'var(--color-brand-dark)' }} className="text-sm capitalize">
                      {op.charAt(0).toUpperCase() + op.slice(1)}
                    </span>
                  </label>
                ))}
              </div>

              {/* Accesorios checkboxes */}
              <div className="space-y-2">
                {[
                  { key: 'accesorio_alfombra', label: 'Alfombra' },
                  { key: 'accesorio_retrovisores', label: 'Retrovisores' },
                  { key: 'accesorio_herramientas', label: 'Est. Herramientas' },
                  { key: 'accesorio_cargador', label: 'Cargador' },
                ].map(item => (
                  <label key={item.key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={campos[item.key as keyof typeof campos] as boolean}
                      onChange={e => set(item.key, e.target.checked)}
                      className="w-4 h-4 accent-green-700"
                    />
                    <span style={{ color: 'var(--color-brand-dark)' }} className="text-sm">
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Controles */}
            <div className="mt-2">
              <p style={{ color: 'var(--color-brand-primary)' }} className="text-xs font-medium mb-2">
                Controles:
              </p>
              <div className="flex gap-6">
                {['ninguno', '1 control', '2 controles'].map(op => (
                  <label key={op} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="controles"
                      value={op}
                      checked={campos.controles === op}
                      onChange={() => set('controles', op)}
                      className="accent-green-700"
                    />
                    <span style={{ color: 'var(--color-brand-dark)' }} className="text-sm capitalize">
                      {op.charAt(0).toUpperCase() + op.slice(1)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Observaciones de accesorios */}
            <div className="mt-3 space-y-2">
              <p style={{ color: 'var(--color-brand-primary)' }} className="text-xs font-medium">
                Observaciones de accesorios:
              </p>
              <Campo label="" value={campos.obs_accesorios_1}
                onChange={v => set('obs_accesorios_1', v)}
                placeholder="Accesorio / observación adicional 1" />
              <Campo label="" value={campos.obs_accesorios_2}
                onChange={v => set('obs_accesorios_2', v)}
                placeholder="Accesorio / observación adicional 2" />
            </div>
          </Seccion>

          {/* Observaciones Generales */}
          <Seccion titulo="Observaciones Generales">
            <Campo label="" value={campos.obs_generales_1}
              onChange={v => set('obs_generales_1', v)}
              placeholder="Observación adicional 1" />
            <Campo label="" value={campos.obs_generales_2}
              onChange={v => set('obs_generales_2', v)}
              placeholder="Observación adicional 2" />
          </Seccion>

          {/* Firma — pendiente */}
          <Seccion titulo="Firma del Cliente">
            <div
              style={{
                backgroundColor: 'var(--color-brand-bg)',
                borderColor: 'var(--color-brand-border)',
              }}
              className="border rounded-lg px-4 py-6 text-center"
            >
              <p style={{ color: 'var(--color-brand-muted)' }} className="text-sm">
                Firma digital — pendiente de implementación
              </p>
            </div>
          </Seccion>

          {/* Aviso */}
          <div
            style={{ backgroundColor: '#fffbeb', borderColor: '#fbbf24' }}
            className="border rounded-xl px-5 py-4"
          >
            <p style={{ color: '#92400e' }} className="text-xs font-medium mb-1">
              Aviso Importante
            </p>
            <p style={{ color: '#78350f' }} className="text-xs">
              Al dejar el vehículo, el cliente autoriza que el mismo pueda ser utilizado
              para realizar pruebas de manejo con el fin de verificar las fallas reportadas
              y las soluciones implementadas. El informe técnico junto con la cotización
              será enviado al número registrado.
            </p>
          </div>

          {/* Botones */}
          <div className="flex flex-col sm:flex-row gap-3 pb-6">
            <button
              onClick={handleGuardar}
              disabled={guardando}
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
              className="flex-1 rounded-lg text-white text-sm font-medium py-3 hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
            >
              {guardando ? 'Guardando...' : 'Guardar recepción'}
            </button>
            <button
              onClick={() => router.push(`/mantenimiento/ordenes/${orden.id}`)}
              style={{
                borderColor: 'var(--color-brand-primary)',
                color: 'var(--color-brand-primary)',
              }}
              className="flex-1 border rounded-lg text-sm font-medium py-3 hover:opacity-70 transition cursor-pointer"
            >
              Ir a Orden de trabajo →
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

// Componentes auxiliares
function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-brand-panel)',
        borderColor: 'var(--color-brand-border)',
      }}
      className="border rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3 border-b" style={{ borderColor: 'var(--color-brand-border)' }}>
        <p style={{ color: 'var(--color-brand-primary)' }} className="text-sm font-medium">
          {titulo}
        </p>
      </div>
      <div className="px-5 py-4 space-y-3">
        {children}
      </div>
    </div>
  )
}

function Campo({
  label, value, onChange, placeholder, readonly, type = 'text',
}: {
  label: string
  value: string
  onChange?: (val: string) => void
  placeholder?: string
  readonly?: boolean
  type?: string
}) {
  return (
    <div>
      {label && (
        <label style={{ color: 'var(--color-brand-muted)' }} className="block text-xs mb-1">
          {label}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={e => onChange?.(e.target.value)}
        readOnly={readonly}
        placeholder={placeholder}
        style={{
          borderColor: 'var(--color-brand-border)',
          color: 'var(--color-brand-dark)',
          backgroundColor: readonly ? 'var(--color-brand-bg)' : 'white',
        }}
        className="w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
      />
    </div>
  )
}