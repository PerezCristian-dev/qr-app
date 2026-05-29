'use client';
import { signIn } from 'next-auth/react';
import { useState } from 'react';
import { MeseroLogo } from '@/components/MeseroLogo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await signIn('nodemailer', { email, callbackUrl: '/dashboard', redirect: false });
    setSubmitting(false);
    window.location.href = '/dashboard/check-email';
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-bg-2">
      <div className="max-w-sm w-full bg-white rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl bg-ink flex items-center justify-center">
            <MeseroLogo size={20} variant="mark" className="text-white" />
          </div>
          <div className="font-bold text-xl">Mesero Dashboard</div>
        </div>
        <div className="text-sm text-muted mb-6">Inicia sesión para gestionar tu restaurante.</div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full px-4 py-3 bg-bg-2 border border-line rounded-xl text-[15px] outline-none focus:border-ink"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-3 rounded-xl bg-ink text-white font-semibold disabled:opacity-50"
          >
            {submitting ? 'Enviando...' : 'Enviar enlace mágico'}
          </button>
        </form>
      </div>
    </div>
  );
}
