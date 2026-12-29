import { z } from 'zod';
const texto = (min: number, max: number, erro: string) => z.string().trim().min(min, erro).max(max, 'Texto muito longo.');
export const digitos = (t: string) => t.replace(/\D/g, '');
export const esquemaCliente = z.object({
  nome: texto(3, 100, 'Informe seu nome.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Confira o e-mail.').max(160)),
  telefone: z.string().transform(digitos).refine(t => t.length === 10 || t.length === 11, 'Informe o telefone com DDD.'),
});
export const esquemaEndereco = z.object({
  cep: z.string().transform(digitos).refine(t => t.length === 8, 'O CEP tem 8 números.'),
  rua: texto(3, 120, 'Informe a rua.'), numero: texto(1, 12, 'Informe o número.'),
  complemento: z.string().trim().max(80).default(''), bairro: texto(2, 80, 'Informe o bairro.'),
  cidade: texto(2, 80, 'Informe a cidade.'), uf: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'Use a sigla do estado.'),
});
export type Endereco = z.infer<typeof esquemaEndereco>;
export const errosPorCampo = (e: z.ZodError) => Object.fromEntries(e.issues.map(i => [String(i.path.at(-1)), i.message]));
