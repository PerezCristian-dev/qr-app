import Link from 'next/link';

export default function AuthErrorPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const error = searchParams.error;

  const message =
    error === 'Verification'
      ? 'El enlace ya fue usado o expiró. Solicita uno nuevo.'
      : error === 'Configuration'
        ? 'Error de configuración del servidor. Contacta soporte.'
        : 'Ocurrió un error al iniciar sesión.';

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-bg-2">
      <div className="max-w-sm w-full bg-white rounded-2xl p-8 shadow-sm text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <h1 className="text-xl font-bold mb-2">Error al iniciar sesión</h1>
        <p className="text-sm text-muted mb-6">{message}</p>
        <Link
          href="/dashboard/login"
          className="px-4 py-3 rounded-xl bg-ink text-white font-semibold text-sm inline-block"
        >
          Volver al inicio de sesión
        </Link>
      </div>
    </div>
  );
}
