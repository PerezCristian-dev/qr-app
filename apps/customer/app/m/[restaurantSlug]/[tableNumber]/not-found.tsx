import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="app-frame">
      <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
        <div className="text-6xl mb-4">🤔</div>
        <h1 className="text-2xl font-bold tracking-tight font-display">No encontramos esta mesa</h1>
        <p className="mt-3 text-sm text-muted max-w-xs">
          El código QR puede estar dañado o el restaurante ya no usa Mesero. Pide ayuda al
          personal.
        </p>
        <Link href="/" className="btn btn-ghost mt-8">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
