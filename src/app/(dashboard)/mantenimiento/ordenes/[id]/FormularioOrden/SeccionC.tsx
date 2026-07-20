'use client'

import { useState, useEffect } from 'react'
import { agregarTrabajo } from '../../actions'

type Componente = { id: string; nombre: string }
type Sistema = { id: string; nombre: string; componentes: Componente[] }
type Trabajo = {
  id: string
  descripcion: string
  tipo_intervencion: string
  estado: string
  componente_id: string
  accion_realizada?: string | null
  pieza_instalada?: string | null
  notas_adicionales?: string | null
  cantidad?: number | null
  tipo_item?: string | null
  precio_unitario?: number | null
  costo_total?: number | null
  cobro_cliente?: number | null
  componentes: { nombre: string; sistemas: { nombre: string } | null } | null
}

type Props = {
  mantenimientoId: string
  sistemas: Sistema[]
  trabajos: Trabajo[]
}

const PASOS = ['Sistema y componente', 'Diagnóstico', 'Acción']
const TIPOS = ['preventivo', 'correctivo', 'reemplazo']
const TIPOS_ITEM = ['Servicio', 'Autoparte', 'Parte']

// Síntomas comunes por sistema. Clave = nombre del sistema en minúsculas.
// Cuando tengas la lista completa para los demás sistemas, se agrega aquí
// (o se migra a una tabla en Supabase sin tocar el resto del componente).
const DIAGNOSTICOS_POR_SISTEMA: Record<string, string[]> = {
  frenos: [
    'Suciedad acumulada',
    'Ruido al frenar — chirrido / rechinido',
    'Vibración al frenar — disco y calibrador',
    'Pedal esponjoso — posible aire en circuito',
    'Tirón lateral al frenar — desgaste desigual',
    'No frena',
  ],
  'suspensión': [
    'Fuga de aceite visible',
    'Golpeteo al pasar obstáculos',
    'Rebote excesivo — pérdida de amortiguación',
    'Vibración al conducir — revisar balanceo y amortiguadores',
    'Desgaste de caucho — bujes y capuchones',
    'Ruido de golpe en baches — amortiguador o buje',
    'Desvío de trayectoria — revisar geometría',
  ],
  'dirección': [
    'Zumbido a velocidad constante — rodamiento desgastado',
    'Desregulado',
    'Recalentamiento — lubricación insuficiente',
    'Tirón al conducir — revisar alineación y rótulas',
    'Volante descentrado — alineación necesaria',
    'Ruido al girar — revisar columna y cremallera',
  ],
  corona: [
    'Filtración de aceite por retén trasero',
    'Fuga hacia freno — contaminación de pastilla',
    'Ruido en transmisión',
    'Vibración al acelerar',
    'Dañado',
    'Fuga de aceite',
  ],
  'eléctrico': [
    'No inicia carga',
    'Carga lenta — potencia limitada por temperatura',
    'Error de comunicación CAN con BMS',
    'Sobrecalentamiento — falla interna de IGBT',
    'Actualización',
    'Pieza no funciona',
    'Sensor defectuoso',
    'Corto circuito — fusible quemado',
    'Falla con código',
  ],
  'batería': [
    'Baja autonomía',
    'Desbalance de celdas',
    'Temperatura anormal',
    'SOH < 80% — degradación avanzada',
    'Degradación acelerada — SOH < 80%',
    'Carga incompleta',
    'Autonomía reducida',
  ],
  'carrocería': [
    'Filtración de agua — sello deteriorado',
    'Silicona agrietada / separada',
    'Sin silicona',
    'Desgaste por uso',
    'Oxidación — revisar sellados y chapas',
    'Filtración de agua — gomas y silicona',
  ],
  puertas: [
    'Bisagra sin lubricación — chirría al abrir',
    'Ajuste de puerta incorrecto — cierre deficiente',
    'Puerta no cierra bien',
    'Ruido de puerta',
  ],
  // 'neumáticos' pendiente — usa el fallback genérico hasta que llegue la lista.
}

