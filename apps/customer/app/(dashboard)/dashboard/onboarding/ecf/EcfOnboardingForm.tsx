'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ContributorType = 'PERSONA_FISICA' | 'PERSONA_JURIDICA';
type EcfType = 'E31' | 'E32' | 'E34';

interface Step1Data {
  businessName: string;
  rnc: string;
  fiscalAddress: string;
  contributorType: ContributorType | '';
  ecfTypes: EcfType[];
}

interface Step2Data {
  legalRepName: string;
  legalRepCedula: string;
  legalRepPosition: string;
  registroMercantil: File | null;
  cedulaCopy: File | null;
}

interface Step3Data {
  taxRepSameAsLegal: boolean;
  taxRepName: string;
  taxRepEmail: string;
  taxRepPhone: string;
  taxRepMobile: string;
  taxRepAddress: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STEPS = ['Datos Fiscales', 'Representante Legal', 'Representante Tributario', 'Confirmacion y Pago'] as const;

function isValidRnc(v: string): boolean {
  const digits = v.replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 11;
}

function isValidCedula(v: string): boolean {
  return /^\d{2,3}-?\d{7}-?\d$/.test(v.replace(/\s/g, ''));
}

function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

function isValidFile(f: File | null): string | null {
  if (!f) return 'Archivo requerido';
  if (f.size > MAX_FILE_SIZE) return 'El archivo excede 10 MB';
  if (!ALLOWED_FILE_TYPES.includes(f.type)) return 'Solo PDF, JPG o PNG';
  return null;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EcfOnboardingForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Step 1
  const [step1, setStep1] = useState<Step1Data>({
    businessName: '',
    rnc: '',
    fiscalAddress: '',
    contributorType: '',
    ecfTypes: ['E32'],
  });

  // Step 2
  const [step2, setStep2] = useState<Step2Data>({
    legalRepName: '',
    legalRepCedula: '',
    legalRepPosition: '',
    registroMercantil: null,
    cedulaCopy: null,
  });

  // Step 3
  const [step3, setStep3] = useState<Step3Data>({
    taxRepSameAsLegal: true,
    taxRepName: '',
    taxRepEmail: '',
    taxRepPhone: '',
    taxRepMobile: '',
    taxRepAddress: '',
  });

  // ---------------------------------------------------------------------------
  // Validation per step
  // ---------------------------------------------------------------------------

  function validateStep1(): boolean {
    const e: Record<string, string> = {};
    if (!step1.businessName.trim()) e.businessName = 'Requerido';
    if (!step1.rnc.trim()) e.rnc = 'Requerido';
    else if (!isValidRnc(step1.rnc)) e.rnc = 'RNC debe tener 9-11 digitos';
    if (!step1.fiscalAddress.trim()) e.fiscalAddress = 'Requerido';
    if (!step1.contributorType) e.contributorType = 'Selecciona un tipo';
    if (step1.ecfTypes.length === 0) e.ecfTypes = 'Selecciona al menos uno';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep2(): boolean {
    const e: Record<string, string> = {};
    if (!step2.legalRepName.trim()) e.legalRepName = 'Requerido';
    if (!step2.legalRepCedula.trim()) e.legalRepCedula = 'Requerido';
    else if (!isValidCedula(step2.legalRepCedula)) e.legalRepCedula = 'Formato: XX-XXXXXXX-X';
    if (!step2.legalRepPosition.trim()) e.legalRepPosition = 'Requerido';
    const rmErr = isValidFile(step2.registroMercantil);
    if (rmErr) e.registroMercantil = rmErr;
    const cErr = isValidFile(step2.cedulaCopy);
    if (cErr) e.cedulaCopy = cErr;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep3(): boolean {
    if (step3.taxRepSameAsLegal) {
      setErrors({});
      return true;
    }
    const e: Record<string, string> = {};
    if (!step3.taxRepName.trim()) e.taxRepName = 'Requerido';
    if (!step3.taxRepEmail.trim()) e.taxRepEmail = 'Requerido';
    else if (!isValidEmail(step3.taxRepEmail)) e.taxRepEmail = 'Email invalido';
    if (!step3.taxRepPhone.trim()) e.taxRepPhone = 'Requerido';
    if (!step3.taxRepMobile.trim()) e.taxRepMobile = 'Requerido';
    if (!step3.taxRepAddress.trim()) e.taxRepAddress = 'Requerido';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const validators = [validateStep1, validateStep2, validateStep3];

  function goNext() {
    const validate = validators[step];
    if (step < 3 && validate && validate()) {
      setStep(step + 1);
    }
  }

  function goPrev() {
    if (step > 0) {
      setErrors({});
      setStep(step - 1);
    }
  }

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const fd = new FormData();
      // Step 1
      fd.append('businessName', step1.businessName);
      fd.append('rnc', step1.rnc);
      fd.append('fiscalAddress', step1.fiscalAddress);
      fd.append('contributorType', step1.contributorType);
      fd.append('ecfTypes', JSON.stringify(step1.ecfTypes));
      // Step 2
      fd.append('legalRepName', step2.legalRepName);
      fd.append('legalRepCedula', step2.legalRepCedula);
      fd.append('legalRepPosition', step2.legalRepPosition);
      if (step2.registroMercantil) fd.append('registroMercantil', step2.registroMercantil);
      if (step2.cedulaCopy) fd.append('cedulaCopy', step2.cedulaCopy);
      // Step 3
      fd.append('taxRepSameAsLegal', String(step3.taxRepSameAsLegal));
      if (!step3.taxRepSameAsLegal) {
        fd.append('taxRepName', step3.taxRepName);
        fd.append('taxRepEmail', step3.taxRepEmail);
        fd.append('taxRepPhone', step3.taxRepPhone);
        fd.append('taxRepMobile', step3.taxRepMobile);
        fd.append('taxRepAddress', step3.taxRepAddress);
      }

      const res = await fetch('/api/dashboard/ecf/onboarding', {
        method: 'POST',
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Error desconocido' }));
        setSubmitError(data.error ?? 'Error al enviar');
        return;
      }

      const data: { success: boolean; redirectTo?: string } = await res.json();
      if (data.success && data.redirectTo) {
        router.push(data.redirectTo);
      }
    } catch {
      setSubmitError('Error de red. Intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  }

  // ---------------------------------------------------------------------------
  // ECF type toggle
  // ---------------------------------------------------------------------------

  function toggleEcfType(t: EcfType) {
    setStep1((prev) => ({
      ...prev,
      ecfTypes: prev.ecfTypes.includes(t)
        ? prev.ecfTypes.filter((x) => x !== t)
        : [...prev.ecfTypes, t],
    }));
  }

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------

  function FieldError({ name }: { name: string }) {
    const msg = errors[name];
    if (!msg) return null;
    return <p className="text-xs text-red-500 mt-1">{msg}</p>;
  }

  function FilePreview({ file }: { file: File | null }) {
    if (!file) return null;
    return (
      <div className="mt-1 text-xs text-muted flex items-center gap-2">
        <span className="truncate max-w-[200px]">{file.name}</span>
        <span className="text-muted/60">({formatFileSize(file.size)})</span>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Step renderers
  // ---------------------------------------------------------------------------

  function renderStep1() {
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Razon social / nombre comercial *</label>
          <input
            type="text"
            value={step1.businessName}
            onChange={(e) => setStep1({ ...step1, businessName: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Mi Restaurante SRL"
          />
          <FieldError name="businessName" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">RNC *</label>
          <input
            type="text"
            value={step1.rnc}
            onChange={(e) => setStep1({ ...step1, rnc: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="123456789"
          />
          <FieldError name="rnc" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Direccion fiscal *</label>
          <textarea
            value={step1.fiscalAddress}
            onChange={(e) => setStep1({ ...step1, fiscalAddress: e.target.value })}
            rows={3}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            placeholder="Calle Principal #123, Sector, Ciudad"
          />
          <FieldError name="fiscalAddress" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-2">Tipo de contribuyente *</label>
          <div className="flex gap-4">
            {(['PERSONA_FISICA', 'PERSONA_JURIDICA'] as const).map((ct) => (
              <label key={ct} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="contributorType"
                  checked={step1.contributorType === ct}
                  onChange={() => setStep1({ ...step1, contributorType: ct })}
                  className="accent-indigo-500"
                />
                <span className="text-sm">{ct === 'PERSONA_FISICA' ? 'Persona Fisica' : 'Persona Juridica'}</span>
              </label>
            ))}
          </div>
          <FieldError name="contributorType" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-2">Tipos de e-CF a emitir *</label>
          <div className="space-y-2">
            {([
              { value: 'E32' as EcfType, label: 'E32 - Consumidor Final', rec: true },
              { value: 'E31' as EcfType, label: 'E31 - Credito Fiscal', rec: false },
              { value: 'E34' as EcfType, label: 'E34 - Nota de Credito', rec: false },
            ]).map((item) => (
              <label key={item.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={step1.ecfTypes.includes(item.value)}
                  onChange={() => toggleEcfType(item.value)}
                  className="accent-indigo-500"
                />
                <span className="text-sm">{item.label}</span>
                {item.rec && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">
                    Recomendado
                  </span>
                )}
              </label>
            ))}
          </div>
          <FieldError name="ecfTypes" />
        </div>
      </div>
    );
  }

  function renderStep2() {
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Nombre del representante legal *</label>
          <input
            type="text"
            value={step2.legalRepName}
            onChange={(e) => setStep2({ ...step2, legalRepName: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <FieldError name="legalRepName" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Cedula *</label>
          <input
            type="text"
            value={step2.legalRepCedula}
            onChange={(e) => setStep2({ ...step2, legalRepCedula: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="00-0000000-0"
          />
          <FieldError name="legalRepCedula" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Cargo *</label>
          <input
            type="text"
            value={step2.legalRepPosition}
            onChange={(e) => setStep2({ ...step2, legalRepPosition: e.target.value })}
            className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Gerente General"
          />
          <FieldError name="legalRepPosition" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Registro Mercantil * <span className="text-muted font-normal">(PDF, JPG o PNG, max 10 MB)</span></label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setStep2({ ...step2, registroMercantil: e.target.files?.[0] ?? null })}
            className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
          />
          <FilePreview file={step2.registroMercantil} />
          <FieldError name="registroMercantil" />
        </div>

        <div>
          <label className="block text-sm font-medium text-ink mb-1">Copia cedula o poder especial * <span className="text-muted font-normal">(PDF, JPG o PNG, max 10 MB)</span></label>
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setStep2({ ...step2, cedulaCopy: e.target.files?.[0] ?? null })}
            className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
          />
          <FilePreview file={step2.cedulaCopy} />
          <FieldError name="cedulaCopy" />
        </div>
      </div>
    );
  }

  function renderStep3() {
    return (
      <div className="space-y-5">
        <label className="flex items-center gap-3 cursor-pointer p-3 border border-line rounded-lg hover:bg-gray-50 transition-colors">
          <input
            type="checkbox"
            checked={!step3.taxRepSameAsLegal}
            onChange={() => setStep3({ ...step3, taxRepSameAsLegal: !step3.taxRepSameAsLegal })}
            className="accent-indigo-500"
          />
          <span className="text-sm font-medium">El Representante Tributario es diferente al Representante Legal</span>
        </label>

        {step3.taxRepSameAsLegal ? (
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 text-sm text-indigo-800">
            El Representante Legal sera utilizado como Representante Tributario.
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Nombre completo *</label>
              <input
                type="text"
                value={step3.taxRepName}
                onChange={(e) => setStep3({ ...step3, taxRepName: e.target.value })}
                className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <FieldError name="taxRepName" />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Email *</label>
              <input
                type="email"
                value={step3.taxRepEmail}
                onChange={(e) => setStep3({ ...step3, taxRepEmail: e.target.value })}
                className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <FieldError name="taxRepEmail" />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Telefono de contacto *</label>
              <input
                type="tel"
                value={step3.taxRepPhone}
                onChange={(e) => setStep3({ ...step3, taxRepPhone: e.target.value })}
                className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <FieldError name="taxRepPhone" />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Numero movil / flota *</label>
              <input
                type="tel"
                value={step3.taxRepMobile}
                onChange={(e) => setStep3({ ...step3, taxRepMobile: e.target.value })}
                className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <FieldError name="taxRepMobile" />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Direccion de residencia *</label>
              <textarea
                value={step3.taxRepAddress}
                onChange={(e) => setStep3({ ...step3, taxRepAddress: e.target.value })}
                rows={3}
                className="w-full border border-line rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
              <FieldError name="taxRepAddress" />
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderStep4() {
    return (
      <div className="space-y-6">
        {/* Summary */}
        <div className="bg-white border border-line rounded-xl p-5 space-y-4">
          <h3 className="font-semibold text-ink">Resumen de datos</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted">Razon social</span>
              <div className="font-medium">{step1.businessName}</div>
            </div>
            <div>
              <span className="text-muted">RNC</span>
              <div className="font-medium">{step1.rnc}</div>
            </div>
            <div className="col-span-2">
              <span className="text-muted">Direccion fiscal</span>
              <div className="font-medium">{step1.fiscalAddress}</div>
            </div>
            <div>
              <span className="text-muted">Tipo de contribuyente</span>
              <div className="font-medium">
                {step1.contributorType === 'PERSONA_FISICA' ? 'Persona Fisica' : 'Persona Juridica'}
              </div>
            </div>
            <div>
              <span className="text-muted">Tipos e-CF</span>
              <div className="font-medium">{step1.ecfTypes.join(', ')}</div>
            </div>
          </div>

          <hr className="border-line" />

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted">Representante legal</span>
              <div className="font-medium">{step2.legalRepName}</div>
            </div>
            <div>
              <span className="text-muted">Cedula</span>
              <div className="font-medium">{step2.legalRepCedula}</div>
            </div>
            <div>
              <span className="text-muted">Cargo</span>
              <div className="font-medium">{step2.legalRepPosition}</div>
            </div>
            <div>
              <span className="text-muted">Documentos</span>
              <div className="font-medium">
                {step2.registroMercantil?.name ?? '-'}, {step2.cedulaCopy?.name ?? '-'}
              </div>
            </div>
          </div>

          {!step3.taxRepSameAsLegal && (
            <>
              <hr className="border-line" />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted">Rep. tributario</span>
                  <div className="font-medium">{step3.taxRepName}</div>
                </div>
                <div>
                  <span className="text-muted">Email</span>
                  <div className="font-medium">{step3.taxRepEmail}</div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* What's included */}
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl p-6 text-white">
          <div className="text-center mb-4">
            <div className="text-3xl font-bold">DOP 12,000</div>
            <div className="text-indigo-200 text-sm mt-1">Pago único de onboarding</div>
          </div>
          <ul className="space-y-2.5 text-sm">
            {[
              'Proceso de certificación DGII',
              'Firma Digital ante INDOTEL',
              'Configuración en plataforma e-CF',
              'Soporte dedicado durante el proceso',
              'Almacenamiento 10 años',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 shrink-0 text-indigo-300" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2">
                  <path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bank transfer details */}
        <div className="border border-amber-200 bg-amber-50 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-sm font-semibold text-amber-900">Realiza la transferencia para iniciar el proceso</span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-amber-700">Banco</span>
              <span className="font-semibold text-amber-900">Banco Popular Dominicano</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-700">Número de cuenta</span>
              <span className="font-mono font-bold text-amber-900 tracking-wider">14749260039</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-700">Titular</span>
              <span className="font-semibold text-amber-900">Cristian Perez</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-700">Cédula</span>
              <span className="font-semibold text-amber-900">223-0145180-7</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-700">Monto</span>
              <span className="font-bold text-amber-900">DOP 12,000.00</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-700">Concepto</span>
              <span className="font-semibold text-amber-900">Onboarding e-CF</span>
            </div>
          </div>
          <p className="text-xs text-amber-700 mt-3 pt-3 border-t border-amber-200">
            Envía el comprobante de pago a <strong>hola@mesero.do</strong> con tu nombre de restaurante. El proceso inicia en 24 horas hábiles.
          </p>
        </div>

        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <p className="text-xs text-muted text-center">
          Al enviar confirmas que la información es correcta. El proceso toma 7–14 días hábiles.
        </p>
      </div>
    );
  }

  const stepRenderers = [renderStep1, renderStep2, renderStep3, renderStep4];

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------

  return (
    <form onSubmit={handleSubmit}>
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                i <= step
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-muted'
              }`}
            >
              {i + 1}
            </div>
            <span className={`text-xs font-medium hidden sm:inline ${i <= step ? 'text-ink' : 'text-muted'}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <div className="w-6 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      {/* Step content */}
      {stepRenderers[step] ? stepRenderers[step]() : null}

      {/* Navigation */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-line">
        <button
          type="button"
          onClick={goPrev}
          disabled={step === 0}
          className="px-4 py-2 rounded-lg text-sm font-medium text-muted hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Anterior
        </button>

        {step < 3 ? (
          <button
            type="button"
            onClick={goNext}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            Siguiente
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? 'Enviando...' : 'Confirmar y enviar documentación'}
          </button>
        )}
      </div>
    </form>
  );
}
