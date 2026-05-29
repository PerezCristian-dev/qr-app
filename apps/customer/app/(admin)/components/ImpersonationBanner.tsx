'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ImpersonationBanner() {
  const [active, setActive] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setActive(document.cookie.includes('mesero_impersonate='));
  }, []);

  if (!active) return null;

  async function stopImpersonating() {
    await fetch('/api/admin/impersonate/stop', { method: 'POST' });
    router.refresh();
    setActive(false);
  }

  return (
    <div className="bg-red-600 text-white text-xs font-semibold px-4 py-2 flex items-center justify-between shrink-0">
      <span>⚠️ Estás impersonando un tenant</span>
      <button onClick={stopImpersonating} className="underline hover:no-underline">
        Salir de impersonación
      </button>
    </div>
  );
}
