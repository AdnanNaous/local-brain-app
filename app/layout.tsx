import type { Metadata, Viewport } from 'next';
import './globals.css';
import './canvas.css';
import './refinements.css';
import './workspace-flow.css';
import './interaction-flow.css';
import './writing-home.css';
import './one-canvas.css';
import './freedom.css';
import './edge-to-edge.css';

export const metadata: Metadata = {
  title: 'Local Brain · Canvas & notes',
  description: 'A connected canvas for documents, notes, code, drawings, links and workflows.',
  icons: { icon: '/favicon.svg?v=27', apple: '/app-icon-192.png' },
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Local Brain' },
};
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="/fonts.css" /></head><body>{children}</body></html>;
}
