import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mesero Dashboard',
  description: 'Panel de administración para restaurantes Mesero',
  icons: { icon: '/mesero-mark.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
