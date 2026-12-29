// O que os números dizem: domínio por assunto, nota prevista, risco de eliminação,
// calibração (certeza x acerto), caderno de erros e constância.
import { CONCURSO } from '../data/concurso.js?v=dev';
import { TOPICOS, topicosDe } from '../data/topicos.js?v=dev';
import { diaNum, diaNumDe, diaDe } from './estado.js?v=dev';
import { ehCartao, chaveMemoria } from './banco.js?v=dev';
import { R } from './memoria.js?v=dev';

const MEIA_VIDA = 0.5 ** (1 / 14); // resposta de 14 dias atrás vale metade

export const dataProva = (estado) => estado.perfil.dataProva || CONCURSO.dataProva;
export const diasAteProva = (estado, agora = Date.now()) => diaNumDe(dataProva(estado)) - diaNum(agora);
export const minimoDe = (n, fracao) => Math.ceil(n * fracao - 1e-9);

// Quantas questões cada assunto deve render na prova (a soma dá as questões da disciplina).
export function pesos() {
  const mapa = new Map();
  for (const d of CONCURSO.disciplinas) {
    const lista = topicosDe(d.id);
    const soma = lista.reduce((s, t) => s + t.peso, 0);
    for (const t of lista) mapa.set(t.id, (d.questoes * t.peso) / soma);
  }
  return mapa;
}

// Só a primeira resposta de cada questão mede o que a pessoa sabe; repetição mede memória.
export function primeiras(respostas) {
  const mapa = new Map();
  for (const r of respostas) if (!ehCartao(r[1]) && !mapa.has(r[1])) mapa.set(r[1], r);
  return mapa;
}

export function dominioTopicos(estado, banco, agora = Date.now()) {
  const soma = new Map();
  for (const [id, [quando, , acerto]] of primeiras(estado.respostas)) {
    const q = banco.obter(id);
    if (!q) continue;
    const peso = MEIA_VIDA ** Math.max(0, (agora - quando) / 864e5);
    const s = soma.get(q.t) || { acertos: 0, total: 0, n: 0, certas: 0 };
    s.acertos += peso * acerto;
    s.total += peso;
    s.n += 1;
    s.certas += acerto;
    soma.set(q.t, s);
  }
  const mapa = new Map();
  for (const t of TOPICOS) {
    if (t.fora) continue;
    const s = soma.get(t.id) || { acertos: 0, total: 0, n: 0, certas: 0 };
    // Sem dado vale o chute (1 em 5); com poucas respostas, ainda puxa para ele.
    mapa.set(t.id, { p: (1 + s.acertos) / (5 + s.total), n: s.n, certas: s.certas });
  }
  return mapa;
}

export function notaPrevista(estado, banco, agora = Date.now()) {
  const dom = dominioTopicos(estado, banco, agora);
  const peso = pesos();
  const disciplinas = CONCURSO.disciplinas.map((d) => {
    let p = 0;
    let n = 0;
    for (const t of topicosDe(d.id)) {
      p += (peso.get(t.id) * dom.get(t.id).p) / d.questoes;
      n += dom.get(t.id).n;
    }
    return { ...d, p, respondidas: n };
  });
  const media = disciplinas.reduce((s, d) => s + d.questoes * d.p, 0);
  const desvio = Math.sqrt(disciplinas.reduce((s, d) => s + d.questoes * d.p * (1 - d.p), 0));
  const total = disciplinas.reduce((s, d) => s + d.questoes, 0);
  const redacoes = estado.redacoes.slice(-2).map((r) => r.total).filter(Number.isFinite);
  return {
    media,
    min: Math.max(0, media - 1.28 * desvio),
    max: Math.min(total, media + 1.28 * desvio),
    total,
    disciplinas,
    dom,
    redacao: redacoes.length ? redacoes.reduce((a, b) => a + b, 0) / redacoes.length : null,
  };
}

// P(X <= k) para X ~ Binomial(n, p).
export function binomialAte(k, n, p) {
  const q = Math.min(Math.max(p, 1e-9), 1 - 1e-9);
  let termo = (1 - q) ** n;
  let soma = termo;
  for (let i = 1; i <= k; i++) {
    termo *= ((n - i + 1) / i) * (q / (1 - q));
    soma += termo;
  }
  return Math.min(1, soma);
}

export function risco(disciplinas) {
  const junta = (lista) => {
    const n = lista.reduce((s, d) => s + d.questoes, 0);
    return { n, p: lista.reduce((s, d) => s + d.questoes * d.p, 0) / n };
  };
  const zero = Object.fromEntries(disciplinas.map((d) => [d.id, (1 - d.p) ** d.questoes]));
  const bloco = Object.fromEntries(CONCURSO.blocos.map((b) => {
    const { n, p } = junta(disciplinas.filter((d) => d.bloco === b));
    return [b, binomialAte(minimoDe(n, CONCURSO.minimos.porBloco) - 1, n, p)];
  }));
  const { n, p } = junta(disciplinas);
  return { zero, bloco, total: binomialAte(minimoDe(n, CONCURSO.minimos.total) - 1, n, p) };
}

export function calibracao(respostas) {
  const r = { 1: { n: 0, certas: 0 }, 2: { n: 0, certas: 0 }, 3: { n: 0, certas: 0 } };
  for (const [, id, acerto, certeza] of respostas) {
    if (ehCartao(id) || !r[certeza]) continue;
    r[certeza].n += 1;
    r[certeza].certas += acerto;
  }
  return r;
}

// Erro ou chute entra no caderno; sai com 2 acertos com certeza, em dias diferentes, depois do último erro.
export function caderno(estado) {
  const mapa = new Map();
  for (const [quando, id, acerto, certeza] of estado.respostas) {
    if (ehCartao(id)) continue;
    const chave = chaveMemoria(id);
    let item = mapa.get(chave);
    if (!acerto || certeza === 1) {
      if (!item) mapa.set(chave, (item = { chave, erros: 0, comCerteza: false, dias: new Set() }));
      Object.assign(item, { id, quando, erros: item.erros + 1 });
      item.dias.clear();
      if (!acerto && certeza === 3) item.comCerteza = true;
    } else if (item && certeza === 3) {
      item.dias.add(diaNum(quando));
      if (item.dias.size >= 2) mapa.delete(chave);
    }
  }
  // Primeiro o erro com certeza (o mais perigoso), depois o teimoso, depois o mais recente.
  return [...mapa.values()]
    .map(({ dias, ...item }) => item)
    .sort((a, b) => b.comCerteza - a.comCerteza || (b.erros >= 4) - (a.erros >= 4) || b.quando - a.quando);
}

export function sequencia(estado, agora = Date.now()) {
  const d = new Date(agora);
  if (!estado.dias[diaDe(d.getTime())]) d.setDate(d.getDate() - 1); // hoje ainda pode entrar
  let n = 0;
  while (estado.dias[diaDe(d.getTime())]) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// Chance média de lembrar, no dia da prova, o que já foi estudado (sem revisar de novo).
export function memoriaNaProva(estado, agora = Date.now()) {
  const dias = Math.max(0, diasAteProva(estado, agora));
  const valores = Object.values(estado.itens).map((it) => R(dias + Math.max(0, (agora - it.ult) / 864e5), it));
  if (!valores.length) return null;
  return {
    n: valores.length,
    media: valores.reduce((a, b) => a + b, 0) / valores.length,
    fortes: valores.filter((v) => v >= 0.9).length,
  };
}
