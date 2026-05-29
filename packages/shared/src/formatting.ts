/**
 * Currency, date, and phone formatting helpers.
 */

import type { Locale } from './types';

/** Display centavos as Dominican peso, e.g. RD$1,250 */
export function formatDOP(cents: number): string {
  return 'RD$' + Math.round(cents / 100).toLocaleString('es-DO');
}

/** Display centavos with two decimals, e.g. RD$1,250.50 */
export function formatDOPDecimal(cents: number): string {
  const value = cents / 100;
  return (
    'RD$' +
    value.toLocaleString('es-DO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function formatTime(date: Date | string, locale: Locale = 'es'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString(locale === 'es' ? 'es-DO' : 'en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(date: Date | string, locale: Locale = 'es'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale === 'es' ? 'es-DO' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Normalize a Dominican phone to digits-only, prefixed with country code. */
export function normalizeDOPhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  if (!digits) return null;
  // 10 digits = local 809-...
  if (digits.length === 10) return '+1' + digits;
  // 11 digits starting with 1
  if (digits.length === 11 && digits.startsWith('1')) return '+' + digits;
  // 12 digits starting with 1 (already with +)
  if (digits.length === 12 && digits.startsWith('1')) return '+' + digits.slice(0, 11);
  return null;
}
