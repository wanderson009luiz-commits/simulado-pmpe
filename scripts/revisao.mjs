// Revisão às cegas do banco: exporta as questões com alternativas embaralhadas e sem gabarito;
// o revisor responde e a comparação mostra onde ele discordou.
// Uso: node scripts/revisao.mjs exportar <pasta> <nome...>      (nome = arquivo de data/q sem .js, aceita prefixo)
//      node scripts/revisao.mjs comparar <respostas.json>
// respostas.json: { "respostas": { "<id>": "C" }, "duvidas": { "<id>": "por quê" } }
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { criarRng, embaralhar } from '../js/rng.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PASTA_Q = join(RAIZ, 'data', 'q');
const LETRAS = ['A', 'B', 'C', 'D', 'E'];
const ordem = (id) => embaralhar(criarRng(`revisao:${id}`), [0, 1, 2, 3, 4]);

async function questoes(arquivo) {
  return (await import(pathToFileURL(join(PASTA_Q, arquivo)).href)).default;
}

const texto = (q) => [
  `### ${q.id} [${q.t}]`,
  q.c ? `Texto de apoio: ${q.c}` : null,
  q.q,
  ...ordem(q.id).map((alt, i) => `${LETRAS[i]}) ${q.o[alt]}`),
].filter(Boolean).join('\n');

const [modo, destino, ...nomes] = process.argv.slice(2);

if (modo === 'exportar') {
  const pasta = resolve(destino);
  mkdirSync(pasta, { recursive: true });
  const arquivos = readdirSync(PASTA_Q).filter((a) => nomes.some((n) => a === `${n}.js` || a.startsWith(`${n}-`))).sort();
  let total = 0;
  for (const a of arquivos) {
    const lista = await questoes(a);
    total += lista.length;
    writeFileSync(join(pasta, a.replace(/\.js$/, '.txt')), `${lista.map(texto).join('\n\n')}\n`);
  }
  console.log(`${total} questões em ${arquivos.length} arquivos: ${pasta}`);
} else if (modo === 'comparar') {
  const { respostas = {}, duvidas = {} } = JSON.parse(readFileSync(resolve(destino), 'utf8'));
  const porId = new Map();
  for (const a of readdirSync(PASTA_Q).filter((x) => x.endsWith('.js'))) {
    for (const q of await questoes(a)) porId.set(q.id, { q, arquivo: a });
  }
  let iguais = 0;
  for (const [id, letra] of Object.entries(respostas)) {
    const item = porId.get(id);
    if (!item) { console.log(`${id}: não existe no banco`); continue; }
    const perm = ordem(id);
    const marcada = perm[LETRAS.indexOf(String(letra).toUpperCase())];
    if (marcada === 0) { iguais += 1; continue; }
    console.log(`DIVERGE ${id} (data/q/${item.arquivo})\n  revisor: ${item.q.o[marcada] ?? letra}\n  gabarito: ${item.q.o[0]}`);
  }
  for (const [id, motivo] of Object.entries(duvidas)) console.log(`DÚVIDA ${id} (data/q/${porId.get(id)?.arquivo}): ${motivo}`);
  console.log(`${iguais} de ${Object.keys(respostas).length} iguais ao gabarito`);
} else {
  console.log('uso: exportar <pasta> <nome...> | comparar <respostas.json>');
  process.exitCode = 1;
}
