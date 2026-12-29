import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { publicada, urlSite } from '@/lib/loja';
import './globals.css';

const serif = localFont({ variable: '--fonte-serif', display: 'swap', src: [{ path: '../fontes/playfair-display-latin-400-normal.woff2', weight: '400', style: 'normal' }, { path: '../fontes/playfair-display-latin-400-italic.woff2', weight: '400', style: 'italic' }] });
const sans = localFont({ variable: '--fonte-sans', display: 'swap', src: [{ path: '../fontes/montserrat-latin-400-normal.woff2', weight: '400' }, { path: '../fontes/montserrat-latin-500-normal.woff2', weight: '500' }, { path: '../fontes/montserrat-latin-600-normal.woff2', weight: '600' }] });

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(urlSite()),
    title: { default: 'Moriah: moda cristã em Santa Maria', template: '%s | Moriah' },
    description: 'Moda cristã feminina em Santa Maria. Elegância com propósito, do casual ao elegante.',
    openGraph: { siteName: 'Moriah', locale: 'pt_BR', type: 'website', images: ['/fotos/parede-moriah.webp'] },
    robots: publicada() ? undefined : { index: false, follow: false },
  };
}
export const viewport: Viewport = { themeColor: '#423d17' };
export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}><body>{children}</body></html>;
}
