import Link from 'next/link';
export default function CheckEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-sm w-full text-center">
        <div className="text-4xl mb-4">✉️</div>
        <h1 className="text-xl font-bold">Revisa tu correo</h1>
        <p className="mt-2 text-muted text-sm">Haz clic en el enlace mágico para iniciar sesión. Expira en 15 minutos.</p>
        <Link href="/dashboard/login" className="mt-4 inline-block text-sm underline text-muted">Intentar de nuevo</Link>
      </div>
    </div>
  );
}
