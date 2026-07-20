import { createClient } from '@/lib/supabase/server'
import { submitAgendamiento } from './actions'

export default async function AgendarPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  if (!token) {
    return <PaginaError mensaje="Este link no es válido. Contactá al taller para recibir un nuevo link de agendamiento." />
  }

  const supabase = await createClient()

  // Validamos que el token existe, no está usado y no expiró
  const { data, error } = await supabase
    .from('tokens_agendamiento')
    .select('id, expira_at, usado')
    .eq('token', token)
    .single()

  if (error || !data) {
    return <PaginaError mensaje="Este link no es válido. Contactá al taller para recibir un nuevo link de agendamiento." />
  }

  if (data.usado) {
    return <PaginaError mensaje="Este link ya fue utilizado. Si necesitás agendar otro servicio, contactá al taller." />
  }

  if (new Date(data.expira_at) < new Date()) {
    return <PaginaError mensaje="Este link expiró. Contactá al taller para recibir un nuevo link." />
  }

  return (
    <div
      style={{ backgroundColor: 'var(--color-brand-bg)' }}
      className="min-h-screen flex items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-md">

        {/* Marca */}
        <div className="mb-8 text-center">
          <div
            style={{ backgroundColor: 'var(--color-brand-primary)' }}
            className="w-10 h-10 rounded-xl mx-auto mb-4 flex items-center justify-center"
          >
            <span className="text-white font-bold text-lg">Q</span>
          </div>
          <h1
            style={{ color: 'var(--color-brand-dark)' }}
            className="text-xl font-semibold tracking-tight"
          >
            Quantum Motors
          </h1>
          <p
            style={{ color: 'var(--color-brand-muted)' }}
            className="mt-1 text-sm"
          >
            Agendamiento de mantenimiento
          </p>
        </div>

        {/* Tarjeta */}
        <div
          style={{
            backgroundColor: 'var(--color-brand-panel)',
            borderColor: 'var(--color-brand-border)',
          }}
          className="border rounded-2xl px-8 py-8 shadow-sm"
        >
          <p
            style={{ color: 'var(--color-brand-muted)' }}
            className="text-sm mb-6"
          >
            Completa el formulario para agendar tu servicio de mantenimiento.
          </p>

          <form action={submitAgendamiento} className="space-y-4">
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="token_id" value={data.id} />

            {/* VIN */}
            <div>
              <label
                htmlFor="vin"
                style={{ color: 'var(--color-brand-dark)' }}
                className="block text-sm font-medium mb-1.5"
              >
                Número de chasis (VIN)
              </label>
              <input
                id="vin"
                name="vin"
                type="text"
                required
                style={{
                  borderColor: 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent transition uppercase"
                placeholder="Ej: 1HGBH41JXMN109186"
              />
              <p
                style={{ color: 'var(--color-brand-muted)' }}
                className="text-xs mt-1"
              >
                Lo encuentras en los documentos del vehículo
              </p>
            </div>

            {/* Fecha */}
            <div>
              <label
                htmlFor="fecha_deseada"
                style={{ color: 'var(--color-brand-dark)' }}
                className="block text-sm font-medium mb-1.5"
              >
                ¿Que día quieres traer tu vehículo?
              </label>
              <input
                id="fecha_deseada"
                name="fecha_deseada"
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                style={{
                  borderColor: 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent transition"
              />
            </div>

            {/* Motivo */}
            <div>
              <label
                htmlFor="motivo"
                style={{ color: 'var(--color-brand-dark)' }}
                className="block text-sm font-medium mb-1.5"
              >
                ¿Qué servicio necesitas?
              </label>
              <textarea
                id="motivo"
                name="motivo"
                required
                rows={3}
                style={{
                  borderColor: 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent transition resize-none"
                placeholder="Ej: Cambio de aceite, revisión de frenos..."
              />
            </div>

            <button
              type="submit"
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
              className="w-full rounded-lg text-white text-sm font-medium py-2.5 hover:opacity-90 active:opacity-80 transition mt-2 cursor-pointer"
            >
              Confirmar agendamiento
            </button>
          </form>
        </div>

        <p
          style={{ color: 'var(--color-brand-muted)' }}
          className="mt-6 text-center text-xs"
        >
          ¿Problemas con el link? Contactá al taller directamente.
        </p>

      </div>
    </div>
  )
}

function PaginaError({ mensaje }: { mensaje: string }) {
  return (
    <div
      style={{ backgroundColor: 'var(--color-brand-bg)' }}
      className="min-h-screen flex items-center justify-center px-4"
    >
      <div className="w-full max-w-sm text-center">
        <div
          style={{ backgroundColor: 'var(--color-brand-primary)' }}
          className="w-10 h-10 rounded-xl mx-auto mb-6 flex items-center justify-center"
        >
          <span className="text-white font-bold text-lg">Q</span>
        </div>
        <p
          style={{ color: 'var(--color-brand-dark)' }}
          className="text-sm"
        >
          {mensaje}
        </p>
      </div>
    </div>
  )
}