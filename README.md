# Moriah: loja virtual

Pacote de partida do site da Moriah (@moriah.brasil, moda cristã, Santa Maria/RS).

| Pasta | O que tem |
|---|---|
| `prototipo/` | Protótipo navegável. Abra `index.html` no navegador. |
| `id-visual/` | Logo recriado em SVG, fontes, fotos do Instagram e artes de referência |
| `docs/` | Escopo, identidade visual, catálogo e perguntas para a cliente |
| `supabase/schema.sql` | Banco com reserva e baixa automática de estoque |
| `prompts/` | Um prompt por etapa, na ordem |
| `CLAUDE.md` | Regras que o Claude Code lê sozinho em toda sessão |

## Como usar

1. Extraia o zip, abra a pasta no VS Code e crie o repositório no GitHub.
2. Faça o primeiro commit com tudo como está.
3. No Claude Code, mande: `Leia o CLAUDE.md e execute o prompts/01-base.md`.
4. Confira o resultado, faça o commit e siga para o próximo prompt.

Antes da cliente fechar, só o `prototipo/` já pode ir para a Vercel como prévia. Os prompts 01 em diante são para depois do fechamento.

## Loja (Next.js)

```bash
npm install
npm run banco:local   # terminal 1: Supabase local, sem Docker (Linux ou WSL)
npm run dev           # terminal 2: http://localhost:3000
```

O primeiro `banco:local` cria o `.env.local` com pagamento simulado. Painel em `/painel`: `loja@exemplo.com`, senha `moriah-local` (só no seu computador).

| Comando | O que faz |
|---|---|
| `npm run conferir` | lint, tipos, testes e build |
| `node testes/navegador.mjs loja` ou `painel` | percorre o site no navegador, com o banco local e o site no ar. Rode só no banco local: ele cria pedidos e muda estoque. |
| `npm run tipos:banco` | recria os tipos depois de uma migração |

## Demonstração para a cliente (Cloudflare Workers)

`npm run demo` gera em `.demo/out` uma versão só de arquivos estáticos, com as mesmas telas da loja. Não usa banco, login nem chave: estoque, pedidos e painel ficam no navegador de quem abre. O que muda em relação à loja está em `demo/`.

No Cloudflare, em Workers, importe o repositório e use:

| Campo | Valor |
|---|---|
| Nome do projeto | `moriah` (igual ao `name` de `wrangler.jsonc`) |
| Build command | `npm run demo` |
| Deploy command | `npx wrangler deploy` |
| Variável de build | `NEXT_PUBLIC_SITE_URL` com o endereço final, sem barra no fim. Faz a foto aparecer na prévia do link |

Para testar aqui: `npm run demo`, `npx wrangler dev` e `node testes/demo.mjs`.

## Loja de verdade

Para publicar, siga `docs/05-colocar-no-ar.md`.
