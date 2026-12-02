import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'E-Loyalty Card — Digital Stamp & Loyalty Platform',
  description: 'Kartu stamp loyalitas digital elegan untuk bisnis modern.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#1F2A44',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
