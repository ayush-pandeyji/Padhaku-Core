// src/app/layout.tsx

import type { Metadata } from 'next';
import './globals.css';
import { QueryProvider } from '../lib/query-provider';

export const metadata: Metadata = {
  title: 'Padhaku Portal - AI-First Academic Intelligence Engine',
  description: 'AI Tutor, Doubt Solver, adaptive quiz sessions and multiplayer challenge boards for Engineering students.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="bg-background text-foreground antialiased min-h-screen flex flex-col">
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
