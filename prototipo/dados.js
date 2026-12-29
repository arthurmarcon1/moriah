// Dados do protótipo. ex:true = preço de exemplo (ainda não confirmado pela loja).
// Os preços sem "ex" foram publicados no @moriah.brasil em dezembro/2026. Tamanhos e quantidades são todos de exemplo.
const CATEGORIAS = ['Vestidos', 'Saias', 'Blusas', 'Calças e conjuntos', 'Calçados', 'Para eles'];
const PRODUTOS = [
  { id: 'floral-marinho', nome: 'Vestido floral marinho', cat: 'Vestidos', preco: 139.9, ex: true, fotos: ['vestido-floral-marinho-1', 'vestido-floral-marinho-2'], desc: 'Decote V com barrado trabalhado, cintura com amarração e barra florida.', grade: { P: 2, M: 3, G: 2, GG: 1 } },
  { id: 'floral-azul', nome: 'Vestido floral azul', cat: 'Vestidos', preco: 129.9, ex: true, fotos: ['vestido-floral-azul-1'], desc: 'Floral miúdo em azul claro, manga curta solta e amarração na cintura.', grade: { P: 1, M: 2, G: 3, GG: 1 } },
  { id: 'floral-branco', nome: 'Vestido floral branco', cat: 'Vestidos', preco: 129.9, ex: true, fotos: ['vestido-floral-branco-1'], desc: 'Fundo claro com flores azuis, babado na barra e amarração na cintura.', grade: { P: 2, M: 0, G: 1, GG: 2 } },
  { id: 'verde', nome: 'Vestido verde de alcinha', cat: 'Vestidos', preco: 89.9, fotos: ['vestido-verde'], desc: 'Alcinha fina, cintura marcada e saia rodada no verde da Moriah.', grade: { P: 2, M: 2, G: 2, GG: 0 } },
  { id: 'preto', nome: 'Vestido preto', cat: 'Vestidos', preco: 79.9, fotos: ['vestido-preto'], desc: 'O pretinho do dia a dia, com recorte e leve babado na barra.', grade: { P: 1, M: 3, G: 2, GG: 2 } },
  { id: 'longo-vermelho', nome: 'Vestido longo vermelho', cat: 'Vestidos', preco: 189.9, ex: true, fotos: ['vestido-tomara-que-caia-1', 'vestido-tomara-que-caia-2'], desc: 'Longo com pregas suaves a partir da cintura.', grade: { P: 1, M: 1, G: 2, GG: 1 } },
  { id: 'longo-fivela', nome: 'Vestido longo com fivela', cat: 'Vestidos', preco: 199.9, ex: true, fotos: ['vestido-frente-unica-1', 'vestido-frente-unica-2'], desc: 'Gola alta frente única e fivela dourada na cintura.', grade: { P: 0, M: 1, G: 2, GG: 1 } },
  { id: 'saia-midi', nome: 'Saia midi verde', cat: 'Saias', preco: 69.9, ex: true, fotos: ['saia-midi-verde'], desc: 'Midi com cós elástico e fenda frontal.', grade: { P: 2, M: 4, G: 3, GG: 2 } },
  { id: 'saia-canelada', nome: 'Saia canelada', cat: 'Saias', preco: 69.9, fotos: ['saia-canelada'], desc: 'Malha canelada com cós elástico. Em preto e terracota.', grade: { P: 3, M: 2, G: 2, GG: 1 } },
  { id: 'saia-lapis', nome: 'Saia lápis vinho', cat: 'Saias', preco: 79.9, ex: true, fotos: ['saia-lapis-vinho-1', 'saia-lapis-vinho-2'], desc: 'Corte lápis na altura do joelho, uma combinação clássica.', grade: { P: 2, M: 2, G: 1, GG: 0 } },
  { id: 'regata', nome: 'Regata ribana', cat: 'Blusas', preco: 49.9, fotos: ['regata-ribana'], desc: 'Ribana encorpada que combina com tudo. Off white, preta, verde e nude.', grade: { P: 4, M: 5, G: 4, GG: 2 } },
  { id: 'tshirt', nome: 'T-shirt Bellagio', cat: 'Blusas', preco: 49.9, fotos: ['t-shirt-bellagio'], desc: 'Estampa de limões sicilianos. Em rosa, off white e azul.', grade: { P: 3, M: 3, G: 2, GG: 1 } },
  { id: 'blusa-linho', nome: 'Blusa linho', cat: 'Blusas', preco: 59.9, fotos: ['blusa-linho'], desc: 'Decote V e toque leve. Em marinho, areia e verde.', grade: { P: 2, M: 3, G: 3, GG: 2 } },
  { id: 'colete', nome: 'Colete texturizado', cat: 'Blusas', preco: 89.9, ex: true, fotos: ['colete-1', 'colete-2'], desc: 'Para usar aberto sobre a regata, do trabalho ao passeio.', grade: { P: 1, M: 2, G: 1, GG: 0 } },
  { id: 'conjunto', nome: 'Conjunto colete e pantalona', cat: 'Calças e conjuntos', preco: 189.9, ex: true, fotos: ['conjunto-colete-pantalona-1', 'conjunto-colete-pantalona-2'], desc: 'Colete e pantalona no mesmo tecido texturizado, para usar junto ou separado.', grade: { P: 1, M: 2, G: 2, GG: 1 } },
  { id: 'flare', nome: 'Calça jeans flare', cat: 'Calças e conjuntos', preco: 149.9, ex: true, fotos: ['calca-flare-1', 'calca-flare-2'], desc: 'Jeans escuro de cintura alta com barra levemente aberta.', grade: { 36: 1, 38: 3, 40: 2, 42: 2, 44: 1 } },
  { id: 'mom', nome: 'Calça jeans mom', cat: 'Calças e conjuntos', preco: 149.9, ex: true, fotos: ['calca-mom-1', 'calca-mom-2'], desc: 'Cintura alta e barra dobrada, no jeans azul médio.', grade: { 36: 0, 38: 2, 40: 3, 42: 1, 44: 1 } },
  { id: 'sandalia', nome: 'Sandália Vizzano', cat: 'Calçados', preco: 99.9, fotos: ['sandalia-vizzano'], desc: 'Rasteira prata com tiras entrelaçadas.', grade: { 35: 1, 36: 2, 37: 2, 38: 1, 39: 1 } },
  { id: 'chinelo', nome: 'Chinelo Petite', cat: 'Calçados', preco: 49.9, fotos: ['chinelo-petite'], desc: 'Liso, em branco, preto e areia com glitter.', grade: { 35: 3, 36: 4, 37: 4, 38: 2, 39: 1 } },
  { id: 'chinelo-estampado', nome: 'Chinelo Petite estampado', cat: 'Calçados', preco: 59.9, fotos: ['chinelo-petite-estampado'], desc: 'Estampas coloridas da Petite Jolie.', grade: { 35: 2, 36: 3, 37: 2, 38: 3, 39: 0 } },
  { id: 'polo', nome: 'Polo Mormaii', cat: 'Para eles', preco: 119.9, fotos: ['polo-mormaii', 'polo-mormaii-cores'], desc: 'Piquet encorpado. Cinza, verde, marinho, off white e bordô.', grade: { P: 2, M: 3, G: 3, GG: 2 } },
  { id: 'camiseta-mormaii', nome: 'Camiseta Mormaii', cat: 'Para eles', preco: 99.9, fotos: ['camiseta-mormaii'], desc: 'Malha macia com bordado discreto no peito.', grade: { P: 1, M: 2, G: 3, GG: 1 } },
  { id: 'camiseta-mmt', nome: 'Camiseta MMT Brand', cat: 'Para eles', preco: 49.9, fotos: ['camiseta-mmt'], desc: 'Básica do dia a dia. Em bege, preto, terracota e vinho.', grade: { P: 4, M: 4, G: 5, GG: 3 } }
];
const KIT = { preco: 99.9, saias: ['saia-midi', 'saia-canelada'], blusas: ['regata', 'tshirt'] };
const ENTREGAS = [
  { id: 'retirada', nome: 'Retirar na loja', info: 'Santa Maria', valor: 0 },
  { id: 'local', nome: 'Entrega em Santa Maria', info: 'valor de exemplo', valor: 12 },
  { id: 'correios', nome: 'Envio pelos Correios', info: 'valor de exemplo', valor: 24.9 }
];
const CONTATO = { whatsapp: 'https://wa.link/ci8373', instagram: 'https://www.instagram.com/moriah.brasil/' };
