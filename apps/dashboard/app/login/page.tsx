'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { MeseroLogo } from '@/components/MeseroLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await signIn('resend', { email, callbackUrl: '/dashboard', redirect: false });
    setSubmitting(false);
    if (result?.error) {
      setError(result.error);
    } else {
      window.location.href = '/check-email';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-sm w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-ink flex items-center justify-center">
            <MeseroLogo size={22} variant="mark" className="text-white" />
          </div>
          <div className="font-bold text-lg">Mesero</div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight">Iniciar sesion</h1>
        <p className="mt-2 text-sm text-muted">
          Te enviaremos un enlace magico por correo.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-muted">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full px-4 py-3 bg-bg-2 border border-transparent rounded-xl text-[15px] outline-none focus:bg-white focus:border-ink"
          />
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 px-4 py-3 rounded-xl bg-ink text-white font-semibold disabled:opacity-50"
          >
            {submitting ? 'Enviando...' : 'Enviar enlace magico'}
          </button>
          {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
        </form>

        <p className="mt-6 text-xs text-muted-2">
          No tienes cuenta? Tu manager o dueno debe agregarte primero.
        </p>
      </div>
    </div>
  );
}
