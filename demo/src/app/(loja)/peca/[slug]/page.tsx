import { PECAS } from '@/lib/vitrine';
export { default, generateMetadata } from './page.original';
export const dynamicParams = false;
export const generateStaticParams = () => PECAS.map(p => ({ slug: p.slug }));
