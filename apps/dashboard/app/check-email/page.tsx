import Link from 'next/link';

export default function CheckEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-sm w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-accent-soft flex items-center justify-center mx-auto mb-6 text-3xl">
          {''}
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Revisa tu correo</h1>
        <p className="mt-3 text-muted leading-relaxed">
          Te enviamos un enlace magico. Haz clic en el para iniciar sesion.
          El enlace expira en 15 minutos.
        </p>
        <p className="mt-4 text-sm text-muted-2">
          No llego?{' '}
          <Link href="/login" className="underline text-ink">
            Intenta de nuevo
          </Link>
        </p>
      </div>
    </div>
  );
}
