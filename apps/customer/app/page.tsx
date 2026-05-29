import Link from 'next/link';
import { MeseroLogo } from '@/components/MeseroLogo';

/**
 * The root URL is not the typical entry point for a diner.
 * Diners arrive via /m/[restaurantSlug]/[tableNumber] (a QR code URL).
 *
 * This root page is informational — it explains what Mesero is and
 * provides a demo link.
 */
export default function HomePage() {
  return (
    <div className="app-frame">
      <div className="flex-1 p-8 flex flex-col">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-[18px] bg-ink text-white flex items-center justify-center">
            <MeseroLogo size={32} variant="mark" className="text-white" />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight">Mesero</div>
            <div className="text-xs text-muted">Pide directo desde tu mesa</div>
          </div>
        </div>

        <h1 className="mt-12 text-4xl font-bold tracking-tight leading-tight font-display">
          Bienvenido a Mesero
        </h1>
        <p className="mt-4 text-base text-muted leading-relaxed">
          Sistema de ordenamiento por código QR para restaurantes en República Dominicana.
        </p>
        <p className="mt-3 text-sm text-muted-2">
          Si llegaste aquí escaneando un QR, debería redirigirte automáticamente. Si no,
          contacta al restaurante.
        </p>

        <div className="mt-12 p-5 rounded-2xl bg-bg-2 border border-line">
          <div className="text-xs uppercase tracking-wider font-semibold text-muted mb-3">
            Demo
          </div>
          <p className="text-sm text-ink-2">
            Prueba el flujo completo en el restaurante de muestra:
          </p>
          <Link
            href="/m/zona-colonial/7"
            className="btn btn-primary btn-block mt-4"
          >
            Ver demo (Mesa 7) →
          </Link>
        </div>

        <div className="mt-auto pt-12 text-center text-[11px] text-muted-2">
          © {new Date().getFullYear()} Mesero · Hecho con cariño en RD
        </div>
      </div>
    </div>
  );
}
