'use client';
export default function Erro({ reset }: { reset: () => void }) { return <main className="faixa"><div className="pedido"><h1>Algo <i>não funcionou</i></h1><p style={{ marginBottom: 24 }}>Tente de novo em instantes. Se você já pagou, seu pedido está guardado.</p><button className="bt" onClick={reset}>Tentar de novo</button></div></main>; }
