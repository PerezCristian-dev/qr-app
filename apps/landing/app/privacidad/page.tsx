import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Política de Privacidad — Mesero',
  description: 'Política de privacidad de Mesero. Cómo recopilamos, usamos y protegemos tu información personal.',
};

const EFFECTIVE_DATE = '4 de junio de 2025';
const CONTACT_EMAIL = 'meserord@gmail.com';
const CONTACT_PHONE = '+1 (829) 363-0026';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <header className="border-b border-line sticky top-0 bg-white/95 backdrop-blur z-50">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' }}
            >
              <QRIcon size={16} />
            </div>
            <span className="font-bold text-[14px] text-ink group-hover:text-accent transition-colors">Mesero</span>
          </Link>
          <Link href="/" className="text-sm text-muted hover:text-ink transition-colors flex items-center gap-1.5">
            <i className="fa-solid fa-arrow-left text-xs" />
            Volver al inicio
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        {/* Title */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: 'rgba(99,102,241,0.08)', color: '#6366F1' }}>
            <i className="fa-solid fa-shield-halved text-[11px]" />
            Documento legal
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-ink tracking-tight mb-4">
            Política de Privacidad
          </h1>
          <p className="text-muted text-base">
            Última actualización: <span className="text-ink font-medium">{EFFECTIVE_DATE}</span>
          </p>
        </div>

        {/* Intro */}
        <div className="rounded-2xl border border-line p-6 mb-10 bg-bg-2">
          <p className="text-base text-ink leading-relaxed">
            En <strong>Mesero SRL</strong> ("Mesero", "nosotros") respetamos tu privacidad. Esta política explica qué información
            recopilamos cuando usas nuestra plataforma de ordenamiento por QR, cómo la utilizamos y cuáles son tus derechos.
            Al usar Mesero aceptas esta política.
          </p>
        </div>

        <div className="space-y-12">
          {/* 1 */}
          <Section num="1" title="Quién es el responsable del tratamiento">
            <P>
              El responsable del tratamiento de tus datos personales es <strong>Mesero SRL</strong>, con domicilio en
              Santo Domingo, República Dominicana. Puedes contactarnos en{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline underline-offset-2 hover:opacity-80">{CONTACT_EMAIL}</a>{' '}
              o al <a href={`tel:${CONTACT_PHONE.replace(/\s|\(|\)|-/g, '')}`} className="text-accent underline underline-offset-2 hover:opacity-80">{CONTACT_PHONE}</a>.
            </P>
          </Section>

          {/* 2 */}
          <Section num="2" title="Información que recopilamos">
            <P>Recopilamos distintos tipos de información según el rol que tengas en la plataforma:</P>
            <SubHeading>2.1 Clientes (comensales)</SubHeading>
            <ul className="list-none space-y-2 mt-3">
              {[
                'Dirección IP y datos del dispositivo al escanear el QR.',
                'Artículos añadidos al carrito y pedidos realizados.',
                'Método de pago seleccionado (no almacenamos datos de tarjeta — el procesamiento lo realiza Azul/CardNet).',
                'Idioma preferido y zona horaria detectada.',
              ].map((item) => <Li key={item}>{item}</Li>)}
            </ul>

            <SubHeading>2.2 Restaurantes (operadores)</SubHeading>
            <ul className="list-none space-y-2 mt-3">
              {[
                'Nombre, correo electrónico y número de teléfono del titular o representante.',
                'Nombre comercial, RNC/cédula y dirección del establecimiento.',
                'Credenciales de acceso al dashboard (contraseña en hash bcrypt, nunca en texto plano).',
                'Datos del menú: platos, precios, imágenes e inventario.',
                'Historial de pedidos y reportes de ventas.',
                'Información de facturación electrónica e-CF exigida por la DGII.',
              ].map((item) => <Li key={item}>{item}</Li>)}
            </ul>

            <SubHeading>2.3 Datos recopilados automáticamente</SubHeading>
            <ul className="list-none space-y-2 mt-3">
              {[
                'Registros del servidor (logs): IP, navegador, páginas visitadas, fecha y hora.',
                'Cookies de sesión para mantener el acceso al dashboard.',
                'Datos de rendimiento y errores a través de Sentry (anonimizados).',
              ].map((item) => <Li key={item}>{item}</Li>)}
            </ul>
          </Section>

          {/* 3 */}
          <Section num="3" title="Para qué usamos tu información">
            <Table
              rows={[
                ['Procesar y entregar pedidos en tiempo real', 'Ejecución del contrato'],
                ['Enviar notificaciones de estado del pedido por WhatsApp o email', 'Ejecución del contrato'],
                ['Generar facturas electrónicas e-CF ante la DGII', 'Obligación legal (Ley 32-23)'],
                ['Calcular ITBIS y cargo por servicio en cada orden', 'Obligación legal (Código Tributario RD)'],
                ['Mostrar reportes de ventas al restaurante', 'Interés legítimo del operador'],
                ['Detectar fraude y proteger la seguridad de la plataforma', 'Interés legítimo'],
                ['Mejorar el producto con datos de uso agregados y anónimos', 'Interés legítimo'],
                ['Enviarte comunicaciones de servicio (cambios de términos, incidentes)', 'Obligación contractual'],
              ]}
            />
            <P className="mt-4">
              <strong>No usamos tus datos para publicidad de terceros ni los vendemos bajo ninguna circunstancia.</strong>
            </P>
          </Section>

          {/* 4 */}
          <Section num="4" title="Uso de Google y servicios de terceros">
            <P>
              Mesero utiliza los siguientes servicios de terceros que pueden tratar datos personales.
              Al usar la plataforma aceptas también sus políticas de privacidad:
            </P>
            <ul className="list-none space-y-3 mt-4">
              {[
                {
                  name: 'Google LLC',
                  detail: 'Usamos Google Fonts (carga tipografía desde servidores de Google). Google puede registrar tu IP al servir los archivos. Política: policies.google.com/privacy',
                },
                {
                  name: 'Twilio Inc.',
                  detail: 'Envío de notificaciones por WhatsApp Business API. Solo compartimos el número de teléfono del cliente si este solicita una notificación.',
                },
                {
                  name: 'SendGrid (Twilio)',
                  detail: 'Envío de correos transaccionales (confirmación de pedido, magic link de acceso). Solo compartimos el email necesario para entregar el mensaje.',
                },
                {
                  name: 'Azul / CardNet',
                  detail: 'Procesadores de pago certificados en República Dominicana. Los datos de tarjeta van directamente a sus servidores PCI-DSS; Mesero nunca los almacena.',
                },
                {
                  name: 'Neon (base de datos)',
                  detail: 'Infraestructura de base de datos PostgreSQL alojada en AWS us-east-1. Los datos están cifrados en tránsito (TLS) y en reposo (AES-256).',
                },
                {
                  name: 'Vercel Inc.',
                  detail: 'Plataforma de hosting donde corren las aplicaciones de Mesero. Puede registrar IPs y métricas de rendimiento.',
                },
                {
                  name: 'DigitalOcean Spaces',
                  detail: 'Almacenamiento de imágenes del menú. Las imágenes son públicas (no contienen datos personales).',
                },
                {
                  name: 'Sentry',
                  detail: 'Monitoreo de errores. Los stack traces se anonimizan antes de enviarse; nunca incluimos emails, nombres ni números de tarjeta.',
                },
              ].map((s) => (
                <li key={s.name} className="rounded-xl border border-line bg-bg-2 p-4">
                  <div className="font-semibold text-ink text-sm mb-1">{s.name}</div>
                  <div className="text-sm text-muted leading-relaxed">{s.detail}</div>
                </li>
              ))}
            </ul>
          </Section>

          {/* 5 */}
          <Section num="5" title="Cuánto tiempo conservamos tus datos">
            <Table
              rows={[
                ['Datos de pedidos y facturas', '10 años (requisito DGII para e-CF)'],
                ['Datos de cuenta del restaurante', 'Mientras la cuenta esté activa + 2 años'],
                ['Logs del servidor', '90 días'],
                ['Cookies de sesión', 'Hasta cerrar sesión o 30 días'],
                ['Datos de comensal (IP, carrito)', '12 meses desde la última actividad'],
              ]}
            />
          </Section>

          {/* 6 */}
          <Section num="6" title="Tus derechos">
            <P>
              De acuerdo con la <strong>Ley 172-13</strong> de Protección de Datos Personales de la República Dominicana,
              tienes los siguientes derechos:
            </P>
            <ul className="list-none space-y-2 mt-4">
              {[
                { right: 'Acceso', desc: 'Solicitar una copia de los datos personales que tenemos sobre ti.' },
                { right: 'Rectificación', desc: 'Corregir datos inexactos o incompletos.' },
                { right: 'Cancelación', desc: 'Solicitar la eliminación de tus datos cuando ya no sean necesarios.' },
                { right: 'Oposición', desc: 'Oponerte al tratamiento de tus datos para fines de interés legítimo.' },
                { right: 'Portabilidad', desc: 'Recibir tus datos en formato estructurado y legible por máquina.' },
              ].map((r) => (
                <li key={r.right} className="flex gap-3 text-sm">
                  <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ background: 'rgba(99,102,241,0.12)' }}>
                    <i className="fa-solid fa-check text-[9px]" style={{ color: '#6366F1' }} />
                  </div>
                  <span>
                    <strong className="text-ink">{r.right}: </strong>
                    <span className="text-muted">{r.desc}</span>
                  </span>
                </li>
              ))}
            </ul>
            <P className="mt-4">
              Para ejercer cualquiera de estos derechos envía un email a{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent underline underline-offset-2 hover:opacity-80">{CONTACT_EMAIL}</a>{' '}
              con el asunto <em>"Derechos ARCO"</em> y una copia de tu documento de identidad.
              Responderemos en un plazo máximo de <strong>30 días hábiles</strong>.
            </P>
          </Section>

          {/* 7 */}
          <Section num="7" title="Seguridad">
            <P>
              Aplicamos medidas técnicas y organizativas para proteger tu información:
            </P>
            <ul className="list-none space-y-2 mt-3">
              {[
                'Cifrado TLS en todas las comunicaciones entre tu dispositivo y nuestros servidores.',
                'Contraseñas almacenadas con bcrypt (factor de coste ≥ 12).',
                'Acceso a producción restringido a personal autorizado mediante autenticación multifactor.',
                'Aislamiento de datos por restaurante (multi-tenancy con Row-Level Security en PostgreSQL).',
                'Backups automáticos cifrados con retención de 30 días.',
                'Revisiones de seguridad periódicas del código y dependencias.',
              ].map((item) => <Li key={item}>{item}</Li>)}
            </ul>
          </Section>

          {/* 8 */}
          <Section num="8" title="Cookies">
            <P>Usamos únicamente cookies estrictamente necesarias:</P>
            <Table
              rows={[
                ['next-auth.session-token', 'Sesión autenticada del dashboard', 'Hasta cerrar sesión / 30 días'],
                ['next-auth.csrf-token', 'Protección contra ataques CSRF', 'Sesión del navegador'],
                ['__vercel_speed_insights', 'Métricas de rendimiento anonimizadas (Vercel)', '30 días'],
              ]}
              headers={['Cookie', 'Finalidad', 'Duración']}
            />
            <P className="mt-4">
              No utilizamos cookies de publicidad, rastreo entre sitios ni redes sociales. Si desactivás las cookies,
              el dashboard dejará de funcionar correctamente. La PWA del comensal no requiere cookies.
            </P>
          </Section>

          {/* 9 */}
          <Section num="9" title="Menores de edad">
            <P>
              Mesero no está dirigido a menores de 18 años y no recopilamos intencionalmente datos de menores.
              Si eres padre o tutor y crees que un menor nos ha proporcionado datos personales, contáctanos para
              eliminarlos de inmediato.
            </P>
          </Section>

          {/* 10 */}
          <Section num="10" title="Transferencias internacionales de datos">
            <P>
              Algunos de nuestros proveedores (Vercel, Neon, Twilio, Sentry) procesan datos en servidores ubicados
              en Estados Unidos. Estas transferencias se realizan bajo cláusulas contractuales estándar o marcos de
              adecuación reconocidos. En todos los casos exigimos contractualmente niveles de protección equivalentes
              a los establecidos por la Ley 172-13.
            </P>
          </Section>

          {/* 11 */}
          <Section num="11" title="Cambios a esta política">
            <P>
              Podemos actualizar esta política periódicamente. Cuando lo hagamos, publicaremos la nueva versión en
              esta página y actualizaremos la fecha de vigencia en el encabezado. Si los cambios son materiales,
              te notificaremos por email con al menos 15 días de anticipación. El uso continuo de Mesero después
              de esa fecha constituye aceptación de la política revisada.
            </P>
          </Section>

          {/* 12 */}
          <Section num="12" title="Contacto">
            <P>
              Si tienes preguntas, comentarios o reclamos relacionados con esta política, escríbenos:
            </P>
            <div className="mt-4 rounded-2xl border border-line p-6 bg-bg-2 flex flex-col sm:flex-row gap-6">
              <div className="flex items-start gap-3">
                <i className="fa-solid fa-envelope text-sm mt-0.5" style={{ color: '#6366F1' }} />
                <div>
                  <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Email</div>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-sm text-ink font-medium hover:text-accent transition-colors">
                    {CONTACT_EMAIL}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <i className="fa-brands fa-whatsapp text-sm mt-0.5" style={{ color: '#6366F1' }} />
                <div>
                  <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">WhatsApp</div>
                  <a href="https://wa.me/18293630026" className="text-sm text-ink font-medium hover:text-accent transition-colors">
                    {CONTACT_PHONE}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <i className="fa-solid fa-location-dot text-sm mt-0.5" style={{ color: '#6366F1' }} />
                <div>
                  <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Dirección</div>
                  <span className="text-sm text-ink font-medium">Santo Domingo, República Dominicana</span>
                </div>
              </div>
            </div>
          </Section>
        </div>

        {/* Back link */}
        <div className="mt-16 pt-8 border-t border-line flex items-center justify-between">
          <Link href="/"
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors">
            <i className="fa-solid fa-arrow-left text-xs" />
            Volver al inicio
          </Link>
          <span className="text-xs text-muted">Mesero SRL · {EFFECTIVE_DATE}</span>
        </div>
      </main>

      {/* Minimal footer */}
      <footer className="border-t border-line py-6">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted">© {new Date().getFullYear()} Mesero SRL · República Dominicana</p>
          <div className="flex gap-4">
            <Link href="/privacidad" className="text-xs text-accent font-medium">Privacidad</Link>
            <Link href="/terminos" className="text-xs text-muted hover:text-ink transition-colors">Términos</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ── Sub-components ── */

function QRIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <rect x="2" y="2" width="5" height="5" rx="1" fill="white" opacity="0.95"/>
      <rect x="11" y="2" width="5" height="5" rx="1" fill="white" opacity="0.95"/>
      <rect x="2" y="11" width="5" height="5" rx="1" fill="white" opacity="0.95"/>
      <rect x="3.5" y="3.5" width="2" height="2" rx="0.3" fill="#6366F1"/>
      <rect x="12.5" y="3.5" width="2" height="2" rx="0.3" fill="#6366F1"/>
      <rect x="3.5" y="12.5" width="2" height="2" rx="0.3" fill="#6366F1"/>
      <rect x="11" y="11" width="2" height="2" rx="0.5" fill="white" opacity="0.9"/>
      <rect x="14" y="11" width="2" height="2" rx="0.5" fill="white" opacity="0.9"/>
      <rect x="11" y="14" width="2" height="2" rx="0.5" fill="white" opacity="0.9"/>
      <rect x="14" y="14" width="2" height="2" rx="0.5" fill="white" opacity="0.5"/>
    </svg>
  );
}

function Section({ num, title, children }: { num: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0"
          style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}>
          {num}
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-ink tracking-tight">{title}</h2>
      </div>
      <div className="pl-10">{children}</div>
    </section>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-bold text-ink mt-5 mb-1">{children}</h3>;
}

function P({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-sm text-muted leading-relaxed ${className}`}>{children}</p>;
}

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3 text-sm text-muted">
      <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: 'rgba(99,102,241,0.1)' }}>
        <i className="fa-solid fa-check text-[9px]" style={{ color: '#6366F1' }} />
      </div>
      {children}
    </li>
  );
}

function Table({
  rows,
  headers,
}: {
  rows: string[][];
  headers?: string[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line mt-3">
      <table className="w-full text-sm">
        {headers && (
          <thead>
            <tr className="bg-bg-3">
              {headers.map((h) => (
                <th key={h} className="text-left px-4 py-2.5 text-xs font-bold text-muted uppercase tracking-wider border-b border-line">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-bg-2'}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-muted border-b border-line last:border-b-0 align-top leading-relaxed">
                  {j === 0 ? <span className="font-medium text-ink">{cell}</span> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
