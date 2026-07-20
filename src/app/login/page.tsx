import { login } from './actions'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirect?: string }>
}) {
  const params = await searchParams
  const hasError = params.error === '1'
  const redirectTo = params.redirect ?? '/'

  return (
    <div
      style={{ backgroundColor: 'var(--color-brand-bg)' }}
      className="min-h-screen flex items-center justify-center px-4"
    >
      <div className="w-full max-w-sm">

        {/* Marca */}
        <div className="mb-10 text-center">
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
            Plataforma interna de gestión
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
          <h2
            style={{ color: 'var(--color-brand-dark)' }}
            className="text-base font-medium mb-6"
          >
            Iniciar sesión
          </h2>

          {/* Error de credenciales */}
          {hasError && (
            <div className="mb-5 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
              <p className="text-sm text-red-700">
                Correo o contraseña incorrectos. Verificá tus datos e intentá de nuevo.
              </p>
            </div>
          )}

          <form action={login} className="space-y-4">
            {/* Preserva la ruta de destino entre redirects */}
            {redirectTo !== '/' && (
              <input type="hidden" name="redirect" value={redirectTo} />
            )}

            <div>
              <label
                htmlFor="email"
                style={{ color: 'var(--color-brand-dark)' }}
                className="block text-sm font-medium mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                style={{
                  borderColor: 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent transition"
                placeholder="tu@correo.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                style={{ color: 'var(--color-brand-dark)' }}
                className="block text-sm font-medium mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                style={{
                  borderColor: 'var(--color-brand-border)',
                  color: 'var(--color-brand-dark)',
                }}
                className="w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent transition"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              style={{ backgroundColor: 'var(--color-brand-primary)' }}
              className="w-full rounded-lg text-white text-sm font-medium py-2.5 hover:opacity-90 active:opacity-80 transition mt-2 cursor-pointer"
            >
              Entrar
            </button>
          </form>
        </div>

        <p
          style={{ color: 'var(--color-brand-muted)' }}
          className="mt-6 text-center text-xs"
        >
          ¿Olvidaste tu contraseña? Contactá al administrador del sistema.
        </p>

      </div>
    </div>
  )
}