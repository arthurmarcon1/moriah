import type { MetadataRoute } from 'next';
import { publicada, urlSite } from '@/lib/loja';
export const dynamic = 'force-dynamic';
export default function robots(): MetadataRoute.Robots { return publicada() ? { rules: { userAgent: '*', allow: '/', disallow: ['/painel', '/pedido', '/api'] }, sitemap: `${urlSite()}/sitemap.xml` } : { rules: { userAgent: '*', disallow: '/' } }; }
