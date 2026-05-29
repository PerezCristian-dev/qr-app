'use client';

import { useRef, useState } from 'react';

interface LogoUploadProps {
  restaurantId: string;
  currentLogoUrl: string | null;
  restaurantName: string;
}

export default function LogoUpload({ restaurantId, currentLogoUrl, restaurantName }: LogoUploadProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(currentLogoUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(null);
    setSuccess(false);
    setLoading(true);

    const form = new FormData();
    form.append('logo', file);
    form.append('restaurantId', restaurantId);

    const res = await fetch('/api/dashboard/restaurant/logo', { method: 'POST', body: form });
    const json = await res.json() as { logoUrl?: string; error?: string };

    setLoading(false);

    if (!res.ok) {
      setError(json.error ?? 'Error al subir el logo.');
      return;
    }

    setLogoUrl(json.logoUrl ?? null);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  }

  async function handleRemove() {
    setError(null);
    setLoading(true);
    const res = await fetch('/api/dashboard/restaurant/logo', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ restaurantId }),
    });
    setLoading(false);
    if (res.ok) {
      setLogoUrl(null);
    } else {
      const json = await res.json() as { error?: string };
      setError(json.error ?? 'Error al eliminar el logo.');
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div className="flex items-start gap-6">
      {/* Preview */}
      <div className="w-20 h-20 rounded-2xl bg-bg-2 border border-line flex items-center justify-center overflow-hidden shrink-0">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={restaurantName} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl font-bold text-muted">{restaurantName[0]?.toUpperCase()}</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 flex-1">
        <div
          className="border-2 border-dashed border-line rounded-xl p-4 text-center cursor-pointer hover:border-accent transition-colors"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" onChange={handleChange} />
          {loading ? (
            <span className="text-sm text-muted">Subiendo...</span>
          ) : (
            <>
              <span className="text-sm font-medium text-ink">Arrastra tu logo aquí</span>
              <span className="text-xs text-muted block mt-0.5">o haz clic para seleccionar</span>
            </>
          )}
        </div>

        {error && <p className="text-xs text-red-500">{error}</p>}
        {success && <p className="text-xs text-green-600">Logo actualizado correctamente.</p>}

        {logoUrl && (
          <button
            onClick={handleRemove}
            disabled={loading}
            className="text-xs text-muted hover:text-red-500 transition-colors text-left"
          >
            Eliminar logo
          </button>
        )}
      </div>
    </div>
  );
}
