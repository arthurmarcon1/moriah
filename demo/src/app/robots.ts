import type { MetadataRoute } from 'next';
export const dynamic = 'force-static';
// Liberado para a prévia do link funcionar no WhatsApp. Quem segura o Google é o noindex de cada página e de demo/_headers.
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: '*', allow: '/' } }; }
