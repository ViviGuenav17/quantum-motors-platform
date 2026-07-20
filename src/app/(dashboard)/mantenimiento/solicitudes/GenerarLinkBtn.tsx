'use client'

import { useState } from 'react'
import { generarTokenAgendamiento } from './actions'

export function GenerarLinkBtn() {
  const [link, setLink] = useState<string | null>(null)
  const [copiado, setCopiado] = useState(false)
  const [cargando, setCargando] = useState(false)

  async function handleGenerar() {
    setCargando(true)
    const resultado = await generarTokenAgendamiento()
    if (resultado.token) {
      const url = `${window.location.origin}/agendar?token=${resultado.token}`
      setLink(url)
    }
    setCargando(false)
  }

  async function handleCopiar() {
    if (!link) return
    await navigator.clipboard.writeText(link)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={handleGenerar}
        disabled={cargando}
        style={{ backgroundColor: 'var(--color-brand-primary)' }}
        className="self-end rounded-lg text-white text-sm font-medium px-4 py-2 hover:opacity-90 active:opacity-80 transition disabled:opacity-50 cursor-pointer"
      >
        {cargando ? 'Generando...' : 'Generar link de agendamiento'}
      </button>

      {link && (
        <div
          style={{
            backgroundColor: 'var(--color-brand-panel)',
            borderColor: 'var(--color-brand-border)',
          }}
          className="border rounded-xl px-4 py-3 flex items-center justify-between gap-4"
        >
          <p
            style={{ color: 'var(--color-brand-muted)' }}
            className="text-xs truncate flex-1"
          >
            {link}
          </p>
          <button
            onClick={handleCopiar}
            style={{
              color: copiado ? 'var(--color-brand-primary)' : 'var(--color-brand-muted)',
            }}
            className="text-xs font-medium whitespace-nowrap hover:opacity-70 transition"
          >
            {copiado ? '¡Copiado!' : 'Copiar link'}
          </button>
        </div>
      )}
    </div>
  )
}