const DIAGNOSTICOS_GENERICOS = [
  'Suciedad acumulada',
  'Ruido anormal',
  'Vibración',
  'Fuga o fisura visible',
  'Desgaste evidente',
  'No funciona',
]

function obtenerDiagnosticos(nombreSistema: string | undefined): string[] {
  if (!nombreSistema) return DIAGNOSTICOS_GENERICOS
  return DIAGNOSTICOS_POR_SISTEMA[nombreSistema.toLowerCase()] ?? DIAGNOSTICOS_GENERICOS
}

// Acciones realizadas comunes, según la combinación sistema::componente.
// Clave = `${nombreSistema}::${nombreComponente}` en minúsculas.
// Solo cubre los componentes de ejemplo recibidos hasta ahora; para el resto
// se usa ACCIONES_GENERICAS. Ojo: si un componente se llama igual en dos
// sistemas distintos (ej. "Mantenimiento general"), la clave incluye el
// sistema para evitar choques.
const ACCIONES_POR_COMPONENTE: Record<string, string[]> = {
  'suspensión::buje de brazo': [
    'Reemplazo de buje',
    'Prensado y alineado',
    'Alineación y balanceo',
    'Solo inspección visual',
    'Ajuste de componente',
    'Reemplazo de componente',
  ],
  'frenos::limpieza de frenos': [
    'Lijado de disco/pastilla y limpieza de mordaza',
    'Diagnóstico general del sistema',
    'Revisión preventiva',
    'Prueba de frenado',
    'Cambio de pieza completo',
  ],
  'dirección::rodamiento delantero': [
    'Reemplazo de rodamiento',
    'Enrasado de rodamiento',
    'Alineación de precisión',
    'Solo inspección visual',
    'Diagnóstico electrónico',
    'Reemplazo de componente',
  ],
  'corona::retén de corona': [
    'Reemplazo de retenes de nido',
    'Reemplazo de retén izquierdo',
    'Aumento de retén izquierdo',
    'Diagnóstico de ruidos en transmisión',
    'Solo inspección visual',
    'Reemplazo de componente',
    'Cambio de aceite',
  ],
  'eléctrico::motor eléctrico': [
    'Diagnóstico de fases y parámetros',
    'Revisión/regulado de potencia',
    'Reemplazo de motor',
    'Reemplazo de rotor',
    'Reemplazo de sensor hall',
    'Limpieza de humedad',
    'Reemplazo de ventilador',
    'Diagnóstico',
    'Reemplazo de componente',
    'Reparación de cableado',
    'Limpieza de contactos',
    'Calibración electrónica',
    'Arreglo de pieza',
  ],
  'batería::batería principal': [
    'Ajuste de cableado principal',
    'Revisión de balanceo de celdas',
    'Reemplazo de módulo BMS',
    'Reemplazo de pack completo',
    'Acondicionamiento de batería (ciclos)',
    'Cambio de batería de plomo a litio',
    'Diagnóstico BMS',
    'Reemplazo de módulo de batería',
    'Balanceo de celdas',
    'Reemplazo de batería completa',
    'Solo inspección',
  ],
  'carrocería::aplicación de silicona': [
    'Aplicación de silicona completo',
    'Aplicación de silicona parcial',
    'Limpieza y retiro de silicona antigua',
    'Aplicación de silicona a piso',
    'Solo inspección visual',
    'Aplicación de sellante',
    'Reparación y pintura',
    'Reemplazo',
  ],
  'puertas::mantenimiento general': [
    'Lubricación de bisagras y mecanismos',
    'Alineado de puerta',
    'Inspección general de puertas',
    'Lubricación, limpieza y ajuste',
    'Reemplazo de componente',
  ],
  'neumáticos::delantero izquierdo': [
    'Reemplazo de neumático',
    'Parche interno',
    'Inflado y verificación de presión',
    'Rotación de neumáticos',
    'Inflado a presión correcta',
    'Calibración TPMS',
    'Balanceo de rueda',
  ],
}

