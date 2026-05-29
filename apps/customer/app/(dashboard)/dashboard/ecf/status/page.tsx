import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getActiveTenant } from '@/lib/dashboard/tenant';
import { getAdminDb } from '@mesero/db';
import Link from 'next/link';
import { VoucherUpload } from './VoucherUpload';

export default async function EcfStatusPage() {
  const session = await auth();
  if (!session) redirect('/dashboard/login');

  const tenant = await getActiveTenant();
  if (!tenant) redirect('/dashboard');

  // Fetch extra e-CF fields for display
  const admin = getAdminDb();
  const tenantRecord = await admin.tenant.findUnique({
    where: { id: tenant.tenantId },
    select: {
      ecfStatus: true,
      ecfRnc: true,
      ecfBusinessName: true,
      ecfCertExpiry: true,
      ecfEnabled: true,
    },
  });

  const ecfStatus = tenantRecord?.ecfStatus ?? 'NONE';

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-1">Facturacion Electronica (e-CF)</h1>
      <p className="text-muted text-sm mb-8">Estado de tu integracion con la DGII.</p>

      {ecfStatus === 'NONE' && <StatusNone />}
      {ecfStatus === 'PENDING_PAYMENT' && <StatusPendingPayment />}
      {ecfStatus === 'PENDING_REVIEW' && <StatusTimeline activeStep={1} />}
      {ecfStatus === 'IN_PROGRESS' && <StatusTimeline activeStep={2} />}
      {ecfStatus === 'ACTIVE' && (
        <StatusActive
          rnc={tenantRecord?.ecfRnc ?? ''}
          certExpiry={tenantRecord?.ecfCertExpiry ?? null}
        />
      )}
      {ecfStatus === 'SUSPENDED' && <StatusSuspended />}
      {ecfStatus === 'REJECTED' && <StatusRejected />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Status components
// ---------------------------------------------------------------------------

function StatusNone() {
  return (
    <div className="bg-white border border-line rounded-xl p-8 text-center">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-100 flex items-center justify-center">
        <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-ink mb-2">Activa Facturacion Electronica</h2>
      <p className="text-muted text-sm mb-6 max-w-md mx-auto">
        Cumple con la normativa de la DGII emitiendo comprobantes fiscales electronicos (e-CF) directamente desde Mesero.
      </p>
      <Link
        href="/dashboard/onboarding/ecf"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
      >
        Comenzar proceso
        <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2">
          <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </div>
  );
}

function StatusPendingPayment() {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-line rounded-xl p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-ink mb-1">Documentación recibida — pendiente de pago</h2>
          <p className="text-muted text-sm">
            Hemos recibido tu documentación. Realiza la transferencia para iniciar el proceso de certificación. Una vez confirmado el pago tu cuenta pasa a revisión en 24 horas hábiles.
          </p>
        </div>
      </div>

      {/* Transfer details */}
      <div className="border border-amber-200 bg-amber-50 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-5 h-5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-semibold text-amber-900">Datos para transferencia bancaria</span>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
          <div>
            <div className="text-amber-700 text-xs mb-0.5">Banco</div>
            <div className="font-semibold text-amber-900">Banco Popular Dominicano</div>
          </div>
          <div>
            <div className="text-amber-700 text-xs mb-0.5">Número de cuenta</div>
            <div className="font-mono font-bold text-amber-900 tracking-wider text-base">14749260039</div>
          </div>
          <div>
            <div className="text-amber-700 text-xs mb-0.5">Titular</div>
            <div className="font-semibold text-amber-900">Cristian Perez</div>
          </div>
          <div>
            <div className="text-amber-700 text-xs mb-0.5">Cédula</div>
            <div className="font-semibold text-amber-900">223-0145180-7</div>
          </div>
          <div>
            <div className="text-amber-700 text-xs mb-0.5">Monto</div>
            <div className="font-bold text-amber-900 text-base">DOP 12,000.00</div>
          </div>
          <div>
            <div className="text-amber-700 text-xs mb-0.5">Concepto</div>
            <div className="font-semibold text-amber-900">Onboarding e-CF</div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-amber-200 text-sm text-amber-800">
          También puedes enviar el comprobante a{' '}
          <a href="mailto:hola@mesero.do" className="font-bold underline">hola@mesero.do</a>{' '}
          indicando el nombre de tu restaurante.
        </div>
        <VoucherUpload />
      </div>
    </div>
  );
}

function StatusTimeline({ activeStep }: { activeStep: number }) {
  const steps = [
    { label: 'Documentacion enviada', description: 'Tus datos han sido recibidos y verificados.' },
    { label: 'Revision interna', description: 'Nuestro equipo esta revisando tu solicitud.' },
    { label: 'Certificacion DGII', description: 'Proceso de certificacion ante la Direccion General de Impuestos Internos.' },
    { label: 'Activacion', description: 'Tu cuenta sera activada para emitir e-CF.' },
  ];

  return (
    <div className="bg-white border border-line rounded-xl p-8">
      <h2 className="text-lg font-bold text-ink mb-6">Progreso de certificacion</h2>
      <div className="space-y-6">
        {steps.map((s, i) => {
          const isDone = i < activeStep;
          const isCurrent = i === activeStep;
          const isPending = i > activeStep;

          return (
            <div key={s.label} className="flex items-start gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                    isDone
                      ? 'bg-green-100 text-green-700'
                      : isCurrent
                        ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-300'
                        : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {isDone ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2.5">
                      <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : isCurrent ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2">
                      <path d="M8 2a6 6 0 014.5 10" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-px h-8 mt-1 ${isDone ? 'bg-green-300' : 'bg-gray-200'}`} />
                )}
              </div>
              <div className={isPending ? 'opacity-50' : ''}>
                <div className="font-semibold text-sm text-ink">{s.label}</div>
                <div className="text-xs text-muted mt-0.5">{s.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatusActive({ rnc, certExpiry }: { rnc: string; certExpiry: Date | null }) {
  return (
    <div className="bg-white border border-line rounded-xl p-8">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-lg font-bold text-ink">Facturacion Electronica</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
              ACTIVO
            </span>
          </div>
          <p className="text-muted text-sm mb-4">Tu restaurante esta habilitado para emitir comprobantes fiscales electronicos.</p>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted">RNC</span>
              <div className="font-medium text-ink">{rnc || '-'}</div>
            </div>
            <div>
              <span className="text-muted">Vencimiento certificado</span>
              <div className="font-medium text-ink">
                {certExpiry
                  ? new Date(certExpiry).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })
                  : '-'}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-line">
            <a
              href="https://ecf.dgii.gov.do"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Ir al portal DGII e-CF &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusSuspended() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-8">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-amber-900 mb-1">Servicio suspendido</h2>
          <p className="text-amber-800 text-sm">
            Tu facturacion electronica ha sido suspendida. Contacta soporte en{' '}
            <a href="mailto:hola@mesero.do" className="font-semibold underline">hola@mesero.do</a>{' '}
            para mas informacion.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatusRejected() {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-8">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-red-900 mb-1">Documentacion rechazada</h2>
          <p className="text-red-800 text-sm">
            Tu solicitud de facturacion electronica fue rechazada. Contacta soporte en{' '}
            <a href="mailto:hola@mesero.do" className="font-semibold underline">hola@mesero.do</a>{' '}
            para conocer los detalles y reenviar la documentacion.
          </p>
        </div>
      </div>
    </div>
  );
}
