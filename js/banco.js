// Carrega o conteúdo e responde "quais questões existem para este assunto?".
// Um arquivo com defeito é pulado (e anotado em banco.falhas), para não derrubar o app inteiro.
import { QUESTOES, CARTOES, RESUMOS, EXTRAS } from '../data/indice.js?v=dev';
import { TOPICOS, topico } from '../data/topicos.js?v=dev';
import { GERADORES, gerarQuestao } from './geradores/rlm.js?v=dev';

const valida = (q) =>
  q && typeof q.id === 'string' && typeof q.q === 'string' && topico(q.t) && Array.isArray(q.o) && q.o.length === 5;

const juntar = (mapa, chave, item) => (mapa.get(chave) || mapa.set(chave, []).get(chave)).push(item);

// A memória de um gerador é da habilidade (o tipo), não de cada número sorteado.
export const chaveMemoria = (id) => (id.startsWith('ger:') ? id.split(':').slice(0, 2).join(':') : id);
export const ehCartao = (id) => id.startsWith('c-');
export const discDe = (assunto) => assunto.split('.')[0];

export async function carregarBanco(importar = (caminho) => import(caminho)) {
  const falhas = [];
  const modulo = async (caminho) => {
    try {
      return await importar(caminho);
    } catch (erro) {
      falhas.push(`${caminho}: ${erro.message}`);
      return null;
    }
  };
  const ler = async (caminho) => (await modulo(caminho))?.default;
  // Os extras (redação, TAF, edital...) têm várias exportações: guarda o módulo inteiro.
  const [listasQ, listasC, listasR, extras] = await Promise.all([
    Promise.all(QUESTOES.map((f) => ler(`../data/q/${f}?v=dev`))),
    Promise.all(CARTOES.map((f) => ler(`../data/c/${f}?v=dev`))),
    Promise.all(RESUMOS.map((f) => ler(`../data/r/${f}?v=dev`))),
    Promise.all(EXTRAS.map(async (x) => [x, await modulo(`../data/${x}.js?v=dev`)])),
  ]);
  return montarBanco({
    questoes: listasQ.flatMap((l) => l || []),
    cartoes: listasC.flatMap((l) => l || []),
    resumos: Object.assign({}, ...listasR.filter(Boolean)),
    extras: Object.fromEntries(extras.filter(([, v]) => v)),
    falhas,
  });
}

export function montarBanco({ questoes = [], cartoes = [], resumos = {}, extras = {}, falhas = [] }) {
  const porId = new Map();
  const porTopico = new Map();
  for (const q of questoes) {
    if (!valida(q) || porId.has(q.id)) continue;
    porId.set(q.id, q);
    juntar(porTopico, q.t, q);
  }
  const cartaoPorId = new Map();
  const cartoesPorTopico = new Map();
  for (const c of cartoes) {
    if (!c?.id || !topico(c.t) || cartaoPorId.has(c.id)) continue;
    cartaoPorId.set(c.id, c);
    juntar(cartoesPorTopico, c.t, c);
  }
  const geradoresDe = new Map();
  for (const [tipo, g] of Object.entries(GERADORES)) {
    if (topico(g.t) && !topico(g.t).fora) juntar(geradoresDe, g.t, tipo);
  }

  return {
    porId,
    porTopico,
    cartaoPorId,
    cartoesPorTopico,
    geradoresDe,
    resumos,
    extras,
    falhas,
    // Assuntos do edital que têm alguma questão (escrita ou gerada).
    comQuestoes: () => TOPICOS.filter((t) => !t.fora && (porTopico.has(t.id) || geradoresDe.has(t.id))).map((t) => t.id),
    gerar: (tipo) => gerarQuestao(tipo, Math.random().toString(36).slice(2, 8)),
    obter(id) {
      if (id.startsWith('ger:')) {
        const [, tipo, semente] = id.split(':');
        return gerarQuestao(tipo, semente);
      }
      return porId.get(id) || cartaoPorId.get(id) || null;
    },
  };
}
