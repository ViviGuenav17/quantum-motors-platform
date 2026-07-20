export default function ConfirmacionPage() {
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
        <h1
          style={{ color: 'var(--color-brand-dark)' }}
          className="text-lg font-semibold mb-2"
        >
          ¡Solicitud recibida!
        </h1>
        <p
          style={{ color: 'var(--color-brand-muted)' }}
          className="text-sm"
        >
          Tu solicitud de mantenimiento fue registrada correctamente.
          El equipo de Quantum Motors se pondrá en contacto contigo pronto.
        </p>
      </div>
    </div>
  )
}