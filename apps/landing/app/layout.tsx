import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mesero — Ordena desde tu mesa con un QR',
  description:
    'El sistema de ordenamiento por QR más moderno para restaurantes en República Dominicana. Sin apps, sin filas, sin demoras.',
  openGraph: {
    title: 'Mesero — Ordena desde tu mesa',
    description: 'QR ordering for Dominican restaurants',
    siteName: 'Mesero',
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  themeColor: '#6366F1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"
          crossOrigin="anonymous"
        />
      </head>
      <body className="bg-white text-ink font-sans antialiased">{children}</body>
    </html>
  );
}
