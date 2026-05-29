/**
 * QR landing page — what diners see when they scan a table QR.
 *
 * URL: /m/[restaurantSlug]/[tableNumber]?qr=[qrToken]
 *
 * Server component: validates URL, loads restaurant + menu from Postgres,
 * then hands off to <MeseroApp /> for the interactive flow.
 */

import { notFound } from 'next/navigation';
import { MeseroApp } from './MeseroApp';
import { resolveTenantFromQR } from '@/lib/tenant';
import { loadRestaurantMenu } from '@/lib/repositories/menu';

interface PageProps {
  params: { restaurantSlug: string; tableNumber: string };
  searchParams: { qr?: string };
}

export const revalidate = 60; // cache menu for 60 seconds

export default async function QRLandingPage({ params, searchParams }: PageProps) {
  const resolved = await resolveTenantFromQR(
    params.restaurantSlug,
    params.tableNumber,
    searchParams.qr,
  );
  if (!resolved) notFound();

  const data = await loadRestaurantMenu(
    resolved.tenantId,
    resolved.restaurantId,
    resolved.tableNumber,
  );

  return (
    <div className="app-frame">
      <MeseroApp
        restaurant={data.restaurant}
        categories={data.categories}
        menu={data.menu}
        modifiers={data.modifiers}
      />
    </div>
  );
}
