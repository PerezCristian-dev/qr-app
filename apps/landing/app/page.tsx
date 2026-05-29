// Mesero landing page — modern dark design, indigo accent, no green.

import type { ReactNode } from 'react';
import Navbar from './Navbar';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Hero />
        <LogoStrip />
        <HowItWorks />
        <Features />
        <Pricing />
        <Testimonial />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}

/* ─────────────────────────── LOGO MARK ─────────────────────────── */

function QRIcon({ size }: { size: number }) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 18 18" fill="none">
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

function LogoMark({ size = 'sm', dark = false }: { size?: 'sm' | 'lg'; dark?: boolean }) {
  const box = size === 'lg' ? 'w-10 h-10 rounded-xl' : 'w-8 h-8 rounded-lg';
  const iconSize = size === 'lg' ? 20 : 18;
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${box} flex items-center justify-center shrink-0`}
        style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' }}
      >
        <QRIcon size={iconSize} />
      </div>
      <span className={`font-bold tracking-tight ${size === 'lg' ? 'text-xl' : 'text-[15px]'} ${dark ? 'text-white' : 'text-ink'}`}>
        Mesero
      </span>
    </div>
  );
}

/* ─────────────────────────── PHONE MOCKUP ─────────────────────────── */

function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[230px]">
      {/* Floating glow — animates independently */}
      <div
        className="absolute inset-0 scale-90 blur-3xl rounded-full animate-float-glow"
        style={{ background: 'radial-gradient(circle, #6366F1, transparent)' }}
      />
      {/* Phone shell — float animation */}
      <div
        className="relative animate-float"
        style={{ filter: 'drop-shadow(0 40px 80px rgba(99,102,241,0.3))' }}
      >
        <div
          className="rounded-[2.8rem] border-[5px] bg-ink overflow-hidden"
          style={{ borderColor: '#27272A', aspectRatio: '9/19.5' }}
        >
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-ink rounded-b-2xl z-10" />
          {/* Side buttons */}
          <div className="absolute right-[-5px] top-20 w-[3px] h-10 rounded-l-sm bg-zinc-700" />
          <div className="absolute left-[-5px] top-16 w-[3px] h-7 rounded-r-sm bg-zinc-700" />
          <div className="absolute left-[-5px] top-24 w-[3px] h-7 rounded-r-sm bg-zinc-700" />

          {/* Screen */}
          <div className="absolute inset-0 overflow-hidden" style={{ background: '#09090B' }}>
            {/* Status bar */}
            <div className="flex justify-between items-center px-5 pt-8 pb-3">
              <span className="text-[10px] font-semibold text-white">9:41</span>
              <div className="flex items-center gap-1">
                <i className="fa-solid fa-signal text-white text-[8px]" />
                <i className="fa-solid fa-wifi text-white text-[8px]" />
                <i className="fa-solid fa-battery-full text-white text-[8px]" />
              </div>
            </div>

            {/* Restaurant header */}
            <div className="mx-3 mb-3 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' }}>
              <div className="px-3 py-3">
                <div className="text-[8px] font-medium text-white/60 mb-0.5">Mesa 7 · mesero.do</div>
                <div className="text-[13px] font-black text-white leading-tight">Sabor Criollo</div>
                <div className="text-[8px] text-white/60 mt-0.5">Santo Domingo · Abierto ahora</div>
              </div>
            </div>

            {/* Category pills */}
            <div className="px-3 flex gap-1.5 mb-2.5">
              {['Desayunos', 'Almuerzos', 'Bebidas'].map((c, i) => (
                <span key={c} className="text-[8px] font-semibold px-2 py-1 rounded-full"
                  style={i === 0 ? { background: '#6366F1', color: '#fff' } : { background: '#27272A', color: '#A1A1AA' }}>
                  {c}
                </span>
              ))}
            </div>

            {/* Menu items */}
            {[
              { emoji: '🍳', name: 'Mangú Tres Golpes', desc: 'Plátano, salami, huevo', price: 'DOP 350' },
              { emoji: '🥩', name: 'Chuleta con Arroz', desc: 'Habichuelas y tostones', price: 'DOP 480' },
            ].map((item) => (
              <div key={item.name} className="mx-3 mb-2 rounded-xl border p-2.5 flex gap-2"
                style={{ background: '#18181B', borderColor: '#27272A' }}>
                <div className="w-11 h-11 rounded-lg flex-shrink-0 flex items-center justify-center text-lg"
                  style={{ background: '#27272A' }}>
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-bold text-white leading-tight">{item.name}</div>
                  <div className="text-[8px] mt-0.5" style={{ color: '#71717A' }}>{item.desc}</div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] font-black text-white">{item.price}</span>
                    <button className="text-[8px] font-bold text-white px-2 py-0.5 rounded-md"
                      style={{ background: '#6366F1' }}>
                      + Agregar
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Cart bar */}
            <div className="mx-3 mt-1">
              <div className="rounded-xl p-2.5 flex items-center justify-between"
                style={{ background: '#6366F1' }}>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[8px] font-bold text-white">1</div>
                  <span className="text-[9px] font-semibold text-white">Ver carrito</span>
                </div>
                <span className="text-[9px] font-black text-white">DOP 350 →</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── HERO ─────────────────────────── */

function Hero() {
  return (
    <section id="inicio" className="relative min-h-screen flex items-center pt-14 overflow-hidden bg-ink bg-grid-pattern">
      {/* Radial glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.35) 0%, transparent 70%)' }} />
      {/* Bottom fade */}
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 right-0 h-32"
        style={{ background: 'linear-gradient(to bottom, transparent, #09090B)' }} />

      {/* Watermark QR */}
      <div aria-hidden className="pointer-events-none select-none absolute bottom-10 right-0 opacity-[0.04]"
        style={{ transform: 'rotate(-15deg)' }}>
        <svg width="380" height="380" viewBox="0 0 18 18" fill="none">
          <rect x="2" y="2" width="5" height="5" rx="1" fill="white"/>
          <rect x="11" y="2" width="5" height="5" rx="1" fill="white"/>
          <rect x="2" y="11" width="5" height="5" rx="1" fill="white"/>
          <rect x="3.5" y="3.5" width="2" height="2" rx="0.3" fill="white"/>
          <rect x="12.5" y="3.5" width="2" height="2" rx="0.3" fill="white"/>
          <rect x="3.5" y="12.5" width="2" height="2" rx="0.3" fill="white"/>
          <rect x="11" y="11" width="2" height="2" rx="0.5" fill="white"/>
          <rect x="14" y="11" width="2" height="2" rx="0.5" fill="white"/>
          <rect x="11" y="14" width="2" height="2" rx="0.5" fill="white"/>
          <rect x="14" y="14" width="2" height="2" rx="0.5" fill="white" opacity="0.5"/>
        </svg>
      </div>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 w-full py-20 lg:py-0 lg:min-h-screen lg:flex lg:items-center">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-12 items-center w-full">
          {/* Left */}
          <div className="flex flex-col">
            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.04] tracking-tight mb-6 animate-fade-up">
              El menú QR que
              <br />
              convierte mesas
              <br />
              en <span className="gradient-text">ventas.</span>
            </h1>

            {/* Sub */}
            <p className="text-lg text-zinc-400 leading-relaxed mb-8 max-w-lg animate-fade-up delay-200">
              Tus clientes escanean, ordenan y pagan desde el celular — sin app, sin espera.{' '}
              <span className="text-white font-medium">Mesero lleva el pedido directo a cocina.</span>
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3 mb-10 animate-fade-up delay-300">
              <a href="http://localhost:3000/m/zona-colonial/7" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold text-[15px] transition-all hover:opacity-90 active:scale-95"
                style={{ background: '#6366F1', boxShadow: '0 0 0 1px rgba(99,102,241,0.5), 0 8px 32px rgba(99,102,241,0.3)' }}>
                <i className="fa-solid fa-qrcode text-sm" />
                Ver demo · Mesa 7
              </a>
              <a href="mailto:hola@mesero.do"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-[15px] text-zinc-300 border transition-all hover:text-white hover:border-zinc-500 active:scale-95"
                style={{ borderColor: '#3F3F46', background: 'rgba(255,255,255,0.04)' }}>
                Hablar con ventas
              </a>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-3 animate-fade-up delay-400">
              <div className="flex -space-x-2">
                {['#6366F1', '#06B6D4', '#F59E0B', '#EC4899'].map((c, i) => (
                  <div key={i} className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-white text-[10px] font-bold"
                    style={{ background: c, borderColor: '#09090B' }}>
                    {['C', 'M', 'R', 'J'][i]}
                  </div>
                ))}
              </div>
              <p className="text-sm text-zinc-500">
                Usado en{' '}
                <span className="text-zinc-300 font-medium">Santo Domingo · Punta Cana · Santiago</span>
              </p>
            </div>
          </div>

          {/* Right — phone */}
          <div className="flex justify-center lg:justify-end animate-fade-in delay-300">
            <PhoneMockup />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── LOGO STRIP ─────────────────────────── */

function LogoStrip() {
  const items = ['Santo Domingo', 'Punta Cana', 'Santiago', 'La Romana', 'Puerto Plata', 'Bávaro'];
  return (
    <div className="border-y border-line-2 bg-bg-2 py-5 overflow-hidden">
      <div className="max-w-6xl mx-auto px-8 flex items-center justify-between flex-wrap gap-4">
        <p className="text-xs font-semibold text-muted-2 uppercase tracking-widest shrink-0">Restaurantes en</p>
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          {items.map((city) => (
            <span key={city} className="text-sm font-semibold text-muted hover:text-ink transition-colors">
              {city}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── HOW IT WORKS ─────────────────────────── */

const steps: { num: string; icon: ReactNode; title: string; desc: string }[] = [
  {
    num: '01',
    icon: <i className="fa-solid fa-sliders" />,
    title: 'Configura tu menú',
    desc: 'Sube tus platos, precios y categorías en el dashboard una sola vez. Actualiza en segundos cuando quieras.',
  },
  {
    num: '02',
    icon: <i className="fa-solid fa-qrcode" />,
    title: 'Imprime los QR',
    desc: 'Genera los QR de cada mesa con un clic. Imprime los tent cards y colócalos en la mesa. Listo.',
  },
  {
    num: '03',
    icon: <i className="fa-solid fa-mobile-screen-button" />,
    title: 'Los clientes ordenan solos',
    desc: 'El cliente escanea, ve el menú y ordena. El pedido llega directo al dashboard de cocina al instante.',
  },
];

function HowItWorks() {
  return (
    <section id="como-funciona" className="py-24 sm:py-32 bg-bg-3">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading>Así de simple</SectionHeading>
        <SectionSub>De cero a tu primer pedido digital en menos de 30 minutos.</SectionSub>

        <div className="grid md:grid-cols-3 gap-5 mt-14">
          {steps.map((step, i) => (
            <div key={step.num}
              className={`group relative bg-white rounded-2xl border border-line p-7 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-fade-up delay-${(i + 1) * 100}`}>
              {/* Connector */}
              {i < 2 && (
                <div className="hidden md:block absolute top-10 left-[calc(100%+2px)] w-5 z-10">
                  <i className="fa-solid fa-chevron-right text-xs text-muted-2" />
                </div>
              )}
              {/* Step number */}
              <div className="text-4xl font-black mb-5 tabular-nums gradient-text">
                {step.num}
              </div>
              {/* Icon */}
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 text-white text-base"
                style={{ background: '#6366F1' }}>
                {step.icon}
              </div>
              <h3 className="text-base font-bold text-ink mb-2">{step.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
              {/* Hover accent line */}
              <div className="absolute inset-x-0 bottom-0 h-0.5 rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ background: '#6366F1' }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── FEATURES ─────────────────────────── */

const features: { icon: ReactNode; title: string; desc: string }[] = [
  {
    icon: <i className="fa-solid fa-utensils" />,
    title: 'Menú digital instantáneo',
    desc: 'Actualiza precios y disponibilidad en segundos. Sin reimprimir nada.',
  },
  {
    icon: <i className="fa-solid fa-bolt" />,
    title: 'Pedidos en tiempo real',
    desc: 'El dashboard recibe cada pedido al instante. Sin gritar desde la mesa.',
  },
  {
    icon: <i className="fa-solid fa-qrcode" />,
    title: 'QR único por mesa',
    desc: 'Cada mesa tiene su QR con token de seguridad. El cliente escanea y ya.',
  },
  {
    icon: <i className="fa-solid fa-mobile-screen" />,
    title: 'Sin aplicación',
    desc: 'El cliente no descarga nada. Funciona en cualquier celular con cámara.',
  },
  {
    icon: <i className="fa-solid fa-chart-line" />,
    title: 'Reportes y ventas',
    desc: 'Ingresos del día, semana y mes. Exporta CSV para contabilidad.',
  },
  {
    icon: <i className="fa-solid fa-earth-americas" />,
    title: 'Español e inglés',
    desc: 'Perfecto para zonas turísticas como Punta Cana y Cabarete.',
  },
  {
    icon: <i className="fa-solid fa-file-invoice" />,
    title: 'Facturación e-CF (DGII)',
    desc: 'Emite comprobantes fiscales electrónicos automáticamente. Mesero certifica tu restaurante ante la DGII.',
  },
];

function Features() {
  return (
    <section id="funcionalidades" className="py-24 sm:py-32 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading>Todo lo que necesitas</SectionHeading>
        <SectionSub>Diseñado para la realidad de los restaurantes dominicanos.</SectionSub>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-14">
          {features.map((f, i) => (
            <div key={f.title}
              className={`group bg-bg-2 rounded-2xl border border-line p-6 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-default animate-fade-up delay-${(i % 3 + 1) * 100}`}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5 text-sm text-white"
                style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}>
                {f.icon}
              </div>
              <h3 className="text-[15px] font-bold text-ink mb-2">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── PRICING ─────────────────────────── */

const freeFeatures = [
  'Menú digital ilimitado',
  'QR por mesa',
  'Pedidos en tiempo real',
  'Dashboard básico',
  '1 restaurante',
];

const proFeatures = [
  { text: 'Todo lo del plan Gratis', highlight: false },
  { text: 'Reportes avanzados', highlight: true },
  { text: 'Exportar CSV', highlight: false },
  { text: 'Soporte prioritario', highlight: false },
  { text: 'Sin límite de mesas', highlight: false },
  { text: 'Múltiples restaurantes', highlight: false },
];

const ecfFeatures = [
  { text: 'Todo lo del plan PRO', highlight: false },
  { text: 'Facturación electrónica e-CF', highlight: true },
  { text: 'Certificación DGII incluida', highlight: true },
  { text: 'Firma Digital ante INDOTEL', highlight: false },
  { text: 'e-CF automático al cobrar', highlight: false },
  { text: 'PDF del comprobante fiscal', highlight: false },
  { text: 'Almacenamiento 10 años', highlight: false },
];

function Pricing() {
  return (
    <section id="precios" className="py-24 sm:py-32 bg-bg-3">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading>Precios transparentes</SectionHeading>
        <SectionSub>Empieza gratis. Crece con tu negocio.</SectionSub>

        <div className="grid md:grid-cols-3 gap-5 mt-14">
          {/* Free */}
          <div className="bg-white rounded-2xl border border-line p-8 flex flex-col animate-fade-up delay-100">
            <div className="text-xs font-bold uppercase tracking-widest text-muted mb-4">Gratis</div>
            <div className="flex items-end gap-1 mb-1">
              <span className="text-4xl font-black text-ink">DOP 0</span>
              <span className="text-sm text-muted mb-1.5">/mes</span>
            </div>
            <div className="text-sm text-muted mb-7">Para empezar</div>
            <ul className="space-y-3 flex-1 mb-8">
              {freeFeatures.map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-ink">
                  <i className="fa-solid fa-check text-[11px] w-4 text-center" style={{ color: '#6366F1' }} />
                  {f}
                </li>
              ))}
            </ul>
            <a href="http://localhost:3000/dashboard/register"
              className="w-full py-3 rounded-xl font-semibold text-sm text-center border-2 border-line text-ink hover:bg-bg-3 transition-colors">
              Empezar gratis
            </a>
            <p className="text-center text-xs text-muted mt-4">3% por transacción con tarjeta</p>
          </div>

          {/* PRO */}
          <div className="relative rounded-2xl p-8 flex flex-col text-white animate-fade-up delay-200"
            style={{ background: 'linear-gradient(145deg, #1E1B4B 0%, #09090B 60%)' }}>
            <div className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{ boxShadow: '0 0 0 1px rgba(99,102,241,0.4), 0 24px 48px rgba(99,102,241,0.2)' }} />
            <div className="text-xs font-bold uppercase tracking-widest text-indigo-300 mb-4 relative">PRO</div>
            <div className="flex items-end gap-1 mb-1 relative">
              <span className="text-4xl font-black text-white">DOP 1,500</span>
              <span className="text-sm text-white/50 mb-1.5">/mes</span>
            </div>
            <div className="text-sm text-white/50 mb-7 relative">Para restaurantes serios</div>
            <ul className="space-y-3 flex-1 mb-8 relative">
              {proFeatures.map((f) => (
                <li key={f.text} className="flex items-center gap-2.5 text-sm">
                  <i className="fa-solid fa-check text-[11px] text-indigo-400 w-4 text-center" />
                  <span className={f.highlight ? 'font-semibold text-indigo-200' : 'text-white/80'}>{f.text}</span>
                </li>
              ))}
            </ul>
            <a href="mailto:hola@mesero.do"
              className="relative w-full py-3 rounded-xl font-semibold text-sm text-center text-ink bg-white hover:bg-white/90 transition-colors">
              Hablar con ventas
            </a>
          </div>

          {/* e-CF */}
          <div className="relative rounded-2xl p-8 flex flex-col animate-fade-up delay-300 overflow-hidden"
            style={{ background: 'linear-gradient(145deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%)' }}>
            {/* Glow border */}
            <div className="absolute inset-0 rounded-2xl pointer-events-none"
              style={{ boxShadow: '0 0 0 1px rgba(250,204,21,0.3), 0 24px 48px rgba(250,204,21,0.08)' }} />
            {/* Top accent line */}
            <div className="absolute top-0 left-8 right-8 h-0.5 rounded-full"
              style={{ background: 'linear-gradient(90deg, transparent, #FACC15, transparent)' }} />

            <div className="relative flex items-center justify-between mb-4">
              <div className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FACC15' }}>e-CF</div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(250,204,21,0.15)', color: '#FACC15' }}>
                Facturación DGII
              </span>
            </div>
            <div className="flex items-end gap-1 mb-1 relative">
              <span className="text-4xl font-black text-white">DOP 2,500</span>
              <span className="text-sm text-white/50 mb-1.5">/mes</span>
            </div>
            <div className="text-sm mb-1 relative" style={{ color: 'rgba(250,204,21,0.7)' }}>
              + DOP 12,000 onboarding único
            </div>
            <div className="text-sm text-white/40 mb-7 relative">Cumple con la Ley 32-23</div>
            <ul className="space-y-3 flex-1 mb-8 relative">
              {ecfFeatures.map((f) => (
                <li key={f.text} className="flex items-center gap-2.5 text-sm">
                  <i className="fa-solid fa-check text-[11px] w-4 text-center" style={{ color: '#FACC15' }} />
                  <span className={f.highlight ? 'font-semibold text-white' : 'text-white/70'}>{f.text}</span>
                </li>
              ))}
            </ul>
            <a href="mailto:hola@mesero.do"
              className="relative w-full py-3 rounded-xl font-bold text-sm text-center transition-all hover:opacity-90"
              style={{ background: '#FACC15', color: '#0F172A' }}>
              Solicitar e-CF
            </a>
            <p className="text-center text-xs mt-4" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Proceso de certificación: 7–14 días hábiles
            </p>
          </div>
        </div>

        {/* e-CF compliance note */}
        <div className="mt-8 max-w-2xl mx-auto animate-fade-up delay-400">
          <div className="rounded-xl border p-4 flex items-start gap-3"
            style={{ borderColor: 'rgba(250,204,21,0.2)', background: 'rgba(250,204,21,0.04)' }}>
            <i className="fa-solid fa-triangle-exclamation text-sm mt-0.5" style={{ color: '#FACC15' }} />
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">Ley 32-23 —</span> La DGII exige Facturación Electrónica (e-CF) para todas las PyMEs antes del{' '}
              <span className="font-semibold text-ink">15 de mayo 2026.</span> Mesero gestiona todo el proceso de certificación por ti.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── TESTIMONIAL ─────────────────────────── */

function Testimonial() {
  return (
    <section className="py-24 sm:py-32 bg-ink bg-grid-pattern relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(99,102,241,0.12) 0%, transparent 70%)' }} />
      <div className="relative max-w-4xl mx-auto px-5 sm:px-8 text-center">
        {/* Stars */}
        <div className="flex justify-center gap-1.5 mb-8 animate-fade-up" style={{ color: '#FBBF24' }}>
          {[0,1,2,3,4].map((i) => <i key={i} className="fa-solid fa-star text-lg" />)}
        </div>
        {/* Quote marks */}
        <div className="text-6xl font-serif leading-none mb-4 animate-fade-in delay-100" style={{ color: 'rgba(99,102,241,0.4)' }}>&ldquo;</div>
        <blockquote className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-snug mb-10 tracking-tight -mt-6 animate-fade-up delay-200">
          Desde que pusimos los QR, los meseros atienden el doble de mesas.
          Los clientes ordenan solos y los pedidos llegan{' '}
          <span style={{ color: '#818CF8' }}>directo a cocina.</span>
        </blockquote>
        {/* Author */}
        <div className="flex items-center justify-center gap-3 animate-fade-up delay-300">
          <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}>
            CM
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold text-white">Carlos M.</div>
            <div className="text-xs text-zinc-500">Dueño · Sabor Criollo, Santo Domingo</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── FINAL CTA ─────────────────────────── */

function FinalCta() {
  return (
    <section className="py-24 sm:py-32 bg-white relative overflow-hidden">
      {/* Background glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(99,102,241,0.07) 0%, transparent 70%)' }} />
      <div className="relative max-w-3xl mx-auto px-5 sm:px-8 text-center">
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-ink tracking-tight mb-5 leading-tight animate-fade-up">
          Empieza con Mesero
          <br />hoy mismo.
        </h2>
        <p className="text-lg text-muted mb-10 max-w-xl mx-auto leading-relaxed animate-fade-up delay-100">
          Configura tu menú en <span className="text-ink font-semibold">30 minutos</span>.
          Sin contrato. Sin tarjeta de crédito.
        </p>
        <div className="animate-fade-up delay-200">
          <a href="http://localhost:3000/dashboard/register"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-white font-bold text-base transition-all hover:opacity-90 active:scale-95"
            style={{ background: '#6366F1', boxShadow: '0 0 0 1px rgba(99,102,241,0.4), 0 8px 32px rgba(99,102,241,0.3)' }}>
            Empezar ahora — es gratis
            <i className="fa-solid fa-arrow-right" />
          </a>
        </div>
        <div className="mt-8 animate-fade-in delay-400">
          <a href="mailto:hola@mesero.do"
            className="text-sm text-muted hover:text-ink transition-colors">
            ¿Preguntas?{' '}
            <span className="underline underline-offset-2">hola@mesero.do</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── FOOTER ─────────────────────────── */

function Footer() {
  return (
    <footer className="bg-ink border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 lg:gap-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <LogoMark dark />
            <p className="mt-4 text-sm leading-relaxed" style={{ color: '#71717A' }}>
              El sistema de pedidos por QR más moderno para restaurantes en República Dominicana.
            </p>
            <div className="flex gap-3 mt-5">
              {[
                { icon: 'fa-brands fa-instagram', href: '#' },
                { icon: 'fa-brands fa-facebook', href: '#' },
                { icon: 'fa-brands fa-whatsapp', href: '#' },
              ].map((s) => (
                <a key={s.icon} href={s.href}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all hover:opacity-80"
                  style={{ background: 'rgba(255,255,255,0.06)', color: '#A1A1AA' }}>
                  <i className={s.icon} />
                </a>
              ))}
            </div>
          </div>

          {/* Producto */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: '#52525B' }}>Producto</h4>
            <ul className="space-y-3">
              {[
                { label: 'Cómo funciona', href: '#como-funciona' },
                { label: 'Funcionalidades', href: '#funcionalidades' },
                { label: 'Precios', href: '#precios' },
                { label: 'Ver demo · Mesa 7', href: 'http://localhost:3000/m/zona-colonial/7' },
                { label: 'Dashboard', href: 'http://localhost:3000/dashboard' },
              ].map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm transition-colors hover:text-white" style={{ color: '#71717A' }}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Soporte */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: '#52525B' }}>Soporte</h4>
            <ul className="space-y-3">
              {[
                { label: 'Contacto', href: 'mailto:hola@mesero.do' },
                { label: 'WhatsApp soporte', href: 'https://wa.me/18091234567' },
                { label: 'Política de privacidad', href: '#' },
                { label: 'Términos de uso', href: '#' },
                { label: 'Estado del sistema', href: '#' },
              ].map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm transition-colors hover:text-white" style={{ color: '#71717A' }}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: '#52525B' }}>Contacto</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <i className="fa-solid fa-envelope text-xs mt-0.5" style={{ color: '#6366F1' }} />
                <a href="mailto:hola@mesero.do" className="text-sm transition-colors hover:text-white" style={{ color: '#71717A' }}>
                  hola@mesero.do
                </a>
              </li>
              <li className="flex items-start gap-3">
                <i className="fa-brands fa-whatsapp text-xs mt-0.5" style={{ color: '#6366F1' }} />
                <a href="https://wa.me/18091234567" className="text-sm transition-colors hover:text-white" style={{ color: '#71717A' }}>
                  +1 (809) 123-4567
                </a>
              </li>
              <li className="flex items-start gap-3">
                <i className="fa-solid fa-location-dot text-xs mt-0.5" style={{ color: '#6366F1' }} />
                <span className="text-sm" style={{ color: '#71717A' }}>Santo Domingo,<br />República Dominicana</span>
              </li>
            </ul>
            <a href="mailto:hola@mesero.do"
              className="inline-flex items-center gap-2 mt-7 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ background: '#6366F1' }}>
              <i className="fa-solid fa-paper-plane text-xs" />
              Escribenos
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-14 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <p className="text-xs" style={{ color: '#52525B' }}>
            © {new Date().getFullYear()} Mesero SRL · Hecho con ❤️ en República Dominicana
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {[
              { label: 'Privacidad', href: '#' },
              { label: 'Términos', href: '#' },
              { label: 'Cookies', href: '#' },
            ].map((l) => (
              <a key={l.label} href={l.href} className="text-xs transition-colors hover:text-white" style={{ color: '#52525B' }}>
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─────────────────────────── SHARED ─────────────────────────── */

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-4xl sm:text-5xl font-black text-ink tracking-tight text-center leading-tight animate-fade-up">
      {children}
    </h2>
  );
}

function SectionSub({ children }: { children: ReactNode }) {
  return (
    <p className="text-lg text-muted max-w-md mx-auto text-center mt-4 animate-fade-up delay-100">
      {children}
    </p>
  );
}
