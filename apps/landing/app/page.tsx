// Mesero landing page — modern dark design, indigo accent, scroll animations.

import type { ReactNode } from 'react';
import Navbar from './Navbar';
import ScrollReveal from './ScrollReveal';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Hero />
        <StatsBar />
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
      <div
        className="absolute inset-0 scale-90 blur-3xl rounded-full animate-float-glow"
        style={{ background: 'radial-gradient(circle, #6366F1, transparent)' }}
      />
      <div
        className="relative animate-float"
        style={{ filter: 'drop-shadow(0 40px 80px rgba(99,102,241,0.3))' }}
      >
        <div
          className="rounded-[2.8rem] border-[5px] bg-ink overflow-hidden"
          style={{ borderColor: '#27272A', aspectRatio: '9/19.5' }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-ink rounded-b-2xl z-10" />
          <div className="absolute right-[-5px] top-20 w-[3px] h-10 rounded-l-sm bg-zinc-700" />
          <div className="absolute left-[-5px] top-16 w-[3px] h-7 rounded-r-sm bg-zinc-700" />
          <div className="absolute left-[-5px] top-24 w-[3px] h-7 rounded-r-sm bg-zinc-700" />

          <div className="absolute inset-0 overflow-hidden" style={{ background: '#09090B' }}>
            <div className="flex justify-between items-center px-5 pt-8 pb-3">
              <span className="text-[10px] font-semibold text-white">9:41</span>
              <div className="flex items-center gap-1">
                <i className="fa-solid fa-signal text-white text-[8px]" />
                <i className="fa-solid fa-wifi text-white text-[8px]" />
                <i className="fa-solid fa-battery-full text-white text-[8px]" />
              </div>
            </div>

            <div className="mx-3 mb-3 rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' }}>
              <div className="px-3 py-3">
                <div className="text-[8px] font-medium text-white/60 mb-0.5">Mesa 7 · mesero.do</div>
                <div className="text-[13px] font-black text-white leading-tight">Sabor Criollo</div>
                <div className="text-[8px] text-white/60 mt-0.5">Santo Domingo · Abierto ahora</div>
              </div>
            </div>

            <div className="px-3 flex gap-1.5 mb-2.5">
              {['Desayunos', 'Almuerzos', 'Bebidas'].map((c, i) => (
                <span key={c} className="text-[8px] font-semibold px-2 py-1 rounded-full"
                  style={i === 0 ? { background: '#6366F1', color: '#fff' } : { background: '#27272A', color: '#A1A1AA' }}>
                  {c}
                </span>
              ))}
            </div>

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
  const particles = [
    { color: '#6366F1', size: 8,  top: '18%', left: '8%',  anim: 'animate-particle-a', opacity: 0.55 },
    { color: '#818CF8', size: 5,  top: '62%', left: '5%',  anim: 'animate-particle-b', opacity: 0.4  },
    { color: '#06B6D4', size: 6,  top: '38%', left: '14%', anim: 'animate-particle-c', opacity: 0.45 },
    { color: '#6366F1', size: 4,  top: '78%', left: '22%', anim: 'animate-particle-a', opacity: 0.35 },
    { color: '#818CF8', size: 10, top: '12%', left: '88%', anim: 'animate-particle-b', opacity: 0.5  },
    { color: '#06B6D4', size: 5,  top: '55%', left: '92%', anim: 'animate-particle-c', opacity: 0.4  },
    { color: '#6366F1', size: 7,  top: '82%', left: '80%', anim: 'animate-particle-a', opacity: 0.3  },
    { color: '#818CF8', size: 4,  top: '30%', left: '96%', anim: 'animate-particle-b', opacity: 0.45 },
  ];

  return (
    <section id="inicio" className="relative min-h-screen flex items-center pt-14 overflow-hidden bg-ink bg-grid-pattern">
      {/* Animated gradient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-gradient-shift"
        style={{
          background: 'radial-gradient(ellipse 90% 60% at 40% -5%, rgba(99,102,241,0.45) 0%, transparent 55%), radial-gradient(ellipse 60% 40% at 80% 20%, rgba(6,182,212,0.12) 0%, transparent 50%)',
          backgroundSize: '300% 300%',
        }}
      />
      {/* Bottom fade */}
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 right-0 h-40"
        style={{ background: 'linear-gradient(to bottom, transparent, #09090B)' }} />

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          aria-hidden
          className={`pointer-events-none absolute rounded-full ${p.anim}`}
          style={{
            width: p.size,
            height: p.size,
            top: p.top,
            left: p.left,
            background: p.color,
            opacity: p.opacity,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          }}
        />
      ))}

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
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.04] tracking-tight mb-6 animate-fade-up">
              El menú QR que
              <br />
              convierte mesas
              <br />
              en <span className="gradient-text">ventas.</span>
            </h1>

            <p className="text-lg text-zinc-400 leading-relaxed mb-8 max-w-lg animate-fade-up delay-200">
              Tus clientes escanean, ordenan y pagan desde el celular — sin app, sin espera.{' '}
              <span className="text-white font-medium">Mesero lleva el pedido directo a cocina.</span>
            </p>

            <div className="flex flex-wrap gap-3 mb-10 animate-fade-up delay-300">
              <a href="http://localhost:3000/m/zona-colonial/7" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold text-[15px] transition-all hover:opacity-90 active:scale-95 animate-pulse-glow relative overflow-hidden"
                style={{ background: '#6366F1' }}>
                <span className="absolute inset-0 animate-shimmer pointer-events-none rounded-xl" />
                <i className="fa-solid fa-qrcode text-sm relative z-10" />
                <span className="relative z-10">Ver demo · Mesa 7</span>
              </a>
              <a href="mailto:meserord@gmail.com"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-[15px] text-zinc-300 border transition-all hover:text-white hover:border-zinc-500 active:scale-95"
                style={{ borderColor: '#3F3F46', background: 'rgba(255,255,255,0.04)' }}>
                Hablar con ventas
              </a>
            </div>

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

