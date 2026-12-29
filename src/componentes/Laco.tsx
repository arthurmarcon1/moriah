/** Laço de cetim vinho das etiquetas e sacolas da loja. */
export const Laco = ({ className }: { className?: string }) => <svg className={className} viewBox="0 0 112 62" aria-hidden="true"><path d="M53 27 28 61l5-15-14 4z" fill="#64101a" /><path d="M59 27l25 34-5-15 14 4z" fill="#64101a" /><path d="M54 24C40 4 14-2 8 8s4 26 14 26 24-4 32-10z" fill="#8e1b28" /><path d="M58 24C72 4 98-2 104 8s-4 26-14 26-24-4-32-10z" fill="#8e1b28" /><path d="M52 23C40 14 24 10 20 15s4 13 12 13 14-2 20-5zM60 23c12-9 28-13 32-8s-4 13-12 13-14-2-20-5z" fill="#64101a" /><rect x="49" y="16" width="14" height="16" rx="5" fill="#a62635" /></svg>;
/** Cabide dourado que prende a peça no trilho. */
export const Cabide = () => <svg className="cabide" viewBox="0 0 120 58" aria-hidden="true"><path d="M60 30v-9c0-4 9-5 9-12a9 9 0 0 0-18 0" fill="none" stroke="#c4a660" strokeWidth="3" strokeLinecap="round" /><path d="M60 29C44 38 18 45 8 52c-4 4 0 6 4 6h96c4 0 8-2 4-6-10-7-36-14-52-23z" fill="#d18e4f" /><path d="M60 29C44 38 18 45 8 52" fill="none" stroke="#f3e3c0" strokeOpacity=".55" strokeWidth="1.5" /></svg>;
/** Etiqueta de tecido costurada, com texto correndo. */
export function Fita({ textos, inverso }: { textos: string[]; inverso?: boolean }) {
  const volta = <span>{textos.map(t => <span key={t}>{t}</span>)}</span>;
  return <div className={`fita ${inverso ? 'inverso' : ''}`} aria-hidden="true"><div>{volta}{volta}{volta}{volta}</div></div>;
}
