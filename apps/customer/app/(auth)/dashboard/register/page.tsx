'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { MeseroLogo } from '@/components/MeseroLogo';
import Link from 'next/link';

const PROVINCES = [
  'Distrito Nacional',
  'Santiago',
  'Santo Domingo',
  'La Romana',
  'San Pedro de Macorís',
  'Puerto Plata',
  'La Vega',
  'San Cristóbal',
  'Punta Cana / La Altagracia',
  'Barahona',
  'Otra',
];

export default function RegisterPage() {
  const [step, setStep] = useState<'form' | 'sending' | 'done'>('form');
  const [error, setError] = useState<string | null>(null);

  const [ownerName, setOwnerName] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [email, setEmail] = useState('');
  const [province, setProvince] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStep('sending');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ownerName, restaurantName, email, province }),
    });

    const json = await res.json() as { ok?: boolean; error?: string; email?: string };

    if (!res.ok) {
      setError(json.error ?? 'Ocurrió un error. Intenta de nuevo.');
      setStep('form');
      return;
    }

    // Trigger NextAuth magic link
    await signIn('nodemailer', { email: json.email, callbackUrl: '/dashboard', redirect: false });
    setStep('done');
    // Note: redirect is false so NextAuth won't navigate away — we show the 'done' step instead
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-bg-2">
        <div className="max-w-sm w-full bg-white rounded-2xl p-8 shadow-sm text-center">
          <div className="w-14 h-14 rounded-2xl bg-ink mx-auto flex items-center justify-center mb-4">
            <MeseroLogo size={28} variant="mark" className="text-white" />
          </div>
          <h1 className="text-xl font-bold mb-2">Revisa tu correo</h1>
          <p className="text-sm text-muted mb-1">
            Enviamos un enlace mágico a <strong className="text-ink">{email}</strong>.
          </p>
          <p className="text-sm text-muted mb-6">Haz clic en el enlace para activar tu cuenta. Expira en 15 minutos.</p>
          <button
            onClick={() => { setStep('form'); setError(null); }}
            className="text-sm text-muted underline"
          >
            Usar otro correo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-bg-2">
      <div className="max-w-sm w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-ink mx-auto flex items-center justify-center mb-3">
            <MeseroLogo size={24} variant="mark" className="text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Crea tu cuenta</h1>
          <p className="text-sm text-muted mt-1">Gratis para siempre. Sin tarjeta de crédito.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink-2 uppercase tracking-wider">Tu nombre</label>
            <input
              required
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Juan Rodríguez"
              className="w-full px-4 py-3 bg-bg-2 border border-line rounded-xl text-[15px] outline-none focus:border-ink transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink-2 uppercase tracking-wider">Nombre del restaurante</label>
            <input
              required
              type="text"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              placeholder="Sabor Criollo"
              className="w-full px-4 py-3 bg-bg-2 border border-line rounded-xl text-[15px] outline-none focus:border-ink transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink-2 uppercase tracking-wider">Provincia</label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full px-4 py-3 bg-bg-2 border border-line rounded-xl text-[15px] outline-none focus:border-ink transition-colors appearance-none"
            >
              <option value="">Selecciona tu provincia</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink-2 uppercase tracking-wider">Correo electrónico</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full px-4 py-3 bg-bg-2 border border-line rounded-xl text-[15px] outline-none focus:border-ink transition-colors"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-4 py-3">{error}</p>
          )}

          <button
            type="submit"
            disabled={step === 'sending'}
            className="w-full py-3.5 rounded-xl bg-ink text-white font-semibold text-[15px] disabled:opacity-50 transition-opacity mt-1"
          >
            {step === 'sending' ? 'Creando cuenta...' : 'Crear cuenta gratis →'}
          </button>

          <p className="text-center text-xs text-muted">
            ¿Ya tienes cuenta?{' '}
            <Link href="/dashboard/login" className="text-ink font-semibold underline">
              Inicia sesión
            </Link>
          </p>
        </form>

        <p className="text-center text-xs text-muted mt-4 px-4">
          Al registrarte aceptas nuestros términos de servicio y política de privacidad.
        </p>
      </div>
    </div>
  );
}
