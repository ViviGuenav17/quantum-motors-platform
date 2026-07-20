export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ motivo?: string }>
}) {
  const { motivo } = await searchParams

  const mensaje = motivo === 'vin_no_encontrado'
    ? 'No encontramos ese número de chasis en nuestro sistema. Verificá el número o contactá al taller.'
    : 'No pudimos procesar tu solicitud. Por favor contactá al taller directamente.'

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
          Algo salió mal
        </h1>
        <p
          style={{ color: 'var(--color-brand-muted)' }}
          className="text-sm"
        >
          {mensaje}
        </p>
      </div>
    </div>
  )
}