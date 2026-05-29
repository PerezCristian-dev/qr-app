'use client';

import { useEffect, useState } from 'react';

function LogoMark({ scrolled }: { scrolled: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)' }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          {/* QR corner marks */}
          <rect x="2" y="2" width="5" height="5" rx="1" fill="white" opacity="0.95"/>
          <rect x="11" y="2" width="5" height="5" rx="1" fill="white" opacity="0.95"/>
          <rect x="2" y="11" width="5" height="5" rx="1" fill="white" opacity="0.95"/>
          {/* Center dot pattern */}
          <rect x="3.5" y="3.5" width="2" height="2" rx="0.3" fill="#6366F1"/>
          <rect x="12.5" y="3.5" width="2" height="2" rx="0.3" fill="#6366F1"/>
          <rect x="3.5" y="12.5" width="2" height="2" rx="0.3" fill="#6366F1"/>
          {/* Bottom-right data dots */}
          <rect x="11" y="11" width="2" height="2" rx="0.5" fill="white" opacity="0.9"/>
          <rect x="14" y="11" width="2" height="2" rx="0.5" fill="white" opacity="0.9"/>
          <rect x="11" y="14" width="2" height="2" rx="0.5" fill="white" opacity="0.9"/>
          <rect x="14" y="14" width="2" height="2" rx="0.5" fill="white" opacity="0.5"/>
        </svg>
      </div>
      <span className={`font-bold tracking-tight text-[15px] transition-colors duration-300 ${scrolled ? 'text-ink' : 'text-white'}`}>
        Mesero
      </span>
    </div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = scrolled
    ? 'text-muted hover:text-ink hover:bg-line-2'
    : 'text-white/70 hover:text-white hover:bg-white/10';

  const dividerClass = scrolled ? 'bg-line' : 'bg-white/20';

  const loginClass = scrolled
    ? 'text-muted hover:text-ink hover:bg-line-2'
    : 'text-white/70 hover:text-white hover:bg-white/10';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-xl border-b border-line shadow-sm'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between">
        <a href="#inicio">
          <LogoMark scrolled={scrolled} />
        </a>
        <nav className="hidden sm:flex items-center gap-0.5">
          {[
            { label: 'Cómo funciona', href: '#como-funciona' },
            { label: 'Funcionalidades', href: '#funcionalidades' },
            { label: 'Precios', href: '#precios' },
          ].map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 rounded-lg ${navLinkClass}`}
            >
              {l.label}
            </a>
          ))}
          <div className={`w-px h-5 mx-2 transition-colors duration-300 ${dividerClass}`} />
          <a
            href="http://localhost:3000/dashboard/login"
            className={`px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 rounded-lg ${loginClass}`}
          >
            Iniciar sesión
          </a>
          <a
            href="http://localhost:3000/dashboard/register"
            className="ml-1 px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90 active:scale-95 shadow-sm"
            style={{ background: '#6366F1' }}
          >
            Empezar gratis
          </a>
        </nav>
      </div>
    </header>
  );
}
