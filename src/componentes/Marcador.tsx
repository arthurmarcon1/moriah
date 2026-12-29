/** Mostra o dado da loja ou um marcador visível, para nada inventado ir ao ar. */
export const Marcador = ({ valor, falta }: { valor: string | null; falta: string }) => valor ? <>{valor}</> : <span className="marcador">[a confirmar com a loja: {falta}]</span>;