/* ─────────────────────────── STATS BAR ─────────────────────────── */

function StatsBar() {
  const stats = [
    { value: '3',      label: 'ciudades activas',    accent: '#818CF8' },
    { value: '100%',   label: 'sin app · web pura',  accent: '#06B6D4' },
    { value: '< 30m',  label: 'primer pedido live',  accent: '#F59E0B' },
  ];

  return (
    <div className="bg-ink border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8">
        <div className="grid grid-cols-3 divide-x" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          {stats.map((s, i) => (
            <ScrollReveal key={s.label} direction="up" delay={i * 120}>
              <div className="flex flex-col items-center py-2 px-4 text-center">
                <span className="text-3xl sm:text-4xl font-black tabular-nums" style={{ color: s.accent }}>
                  {s.value}
                </span>
                <span className="text-xs sm:text-sm text-zinc-500 mt-1 font-medium">{s.label}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </div>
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
        <ScrollReveal direction="up">
          <SectionHeadingRaw>Así de simple</SectionHeadingRaw>
        </ScrollReveal>
        <ScrollReveal direction="up" delay={100}>
          <SectionSubRaw>De cero a tu primer pedido digital en menos de 30 minutos.</SectionSubRaw>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-5 mt-14 relative">
          {/* Animated dashed connector line (desktop only) */}
          <div className="hidden md:block absolute top-10 left-[calc(33.33%-10px)] right-[calc(33.33%-10px)] pointer-events-none" style={{ height: '2px' }}>
            <svg width="100%" height="2" className="overflow-visible">
              <line
                x1="0" y1="1" x2="100%" y2="1"
                stroke="rgba(99,102,241,0.3)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
                style={{ strokeDashoffset: 200, animation: 'dash-draw 1.8s ease 0.5s forwards' }}
              />
            </svg>
          </div>

          {steps.map((step, i) => (
            <ScrollReveal key={step.num} direction="up" delay={i * 150}>
              <div className="group relative bg-white rounded-2xl border border-line p-7 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 h-full">
                <div className="text-4xl font-black mb-5 tabular-nums step-num-glow">
                  {step.num}
                </div>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5 text-white text-base icon-shimmer transition-all duration-300 group-hover:scale-110"
                  style={{ background: '#6366F1', boxShadow: '0 0 0 0 rgba(99,102,241,0)' }}>
                  {step.icon}
                </div>
                <h3 className="text-base font-bold text-ink mb-2">{step.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
                <div className="absolute inset-x-0 bottom-0 h-0.5 rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'linear-gradient(90deg, #6366F1, #818CF8)' }} />
              </div>
            </ScrollReveal>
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
        <ScrollReveal direction="up">
          <SectionHeadingRaw>Todo lo que necesitas</SectionHeadingRaw>
        </ScrollReveal>
        <ScrollReveal direction="up" delay={100}>
          <SectionSubRaw>Diseñado para la realidad de los restaurantes dominicanos.</SectionSubRaw>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-14">
          {features.map((f, i) => (
            <ScrollReveal key={f.title} direction="up" delay={(i % 3) * 100}>
              <div className="group bg-bg-2 rounded-2xl border border-line p-6 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default h-full">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-5 text-sm text-white icon-shimmer transition-all duration-300 group-hover:scale-110 group-hover:shadow-indigo-glow"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}
                >
                  {f.icon}
                </div>
                <h3 className="text-[15px] font-bold text-ink mb-2">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── PRICING ─────────────────────────── */

const starterFeatures = [
  'Menú digital ilimitado',
  'QR por mesa',
  'Pedidos en tiempo real',
  'Dashboard básico',
  '1 restaurante',
];

const proFeatures = [
  { text: 'Todo lo del plan Starter', highlight: false },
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
        <ScrollReveal direction="up">
          <SectionHeadingRaw>Precios transparentes</SectionHeadingRaw>
        </ScrollReveal>
        <ScrollReveal direction="up" delay={100}>
          <SectionSubRaw>Planes claros. Sin sorpresas. Crece con tu negocio.</SectionSubRaw>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-5 mt-14">
          {/* Starter */}
          <ScrollReveal direction="left" delay={100}>
            <div className="relative group bg-white rounded-2xl border-2 p-8 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden"
              style={{ borderColor: '#E4E4E7' }}>
              {/* Hover top accent */}
              <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'linear-gradient(90deg, #6366F1, #818CF8)' }} />
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-bold uppercase tracking-widest text-muted">Starter</div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-accent-soft text-accent">Más popular</span>
              </div>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-5xl font-black text-ink">1,000</span>
                <div className="flex flex-col mb-1.5">
                  <span className="text-xs font-bold text-muted">DOP</span>
                  <span className="text-xs text-muted">/mes</span>
                </div>
              </div>
              <div className="text-sm text-muted mb-7">Para empezar a crecer</div>
              <ul className="space-y-3 flex-1 mb-8">
                {starterFeatures.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-ink">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: 'rgba(99,102,241,0.12)' }}>
                      <i className="fa-solid fa-check text-[9px]" style={{ color: '#6366F1' }} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <a href="http://localhost:3000/dashboard/register"
                className="w-full py-3.5 rounded-xl font-bold text-sm text-center text-white transition-all hover:opacity-90 active:scale-95 relative overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)', boxShadow: '0 4px 20px rgba(99,102,241,0.35)' }}>
                Empezar ahora
              </a>
              <p className="text-center text-xs text-muted mt-3">+ 3% por transacción con tarjeta</p>
            </div>
          </ScrollReveal>

          {/* PRO — featured */}
          <ScrollReveal direction="scale" delay={150}>
            <div className="relative rounded-2xl p-8 flex flex-col text-white h-full transition-all duration-300 hover:-translate-y-2"
              style={{ background: 'linear-gradient(145deg, #1E1B4B 0%, #09090B 60%)' }}>
              {/* Animated border glow */}
              <div className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{ boxShadow: '0 0 0 1.5px rgba(99,102,241,0.6), 0 32px 64px rgba(99,102,241,0.25)' }} />
              {/* Top shimmer line */}
              <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                style={{ background: 'linear-gradient(90deg, #4F46E5, #818CF8, #6366F1)' }} />
              {/* "Recomendado" badge */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <span className="text-[10px] font-black px-3 py-1 rounded-full text-white whitespace-nowrap"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)', boxShadow: '0 4px 12px rgba(99,102,241,0.5)' }}>
                  ★ RECOMENDADO
                </span>
              </div>
              <div className="text-xs font-bold uppercase tracking-widest text-indigo-300 mb-4 relative mt-2">PRO</div>
              <div className="flex items-end gap-1 mb-1 relative">
                <span className="text-5xl font-black text-white">1,500</span>
                <div className="flex flex-col mb-1.5">
                  <span className="text-xs font-bold text-indigo-300">DOP</span>
                  <span className="text-xs text-white/50">/mes</span>
                </div>
              </div>
              <div className="text-sm text-white/50 mb-7 relative">Para restaurantes serios</div>
              <ul className="space-y-3 flex-1 mb-8 relative">
                {proFeatures.map((f) => (
                  <li key={f.text} className="flex items-center gap-2.5 text-sm">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: 'rgba(99,102,241,0.3)' }}>
                      <i className="fa-solid fa-check text-[9px] text-indigo-300" />
                    </div>
                    <span className={f.highlight ? 'font-semibold text-indigo-200' : 'text-white/80'}>{f.text}</span>
                  </li>
                ))}
              </ul>
              <a href="mailto:meserord@gmail.com"
                className="relative w-full py-3.5 rounded-xl font-bold text-sm text-center text-indigo-900 transition-all hover:opacity-90 active:scale-95 overflow-hidden"
                style={{ background: 'linear-gradient(135deg, #c7d2fe, #a5b4fc)', boxShadow: '0 4px 20px rgba(99,102,241,0.4)' }}>
                Hablar con ventas
              </a>
            </div>
          </ScrollReveal>

          {/* e-CF */}
          <ScrollReveal direction="right" delay={200}>
            <div className="relative rounded-2xl p-8 flex flex-col h-full overflow-hidden transition-all duration-300 hover:-translate-y-1"
              style={{ background: 'linear-gradient(145deg, #0F172A 0%, #1E1B4B 50%, #0F172A 100%)' }}>
              {/* Glow border */}
              <div className="absolute inset-0 rounded-2xl pointer-events-none"
                style={{ boxShadow: '0 0 0 1.5px rgba(250,204,21,0.4), 0 32px 64px rgba(250,204,21,0.1)' }} />
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                style={{ background: 'linear-gradient(90deg, transparent 0%, #FACC15 50%, transparent 100%)' }} />

              <div className="relative flex items-center justify-between mb-4">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FACC15' }}>e-CF</div>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full" style={{ background: 'rgba(250,204,21,0.15)', color: '#FACC15', border: '1px solid rgba(250,204,21,0.3)' }}>
                  Facturación DGII
                </span>
              </div>
              <div className="flex items-end gap-1 mb-1 relative">
                <span className="text-5xl font-black text-white">2,500</span>
                <div className="flex flex-col mb-1.5">
                  <span className="text-xs font-bold" style={{ color: 'rgba(250,204,21,0.8)' }}>DOP</span>
                  <span className="text-xs text-white/50">/mes</span>
                </div>
              </div>
              <div className="text-sm mb-1 relative font-medium" style={{ color: 'rgba(250,204,21,0.7)' }}>
                + DOP 12,000 onboarding único
              </div>
              <div className="text-sm text-white/40 mb-7 relative">Cumple con la Ley 32-23</div>
              <ul className="space-y-3 flex-1 mb-8 relative">
                {ecfFeatures.map((f) => (
                  <li key={f.text} className="flex items-center gap-2.5 text-sm">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: 'rgba(250,204,21,0.2)' }}>
                      <i className="fa-solid fa-check text-[9px]" style={{ color: '#FACC15' }} />
                    </div>
                    <span className={f.highlight ? 'font-semibold text-white' : 'text-white/70'}>{f.text}</span>
                  </li>
                ))}
              </ul>
              <a href="mailto:meserord@gmail.com"
                className="relative w-full py-3.5 rounded-xl font-bold text-sm text-center transition-all hover:opacity-90 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #FACC15, #F59E0B)', color: '#0F172A', boxShadow: '0 4px 20px rgba(250,204,21,0.3)' }}>
                Solicitar e-CF
              </a>
              <p className="text-center text-xs mt-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
                Proceso de certificación: 7–14 días hábiles
              </p>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal direction="up" delay={400}>
          <div className="mt-8 max-w-2xl mx-auto">
            <div className="rounded-xl border p-4 flex items-start gap-3"
              style={{ borderColor: 'rgba(250,204,21,0.2)', background: 'rgba(250,204,21,0.04)' }}>
              <i className="fa-solid fa-triangle-exclamation text-sm mt-0.5" style={{ color: '#FACC15' }} />
              <p className="text-sm text-muted">
                <span className="font-semibold text-ink">Ley 32-23 —</span> La DGII exige Facturación Electrónica (e-CF) para todas las PyMEs antes del{' '}
                <span className="font-semibold text-ink">15 de mayo 2026.</span> Mesero gestiona todo el proceso de certificación por ti.
              </p>
            </div>
          </div>
        </ScrollReveal>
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
        <ScrollReveal direction="scale">
          <div className="flex justify-center gap-1.5 mb-8" style={{ color: '#FBBF24' }}>
            {[0,1,2,3,4].map((i) => <i key={i} className="fa-solid fa-star text-lg" />)}
          </div>
        </ScrollReveal>

        {/* Stat callouts */}
        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          <ScrollReveal direction="left" delay={100}>
            <div className="rounded-2xl border p-5 text-left" style={{ borderColor: 'rgba(99,102,241,0.2)', background: 'rgba(99,102,241,0.06)' }}>
              <div className="text-3xl font-black mb-1" style={{ color: '#818CF8' }}>↑ 40%</div>
              <div className="text-sm text-zinc-400">ticket promedio por mesa</div>
            </div>
          </ScrollReveal>
          <ScrollReveal direction="right" delay={100}>
            <div className="rounded-2xl border p-5 text-left" style={{ borderColor: 'rgba(99,102,241,0.2)', background: 'rgba(99,102,241,0.06)' }}>
              <div className="text-3xl font-black mb-1" style={{ color: '#818CF8' }}>−60%</div>
              <div className="text-sm text-zinc-400">tiempo de espera en mesa</div>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal direction="up" delay={150}>
          <div className="text-6xl font-serif leading-none mb-4" style={{ color: 'rgba(99,102,241,0.4)' }}>&ldquo;</div>
          <blockquote className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-snug mb-10 tracking-tight -mt-6">
            Desde que pusimos los QR, los meseros atienden el doble de mesas.
            Los clientes ordenan solos y los pedidos llegan{' '}
            <span style={{ color: '#818CF8' }}>directo a cocina.</span>
          </blockquote>
        </ScrollReveal>

        {/* Author with ping ring */}
        <ScrollReveal direction="up" delay={250}>
          <div className="flex items-center justify-center gap-3">
            <div className="relative shrink-0">
              {/* Ping ring */}
              <div
                className="absolute inset-0 rounded-full animate-ping-ring"
                style={{ background: 'rgba(99,102,241,0.35)' }}
              />
              <div className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm relative z-10"
                style={{ background: 'linear-gradient(135deg, #6366F1, #4F46E5)' }}>
                CM
              </div>
            </div>
            <div className="text-left">
              <div className="text-sm font-semibold text-white">Carlos M.</div>
              <div className="text-xs text-zinc-500">Dueño · Sabor Criollo, Santo Domingo</div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}

/* ─────────────────────────── FINAL CTA ─────────────────────────── */

function FinalCta() {
  return (
    <section className="py-24 sm:py-32 bg-white relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 80% at 50% 100%, rgba(99,102,241,0.07) 0%, transparent 70%)' }} />
      <div className="relative max-w-3xl mx-auto px-5 sm:px-8 text-center">
        <ScrollReveal direction="up">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-ink tracking-tight mb-5 leading-tight">
            Empieza con Mesero
            <br />hoy mismo.
          </h2>
        </ScrollReveal>
        <ScrollReveal direction="up" delay={100}>
          <p className="text-lg text-muted mb-10 max-w-xl mx-auto leading-relaxed">
            Configura tu menú en <span className="text-ink font-semibold">30 minutos</span>.
            Sin contrato. Cancela cuando quieras.
          </p>
        </ScrollReveal>
        <ScrollReveal direction="scale" delay={200}>
          <a href="http://localhost:3000/dashboard/register"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-white font-bold text-base transition-all hover:opacity-90 active:scale-95 animate-pulse-glow relative overflow-hidden"
            style={{ background: '#6366F1' }}>
            <span className="absolute inset-0 animate-shimmer pointer-events-none rounded-xl" />
            <span className="relative z-10">Empezar ahora</span>
            <i className="fa-solid fa-arrow-right relative z-10" />
          </a>
        </ScrollReveal>
        <ScrollReveal direction="up" delay={400}>
          <div className="mt-8">
            <a href="mailto:meserord@gmail.com"
              className="text-sm text-muted hover:text-ink transition-colors">
              ¿Preguntas?{' '}
              <span className="underline underline-offset-2">meserord@gmail.com</span>
            </a>
          </div>
        </ScrollReveal>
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

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: '#52525B' }}>Soporte</h4>
            <ul className="space-y-3">
              {[
                { label: 'Contacto', href: 'mailto:meserord@gmail.com' },
                { label: 'WhatsApp soporte', href: 'https://wa.me/18293630026' },
                { label: 'Política de privacidad', href: '/privacidad' },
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

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: '#52525B' }}>Contacto</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <i className="fa-solid fa-envelope text-xs mt-0.5" style={{ color: '#6366F1' }} />
                <a href="mailto:meserord@gmail.com" className="text-sm transition-colors hover:text-white" style={{ color: '#71717A' }}>
                  meserord@gmail.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <i className="fa-brands fa-whatsapp text-xs mt-0.5" style={{ color: '#6366F1' }} />
                <a href="https://wa.me/18293630026" className="text-sm transition-colors hover:text-white" style={{ color: '#71717A' }}>
                  +1 (829) 363-0026
                </a>
              </li>
              <li className="flex items-start gap-3">
                <i className="fa-solid fa-location-dot text-xs mt-0.5" style={{ color: '#6366F1' }} />
                <span className="text-sm" style={{ color: '#71717A' }}>Santo Domingo,<br />República Dominicana</span>
              </li>
            </ul>
            <a href="mailto:meserord@gmail.com"
              className="inline-flex items-center gap-2 mt-7 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ background: '#6366F1' }}>
              <i className="fa-solid fa-paper-plane text-xs" />
              Escribenos
            </a>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <p className="text-xs" style={{ color: '#52525B' }}>
            © {new Date().getFullYear()} Mesero SRL · Hecho con ❤️ en República Dominicana
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {[
              { label: 'Privacidad', href: '/privacidad' },
              { label: 'Términos', href: '#' },
              { label: 'Cookies', href: '/privacidad#cookies' },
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

function SectionHeadingRaw({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-4xl sm:text-5xl font-black text-ink tracking-tight text-center leading-tight">
      {children}
    </h2>
  );
}

function SectionSubRaw({ children }: { children: ReactNode }) {
  return (
    <p className="text-lg text-muted max-w-md mx-auto text-center mt-4">
      {children}
    </p>
  );
}
