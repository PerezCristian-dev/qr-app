const STATUS_COLORS: Record<string, string> = {
  // TenantStatus
  PENDING:         'bg-yellow-100 text-yellow-800',
  ACTIVE:          'bg-green-100 text-green-800',
  SUSPENDED:       'bg-red-100 text-red-800',
  CHURNED:         'bg-gray-100 text-gray-500',
  // PricingPlan
  FREE:            'bg-gray-100 text-gray-600',
  PRO:             'bg-indigo-100 text-indigo-700',
  // EcfStatus
  NONE:            'bg-gray-100 text-gray-500',
  PENDING_PAYMENT: 'bg-amber-100 text-amber-800',
  PENDING_REVIEW:  'bg-blue-100 text-blue-700',
  IN_PROGRESS:     'bg-indigo-100 text-indigo-700',
  REJECTED:        'bg-red-100 text-red-700',
  // StaffRole
  OWNER:           'bg-purple-100 text-purple-700',
  MANAGER:         'bg-blue-100 text-blue-700',
  WAITER:          'bg-gray-100 text-gray-600',
  KITCHEN:         'bg-orange-100 text-orange-700',
};

const LABELS: Record<string, string> = {
  PENDING_PAYMENT: 'Pend. Pago',
  PENDING_REVIEW:  'En Revisión',
  IN_PROGRESS:     'En Proceso',
  NONE:            'Sin iniciar',
};

export function StatusBadge({ value }: { value: string }) {
  const color = STATUS_COLORS[value] ?? 'bg-gray-100 text-gray-600';
  const label = LABELS[value] ?? value;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${color}`}>
      {label}
    </span>
  );
}
