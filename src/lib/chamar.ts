/** Conversa da sacola com o servidor. A demonstração (demo/) troca este arquivo por um que responde no navegador. */
export const chamar = (rota: '/api/sacola' | '/api/pedidos', corpo: unknown) => fetch(rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
