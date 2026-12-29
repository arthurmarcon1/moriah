import 'server-only';
import { mercadopago } from './mercadopago';
import { simulado } from './simulado';
import type { Provedor } from './tipos';
export const modoSimulado = () => process.env.PAGAMENTO_PROVEDOR === 'simulado' && process.env.VERCEL_ENV !== 'production';
export const provedor = (): Provedor => modoSimulado() ? simulado : mercadopago;
