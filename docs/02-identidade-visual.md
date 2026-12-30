# Identidade visual

Tudo foi observado no @moriah.brasil em 28/12/2026. A cliente ainda precisa enviar o manual ou os arquivos originais.

## Cores
Medidas nas fotos e artes, então são aproximações, não códigos oficiais.

| Nome | Código | De onde veio | Uso |
|---|---|---|---|
| Oliva | `#423d17` | etiquetas de preço das artes | botões, faixas, textos de marca |
| Oliva fundo | `#2f2c11` | sombra da oliva | rodapé |
| Parede | `#635e37` | parede da loja | abertura |
| Musgo | `#515c4b` | capas dos destaques | faixa de apoio |
| Dourado | `#c4a660` | capa do destaque e letreiro | fios, foco, detalhes |
| Creme | `#f6f1eb` | capa do destaque "Looks" | fundo da página |
| Champanhe | `#f3e3c0` | textos claros das artes | texto sobre oliva |
| Areia | `#ebe4d8` | creme mais fechado | fundo do kit |
| Aviso | `#6b4e12` | dourado escurecido | erros e estoque baixo |

Sem vermelho nem vinho em nenhuma parte da interface, a pedido (30/12/2026).

## Tipografia
- **Playfair Display 400**, com uma palavra em itálico no título. É a mais próxima, com licença livre, da serifa que elas usam nas artes.
- **Montserrat 400, 500 e 600** para textos e botões.
- Arquivos e licenças em `id-visual/fontes/`.

## Logo
`id-visual/logo/` tem uma **recriação** do nome com o lema, feita em Playfair. Serve para o protótipo. Troque pelo arquivo original antes de publicar.

## Elementos próprios
- Parede oliva com letreiro dourado: aparece nas fotos da abertura, nunca desenhada.
- Nada de ilustração: sem laço, cabide, etiqueta, monte ou fita. O destaque vem da foto, da tipografia e do movimento.

## Fotos
- `id-visual/fotos-instagram/`: capturas do perfil, com cerca de 590px de largura. Boas para protótipo, pequenas para produção.
- `prototipo/img/`: recortes já sem as etiquetas de preço.
- `id-visual/referencias/`: artes completas, para consulta.
- Para o site final, peça as fotos originais do celular ou da câmera, sem texto por cima, e a autorização de uso de imagem das modelos.

## Terceira versão do site (30/12/2026)
A segunda versão (monte, arara com cabides, fitas e passarela vinho) foi trocada por uma mais séria e sóbria, a pedido. O fluxo de compra continua o mesmo.
- **Abertura:** título de um lado e foto inteira do outro, trocando de look na mesma parede da loja.
- **Versículo:** Gênesis 22:14 só em tipografia, com as palavras acendendo na rolagem.
- **Movimento:** fotos que se revelam de baixo para cima, looks que andam de lado, foto da loja que se abre e o letreiro do rodapé. Sem balanço, pulo ou rotação.
- Toda animação respeita "movimento reduzido" do aparelho e o botão "Pausar animações".
- **Fotos inteiras:** nada de recorte por layout; cada foto usa a proporção original.
- `public/fotos/`: nas 12 peças à venda e em `manequins`, a etiqueta de preço ou o texto da arte foi removido digitalmente e o trecho coberto foi **reconstruído por IA** (LaMa), depois ampliado com Real-ESRGAN. Barra, lateral ou fundo nesse trecho são aproximação. Serve para o protótipo: antes de vender, troque pelas fotos originais.
