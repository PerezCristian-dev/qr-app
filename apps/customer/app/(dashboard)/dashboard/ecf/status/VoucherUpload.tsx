'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export function VoucherUpload() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setFileName(file.name);
    setLoading(true);

    const form = new FormData();
    form.append('voucher', file);

    const res = await fetch('/api/dashboard/ecf/voucher', { method: 'POST', body: form });
    const json = await res.json() as { ok?: boolean; error?: string };

    setLoading(false);

    if (!res.ok) {
      setError(json.error ?? 'Error al subir el comprobante.');
      setFileName(null);
      return;
    }

    // Refresh server component to show PENDING_REVIEW state
    router.refresh();
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  return (
    <div className="mt-5">
      <div className="text-sm font-semibold text-amber-900 mb-3">Subir comprobante de pago</div>

      <div
        className="border-2 border-dashed border-amber-300 rounded-xl p-6 text-center cursor-pointer hover:border-amber-500 hover:bg-amber-100/50 transition-colors"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={handleChange}
        />

        {loading ? (
          <div className="flex items-center justify-center gap-2 text-amber-700 text-sm">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a10 10 0 0110 10" strokeLinecap="round" />
            </svg>
            Subiendo...
          </div>
        ) : fileName ? (
          <div className="text-sm text-amber-800 font-medium">{fileName}</div>
        ) : (
          <>
            <svg className="w-8 h-8 text-amber-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="text-sm font-medium text-amber-800">Arrastra tu comprobante aquí</div>
            <div className="text-xs text-amber-600 mt-1">PDF, JPG o PNG · máx. 10 MB</div>
          </>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-600 mt-2">{error}</p>
      )}

      <p className="text-xs text-amber-700 mt-3">
        Al subir el comprobante tu solicitud pasa automáticamente a revisión.
      </p>
    </div>
  );
}
