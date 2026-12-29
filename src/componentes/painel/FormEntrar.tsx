'use client';
import { useActionState } from 'react';
import { entrar } from '@/app/painel/acoes';
export function FormEntrar() {
  const [erro, acao, indo] = useActionState(entrar, null);
  return <form action={acao}><label className="campo">E-mail<input name="email" type="email" autoComplete="username" required /></label><label className="campo">Senha<input name="senha" type="password" autoComplete="current-password" required /></label>{erro && <p className="alerta" role="alert">{erro}</p>}<button className="bt cheio" disabled={indo}>{indo ? 'Entrando...' : 'Entrar'}</button></form>;
}