const ACCIONES_GENERICAS = [
  'Solo inspección visual',
  'Ajuste de componente',
  'Reemplazo de componente',
  'Diagnóstico general del sistema',
]

function obtenerAcciones(nombreSistema: string | undefined, nombreComponente: string | undefined): string[] {
  if (!nombreSistema || !nombreComponente) return ACCIONES_GENERICAS
  const clave = `${nombreSistema.toLowerCase()}::${nombreComponente.toLowerCase()}`
  return ACCIONES_POR_COMPONENTE[clave] ?? ACCIONES_GENERICAS
}

export function SeccionC({ mantenimientoId, sistemas, trabajos }: Props) {
  const [paso, setPaso] = useState(0)
  const [sistemaId, setSistemaId] = useState('')
  const [componenteId, setComponenteId] = useState('')
  const [tipoIntervencion, setTipoIntervencion] = useState('preventivo')
  const [diagnosticosSeleccionados, setDiagnosticosSeleccionados] = useState<string[]>([])
  const [mostrarOtroDiagnostico, setMostrarOtroDiagnostico] = useState(false)
  const [otroDiagnostico, setOtroDiagnostico] = useState('')
  const [accionRealizada, setAccionRealizada] = useState('')
  const [piezaInstalada, setPiezaInstalada] = useState('')
  const [notasAdicionales, setNotasAdicionales] = useState('')
  const [cantidad, setCantidad] = useState('1')
  const [tipoItem, setTipoItem] = useState('')
  const [precioUnitario, setPrecioUnitario] = useState('')
  const [cobroCliente, setCobroCliente] = useState('')
  const [cobroClienteEditado, setCobroClienteEditado] = useState(false)
  const [listaTrab, setListaTrab] = useState<Trabajo[]>(trabajos)
  const [guardando, setGuardando] = useState(false)

  // Costo total = cantidad × precio unitario (igual al cálculo generado en la BD).
  const costoTotalCalculado =
    (parseFloat(cantidad) || 0) * (parseFloat(precioUnitario) || 0)

  // El cobro al cliente sigue al costo total mientras el usuario no lo edite
  // a mano (para reflejar descuentos o coberturas de garantía, como en el
  // ejemplo de "Rodamiento 32004 ... cobro cliente 0,00").
  useEffect(() => {
    if (!cobroClienteEditado) {
      setCobroCliente(costoTotalCalculado ? costoTotalCalculado.toFixed(2) : '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cantidad, precioUnitario, cobroClienteEditado])

  const sistemasSeguro = Array.isArray(sistemas) ? sistemas.map(s => ({
  ...s,
  componentes: Array.isArray(s.componentes) ? s.componentes : []
})) : []

const sistemaSeleccionado = sistemasSeguro.find((s) => s.id === sistemaId)
const componenteSeleccionado = sistemaSeleccionado?.componentes.find(
  (c: Componente) => c.id === componenteId
)

  const opcionesDiagnostico = obtenerDiagnosticos(sistemaSeleccionado?.nombre)
  const opcionesAccion = obtenerAcciones(sistemaSeleccionado?.nombre, componenteSeleccionado?.nombre)

  // Descripción final que se guarda en `descripcion`: síntomas marcados + texto libre de "Otro".
  const descripcionFinal = [
    ...diagnosticosSeleccionados,
    ...(otroDiagnostico.trim() ? [otroDiagnostico.trim()] : []),
  ].join(', ')

  function resetWizard() {
    setPaso(0)
    setSistemaId('')
    setComponenteId('')
    setTipoIntervencion('preventivo')
    setDiagnosticosSeleccionados([])
    setMostrarOtroDiagnostico(false)
    setOtroDiagnostico('')
    setAccionRealizada('')
    setPiezaInstalada('')
    setNotasAdicionales('')
    setCantidad('1')
    setTipoItem('')
    setPrecioUnitario('')
    setCobroCliente('')
    setCobroClienteEditado(false)
  }

  // Al cambiar de sistema, limpiamos componente, diagnósticos y acción
  // (todos dependen del sistema/componente elegido).
  function handleSistema(id: string) {
    setSistemaId(id)
    setComponenteId('')
    setDiagnosticosSeleccionados([])
    setMostrarOtroDiagnostico(false)
    setOtroDiagnostico('')
    setAccionRealizada('')
  }

  // Al cambiar de componente dentro del mismo sistema, la lista de acciones cambia.
  function handleComponente(id: string) {
    setComponenteId(id)
    setAccionRealizada('')
  }

  function handleCobroClienteChange(value: string) {
    setCobroCliente(value)
    setCobroClienteEditado(true)
  }

  function toggleDiagnostico(sintoma: string) {
    setDiagnosticosSeleccionados((prev) =>
      prev.includes(sintoma) ? prev.filter((s) => s !== sintoma) : [...prev, sintoma]
    )
  }

  const puedeAvanzar =
    (paso === 0 && sistemaId !== '' && componenteId !== '') ||
    paso === 1 // Diagnóstico es opcional, siempre se puede continuar

  const puedeConfirmar = accionRealizada !== '' && tipoItem !== '' && !guardando

  async function handleAgregar() {
    if (!componenteId || !accionRealizada || !tipoItem) return
    setGuardando(true)

    const cantidadNum = parseFloat(cantidad) || 1
    const precioNum = precioUnitario.trim() ? parseFloat(precioUnitario) : null
    const cobroNum = cobroCliente.trim() ? parseFloat(cobroCliente) : null

    const resultado = await agregarTrabajo({
      mantenimiento_id: mantenimientoId,
      componente_id: componenteId,
      descripcion: descripcionFinal,
      tipo_intervencion: tipoIntervencion,
      accion_realizada: accionRealizada,
      pieza_instalada: piezaInstalada.trim() || null,
      notas_adicionales: notasAdicionales.trim() || null,
      cantidad: cantidadNum,
      tipo_item: tipoItem,
      precio_unitario: precioNum,
      cobro_cliente: cobroNum,
    })

    if (resultado.ok) {
      setListaTrab((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          descripcion: descripcionFinal,
          tipo_intervencion: tipoIntervencion,
          estado: 'pendiente',
          componente_id: componenteId,
          accion_realizada: accionRealizada,
          pieza_instalada: piezaInstalada.trim() || null,
          notas_adicionales: notasAdicionales.trim() || null,
          cantidad: cantidadNum,
          tipo_item: tipoItem,
          precio_unitario: precioNum,
          costo_total: precioNum !== null ? cantidadNum * precioNum : null,
          cobro_cliente: cobroNum,
          componentes: {
            nombre: componenteSeleccionado?.nombre ?? '—',
            sistemas: { nombre: sistemaSeleccionado?.nombre ?? '—' },
          },
        },
      ])
      resetWizard()
    }
    setGuardando(false)
  }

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
        <span className="text-white text-sm font-bold">C</span>
        <span className="text-white text-sm font-medium uppercase tracking-wide">
          Registro de Trabajos — Wizard Interactivo
        </span>
      </div>

      <div className="px-6 py-5">
        {/* Barra de progreso */}
        <div className="flex items-center mb-6">
          {PASOS.map((nombre, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2">
                <div
                  style={{
                    backgroundColor: i <= paso
                      ? 'var(--color-brand-primary)'
                      : 'var(--color-brand-border)',
                    color: i <= paso ? 'white' : 'var(--color-brand-muted)',
                  }}
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                >
                  {i < paso ? '✓' : i + 1}
                </div>
                <span
                  style={{
                    color: i === paso
                      ? 'var(--color-brand-dark)'
                      : 'var(--color-brand-muted)',
                    fontWeight: i === paso ? 500 : 400,
                  }}
                  className="text-xs whitespace-nowrap"
                >
                  {nombre}
                </span>
              </div>
              {i < PASOS.length - 1 && (
                <div
                  style={{ backgroundColor: 'var(--color-brand-border)' }}
                  className="h-px flex-1 mx-3"
                />
              )}
            </div>
          ))}
        </div>

        {/* Chips de selección actual */}
        {(sistemaId || componenteId) && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span
              style={{ color: 'var(--color-brand-muted)' }}
              className="text-xs uppercase tracking-wide"
            >
              Selección:
            </span>
            {sistemaSeleccionado && (
              <span
                style={{
                  backgroundColor: '#f0f7ee',
                  color: 'var(--color-brand-primary)',
                  borderColor: 'var(--color-brand-primary)',
                }}
                className="border text-xs px-2 py-1 rounded-full font-medium"
              >
                {sistemaSeleccionado.nombre.toUpperCase()}
              </span>
            )}
            {componenteSeleccionado && (
              <span
                style={{
                  backgroundColor: '#f0f7ee',
                  color: 'var(--color-brand-primary)',
                  borderColor: 'var(--color-brand-primary)',
                }}
                className="border text-xs px-2 py-1 rounded-full font-medium"
              >
                {componenteSeleccionado.nombre}
              </span>
            )}
            {tipoIntervencion && (
              <span
                style={{
                  backgroundColor: 'var(--color-brand-bg)',
                  color: 'var(--color-brand-muted)',
                  borderColor: 'var(--color-brand-border)',
                }}
                className="border text-xs px-2 py-1 rounded-full"
              >
                {tipoIntervencion.charAt(0).toUpperCase() + tipoIntervencion.slice(1)}
              </span>
            )}
            {diagnosticosSeleccionados.map((sintoma) => (
              <span
                key={sintoma}
                style={{
                  backgroundColor: '#fff4e5',
                  color: '#b45309',
                  borderColor: '#f59e0b',
                }}
                className="border text-xs px-2 py-1 rounded-full font-medium"
              >
                {sintoma}
              </span>
            ))}
          </div>
        )}

        {/* PASO 0 — Sistema y componente */}
        {paso === 0 && (
          <div className="space-y-5">
            <div className="mb-1">
              <p style={{ color: 'var(--color-brand-dark)' }} className="text-sm font-semibold">
                ¿Qué sistema y componente se intervino?
              </p>
              <p style={{ color: 'var(--color-brand-muted)' }} className="text-xs mt-0.5">
                Seleccione el sistema, el componente afectado y el tipo de intervención realizada.
              </p>
            </div>

            {/* Nivel 1: Sistema */}
            <div>
              <p
                style={{ color: 'var(--color-brand-dark)' }}
                className="text-xs font-medium uppercase tracking-wide mb-3"
              >
                1 Sistema
              </p>
              <div className="flex flex-wrap gap-2">
                {sistemasSeguro.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSistema(s.id)}
                    style={{
                      borderColor: sistemaId === s.id
                        ? 'var(--color-brand-primary)'
                        : 'var(--color-brand-border)',
                      backgroundColor: sistemaId === s.id ? '#f0f7ee' : 'white',
                      color: sistemaId === s.id
                        ? 'var(--color-brand-primary)'
                        : 'var(--color-brand-muted)',
                    }}
                    className="border rounded-full px-3 py-1.5 text-xs font-medium transition cursor-pointer"
                  >
                    {s.nombre.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Nivel 2: Componente — solo aparece si hay sistema seleccionado */}
            {sistemaSeleccionado && (
              <div>
                <p
                  style={{ color: 'var(--color-brand-dark)' }}
                  className="text-xs font-medium uppercase tracking-wide mb-3"
                >
                  2 Componente
                </p>
                <div className="flex flex-wrap gap-2">
                  {sistemaSeleccionado.componentes.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleComponente(c.id)}
                      style={{
                        borderColor: componenteId === c.id
                          ? 'var(--color-brand-primary)'
                          : 'var(--color-brand-border)',
                        backgroundColor: componenteId === c.id ? '#f0f7ee' : 'white',
                        color: componenteId === c.id
                          ? 'var(--color-brand-primary)'
                          : 'var(--color-brand-muted)',
                      }}
                      className="border rounded-full px-3 py-1.5 text-xs transition cursor-pointer"
                    >
                      {c.nombre}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tipo de intervención */}
            <div>
              <p
                style={{ color: 'var(--color-brand-dark)' }}
                className="text-xs font-medium uppercase tracking-wide mb-1.5"
              >
                3 Tipo de Intervención
              </p>
              <select
                value={tipoIntervencion}
                onChange={(e) => setTipoIntervencion(e.target.value)}
                style={{
                  borderColor: 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="w-full sm:w-64 rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
              >
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* PASO 1 — Diagnóstico (checklist de síntomas comunes según el sistema) */}
        {paso === 1 && (
          <div>
            <div className="mb-4">
              <p style={{ color: 'var(--color-brand-dark)' }} className="text-sm font-semibold">
                ¿Qué se intervino? / ¿Qué se encontró?
              </p>
              <p style={{ color: 'var(--color-brand-muted)' }} className="text-xs mt-0.5">
                Selecciona todas las opciones que apliquen. (opcional, multi-selección)
              </p>
            </div>

            <div className="space-y-2">
              {opcionesDiagnostico.map((sintoma) => {
                const marcado = diagnosticosSeleccionados.includes(sintoma)
                return (
                  <label
                    key={sintoma}
                    style={{
                      backgroundColor: marcado ? '#f0f7ee' : 'var(--color-brand-bg)',
                      borderColor: marcado ? 'var(--color-brand-primary)' : 'var(--color-brand-border)',
                      color: 'var(--color-brand-dark)',
                    }}
                    className="border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={marcado}
                      onChange={() => toggleDiagnostico(sintoma)}
                      className="w-4 h-4 accent-green-700"
                    />
                    <span className="text-sm">{sintoma}</span>
                  </label>
                )
              })}

              {/* Opción "Otro" con texto libre */}
              <label
                style={{
                  backgroundColor: mostrarOtroDiagnostico ? '#f0f7ee' : 'var(--color-brand-bg)',
                  borderColor: mostrarOtroDiagnostico ? 'var(--color-brand-primary)' : 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer transition"
              >
                <input
                  type="checkbox"
                  checked={mostrarOtroDiagnostico}
                  onChange={() => {
                    setMostrarOtroDiagnostico((prev) => !prev)
                    if (mostrarOtroDiagnostico) setOtroDiagnostico('')
                  }}
                  className="w-4 h-4 accent-green-700"
                />
                <span className="text-sm">Otro (especificar)</span>
              </label>

              {mostrarOtroDiagnostico && (
                <input
                  type="text"
                  value={otroDiagnostico}
                  onChange={(e) => setOtroDiagnostico(e.target.value)}
                  placeholder="Describe lo encontrado..."
                  style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                  className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
                  autoFocus
                />
              )}
            </div>
          </div>
        )}

        {/* PASO 2 — Acción realizada */}
        {paso === 2 && (
          <div className="space-y-5">
            <div className="mb-1">
              <p style={{ color: 'var(--color-brand-dark)' }} className="text-sm font-semibold">
                ¿Qué acción se realizó?
              </p>
              <p style={{ color: 'var(--color-brand-muted)' }} className="text-xs mt-0.5">
                Indique la acción, la pieza utilizada (si aplica) y notas adicionales.
              </p>
            </div>

            <div>
              <p
                style={{ color: 'var(--color-brand-dark)' }}
                className="text-xs font-medium uppercase tracking-wide mb-1.5"
              >
                1 Acción realizada
              </p>
              <select
                value={accionRealizada}
                onChange={(e) => setAccionRealizada(e.target.value)}
                style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
              >
                <option value="">— Seleccionar acción —</option>
                {opcionesAccion.map((accion) => (
                  <option key={accion} value={accion}>
                    {accion}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p
                style={{ color: 'var(--color-brand-dark)' }}
                className="text-xs font-medium uppercase tracking-wide mb-1.5"
              >
                2 Pieza instalada <span className="normal-case font-normal">(opcional)</span>
              </p>
              <input
                type="text"
                value={piezaInstalada}
                onChange={(e) => setPiezaInstalada(e.target.value)}
                placeholder="Ej: Faderpa, Boma de Embriague..."
                style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
              />
            </div>

            <div>
              <p
                style={{ color: 'var(--color-brand-dark)' }}
                className="text-xs font-medium uppercase tracking-wide mb-1.5"
              >
                3 Notas adicionales <span className="normal-case font-normal">(opcional)</span>
              </p>
              <textarea
                value={notasAdicionales}
                onChange={(e) => setNotasAdicionales(e.target.value)}
                rows={3}
                placeholder="Condición especial, próxima revisión, referencia adicional..."
                style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition resize-none"
              />
            </div>

            {/* Precio — necesario para el PDF de resumen de mantenimiento */}
            <div
              style={{ borderColor: 'var(--color-brand-border)' }}
              className="border-t pt-4"
            >
              <p style={{ color: 'var(--color-brand-dark)' }} className="text-xs font-medium uppercase tracking-wide mb-3">
                4 Precio (para el PDF de resumen)
              </p>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label style={{ color: 'var(--color-brand-muted)' }} className="block text-xs mb-1">
                    Cantidad
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)}
                    style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                    className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
                  />
                </div>
                <div>
                  <label style={{ color: 'var(--color-brand-muted)' }} className="block text-xs mb-1">
                    Tipo
                  </label>
                  <select
                    value={tipoItem}
                    onChange={(e) => setTipoItem(e.target.value)}
                    style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                    className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
                  >
                    <option value="">— Elegir —</option>
                    {TIPOS_ITEM.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label style={{ color: 'var(--color-brand-muted)' }} className="block text-xs mb-1">
                    Precio unitario (Bs)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={precioUnitario}
                    onChange={(e) => setPrecioUnitario(e.target.value)}
                    placeholder="0.00"
                    style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                    className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
                  />
                </div>
                <div>
                  <label style={{ color: 'var(--color-brand-muted)' }} className="block text-xs mb-1">
                    Cobro al cliente (Bs)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={cobroCliente}
                    onChange={(e) => handleCobroClienteChange(e.target.value)}
                    placeholder="0.00"
                    style={{ borderColor: 'var(--color-brand-border)', color: 'var(--color-brand-dark)' }}
                    className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 transition"
                  />
                </div>
              </div>

              <p style={{ color: 'var(--color-brand-muted)' }} className="text-xs mt-2">
                Costo total: Bs {costoTotalCalculado.toFixed(2)}
                {' '}— "Cobro al cliente" se autocompleta igual al costo total; edítalo si hay descuento o garantía (ej. Bs 0,00).
              </p>
            </div>
          </div>
        )}

        {/* Navegación del wizard */}
        <div className="flex justify-between mt-6 pt-4 border-t"
          style={{ borderColor: 'var(--color-brand-border)' }}
        >
          <button
            onClick={() => paso > 0 ? setPaso(paso - 1) : resetWizard()}
            style={{
              color: 'var(--color-brand-muted)',
              borderColor: 'var(--color-brand-border)',
            }}
            className="border rounded-lg px-4 py-2 text-sm transition hover:opacity-70 cursor-pointer"
          >
            ← Volver
          </button>

          {paso < PASOS.length - 1 ? (
            <button
              onClick={() => setPaso(paso + 1)}
              disabled={!puedeAvanzar}
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
              className="rounded-lg text-white px-4 py-2 text-sm disabled:opacity-40 transition cursor-pointer"
            >
              Continuar →
            </button>
          ) : (
            <button
              onClick={handleAgregar}
              disabled={!puedeConfirmar}
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
              className="rounded-lg text-white px-4 py-2 text-sm disabled:opacity-40 transition cursor-pointer"
            >
              {guardando ? 'Guardando...' : 'Confirmar trabajo'}
            </button>
          )}
        </div>

        {/* Lista de trabajos registrados */}
        <div className="mt-6 border-t pt-4"
          style={{ borderColor: 'var(--color-brand-border)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <p
              style={{ color: 'var(--color-brand-dark)' }}
              className="text-xs font-medium uppercase tracking-wide"
            >
              Trabajos registrados en esta orden
            </p>
            <span
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
              className="text-white text-xs px-1.5 py-0.5 rounded-full font-medium"
            >
              {listaTrab.length}
            </span>
          </div>

          {listaTrab.length === 0 ? (
            <p
              style={{ color: 'var(--color-brand-muted)' }}
              className="text-sm text-center py-6"
            >
              Ningún trabajo registrado aún.
            </p>
          ) : (
            <div className="space-y-2">
              {listaTrab.map((t) => (
                <div
                  key={t.id}
                  style={{
                    backgroundColor: 'var(--color-brand-bg)',
                    borderColor: 'var(--color-brand-border)',
                  }}
                  className="border rounded-lg px-4 py-3"
                >
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    {t.componentes?.sistemas && (
                      <span
                        style={{
                          backgroundColor: '#f0f7ee',
                          color: 'var(--color-brand-primary)',
                        }}
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                      >
                        {t.componentes.sistemas.nombre}
                      </span>
                    )}
                    <span
                      style={{ color: 'var(--color-brand-dark)' }}
                      className="text-sm font-medium"
                    >
                      {t.componentes?.nombre ?? '—'}
                    </span>
                    <span
                      style={{ color: 'var(--color-brand-muted)' }}
                      className="text-xs"
                    >
                      · {t.tipo_intervencion}
                    </span>
                  </div>
                  {t.descripcion && (
                    <p
                      style={{ color: 'var(--color-brand-muted)' }}
                      className="text-xs"
                    >
                      Encontrado: {t.descripcion}
                    </p>
                  )}
                  {t.accion_realizada && (
                    <p
                      style={{ color: 'var(--color-brand-dark)' }}
                      className="text-xs mt-0.5"
                    >
                      Acción: {t.accion_realizada}
                      {t.pieza_instalada ? ` · Pieza: ${t.pieza_instalada}` : ''}
                    </p>
                  )}
                  {t.notas_adicionales && (
                    <p
                      style={{ color: 'var(--color-brand-muted)' }}
                      className="text-xs mt-0.5 italic"
                    >
                      {t.notas_adicionales}
                    </p>
                  )}
                  {(t.precio_unitario !== null && t.precio_unitario !== undefined) && (
                    <p
                      style={{ color: 'var(--color-brand-primary)' }}
                      className="text-xs mt-0.5 font-medium"
                    >
                      {t.cantidad ?? 1} × Bs{Number(t.precio_unitario).toFixed(2)}
                      {' '}({t.tipo_item ?? '—'}) · Cobro cliente: Bs
                      {t.cobro_cliente !== null && t.cobro_cliente !== undefined
                        ? Number(t.cobro_cliente).toFixed(2)
                        : Number(t.costo_total ?? 0).toFixed(2)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
