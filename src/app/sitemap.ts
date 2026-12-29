import type { MetadataRoute } from 'next';
import { urlSite } from '@/lib/loja';
import { vitrine } from '@/lib/vitrine';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> { const { pecas } = await vitrine(); return ['', '/contato', '/trocas', '/privacidade', ...pecas.map(p => `/peca/${p.slug}`)].map(c => ({ url: urlSite() + c })); }
