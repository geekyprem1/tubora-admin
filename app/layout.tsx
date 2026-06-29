import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tubora Admin',
  description: 'Tubora administration console',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light">
      <body className="bg-neutral-50 text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
