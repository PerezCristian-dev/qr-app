export default function ReportsUpsell() {
  return (
    <div className="flex-1 flex items-center justify-center min-h-full p-8">
      <div className="max-w-md w-full text-center">
        {/* Lock icon */}
        <div className="w-16 h-16 rounded-2xl bg-warn-soft flex items-center justify-center mx-auto mb-5">
          <svg viewBox="0 0 24 24" fill="none" stroke="#B45309" strokeWidth="1.8" className="w-8 h-8">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" strokeLinecap="round" />
          </svg>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-warn-soft text-warn text-xs font-semibold rounded-full mb-4">
          Plan PRO requerido
        </div>

        <h2 className="text-xl font-bold text-ink mb-2">Reportes avanzados</h2>
        <p className="text-muted text-sm mb-6 leading-relaxed">
          Desbloquea análisis detallados de ventas, ingresos por categoría, métodos de pago y exportación CSV. Disponible con el plan PRO.
        </p>

        {/* Feature list */}
        <div className="bg-bg-3 rounded-xl p-4 mb-6 text-left space-y-2.5">
          {[
            'Ingresos diarios — últimos 30, 90 días',
            'Ventas por categoría del menú',
            'Desglose por método de pago',
            'Exportar a CSV para contabilidad',
            'ITBIS acumulado por período',
          ].map((f) => (
            <div key={f} className="flex items-center gap-2 text-sm text-ink">
              <svg viewBox="0 0 16 16" fill="none" stroke="#0F8C4A" strokeWidth="2" className="w-4 h-4 shrink-0">
                <polyline points="3 8 6.5 12 13 4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {f}
            </div>
          ))}
        </div>

        <a
          href="mailto:hola@mesero.do?subject=Quiero el plan PRO"
          className="inline-flex items-center justify-center w-full px-5 py-3 bg-ink text-white font-semibold rounded-xl text-sm hover:bg-ink-2 transition-colors"
        >
          Contactar para activar PRO
        </a>
        <p className="text-xs text-muted mt-3">
          Escríbenos a hola@mesero.do o por WhatsApp para activar tu cuenta PRO.
        </p>
      </div>
    </div>
  );
}
