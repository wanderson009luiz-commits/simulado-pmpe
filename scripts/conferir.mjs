// Confere questões (data/q), cartões (data/c) e resumos (data/r).
// Uso: node scripts/conferir.mjs data/q/x.js data/c/x.js ...   (sem argumentos: confere tudo)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TOPICOS } from '../data/topicos.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const topicos = new Map(TOPICOS.map((t) => [t.id, t]));
const texto = (x) => typeof x === 'string' && x.trim().length > 0;
const PROIBIDO = /todas (as )?(anteriores|alternativas)|nenhuma das (anteriores|alternativas)|\balternativa [A-E]\b|\bletra [A-E]\b/i;
export const normal = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function listar(pasta) {
  const dir = path.join(RAIZ, 'data', pasta);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort().map((f) => path.join(dir, f)) : [];
}

const carregar = async (arquivo) => (await import(pathToFileURL(path.resolve(arquivo)).href)).default;

export function conferirQuestao(q) {
  const erros = [];
  if (!texto(q.id)) return ['questão sem id'];
  const t = topicos.get(q.t);
  if (!t || t.fora) erros.push(`assunto desconhecido ${q.t}`);
  else if (!q.id.startsWith(`${t.disc}-`)) erros.push(`id deveria começar com "${t.disc}-"`);
  if (![1, 2, 3].includes(q.d)) erros.push('dificuldade d deve ser 1, 2 ou 3');
  if (!texto(q.q)) erros.push('sem enunciado q');
  if (q.c !== undefined && !texto(q.c)) erros.push('contexto c vazio');
  if (!texto(q.e)) erros.push('sem explicação e');
  if (!Array.isArray(q.o) || q.o.length !== 5 || !q.o.every(texto)) erros.push('o precisa ter 5 alternativas');
  // Só espaços são ignorados: em Português, alternativas podem diferir apenas em acento, crase ou pontuação.
  else if (new Set(q.o.map((o) => o.replace(/\s+/g, ' ').trim())).size !== 5) erros.push('alternativas repetidas');
  if (!Array.isArray(q.w) || q.w.length !== 4 || !q.w.every(texto)) erros.push('w precisa ter 4 comentários');
  if (t && ['dco', 'leg'].includes(t.disc) && !texto(q.f)) erros.push('questão de Direito sem fonte f');
  const tudo = [q.c, q.q, q.e, ...(q.o || []), ...(q.w || [])].filter(Boolean).join('\n');
  if (PROIBIDO.test(tudo)) erros.push('usa "todas/nenhuma das anteriores" ou cita letra de alternativa');
  if (/<[a-z/][^>]*>/i.test(tudo)) erros.push('contém HTML');
  return erros;
}

// Posição da certa no ranking de tamanho: não pode se denunciar.
export function vies(questoes) {
  let maisLonga = 0;
  let maisCurta = 0;
  for (const q of questoes) {
    const [certa, ...erradas] = q.o.map((x) => x.length);
    if (certa > Math.max(...erradas)) maisLonga++;
    if (certa < Math.min(...erradas)) maisCurta++;
  }
  return { maisLonga: maisLonga / questoes.length, maisCurta: maisCurta / questoes.length };
}

export function conferirCartao(c) {
  const erros = [];
  if (!texto(c.id) || !c.id.startsWith('c-')) erros.push('id de cartão deve começar com "c-"');
  if (!topicos.has(c.t)) erros.push(`assunto desconhecido ${c.t}`);
  if (!texto(c.p)) erros.push('sem pergunta p');
  if (!texto(c.r)) erros.push('sem resposta r');
  if (['dco', 'leg'].includes(String(c.t).split('.')[0]) && !texto(c.f)) erros.push('cartão de Direito sem fonte f');
  return erros;
}

export function conferirResumo(chave, r) {
  const erros = [];
  if (!topicos.has(chave)) erros.push(`assunto desconhecido ${chave}`);
  if (!texto(r?.titulo)) erros.push('sem titulo');
  if (!Array.isArray(r?.ideias) || r.ideias.length < 3 || !r.ideias.every(texto)) erros.push('ideias: mínimo 3 frases');
  if (!Array.isArray(r?.pegadinhas) || !r.pegadinhas.every(texto)) erros.push('pegadinhas deve ser lista');
  return erros;
}

export async function conferir(arquivos) {
  const problemas = [];
  const ids = new Map();
  const enunciados = new Map();
  const relatorio = [];
  for (const arquivo of arquivos) {
    const nome = path.relative(RAIZ, path.resolve(arquivo)).replaceAll('\\', '/');
    let dados;
    try { dados = await carregar(arquivo); } catch (e) { problemas.push(`${nome}: não carrega (${e.message.split('\n')[0]})`); continue; }
    const unico = (id) => { if (ids.has(id)) problemas.push(`${nome}: id repetido ${id} (já em ${ids.get(id)})`); ids.set(id, nome); };
    if (nome.startsWith('data/r/')) {
      for (const [chave, r] of Object.entries(dados)) conferirResumo(chave, r).forEach((e) => problemas.push(`${nome} ${chave}: ${e}`));
      relatorio.push(`${nome}: ${Object.keys(dados).length} resumos`);
      continue;
    }
    if (!Array.isArray(dados)) { problemas.push(`${nome}: export default deve ser uma lista`); continue; }
    if (nome.startsWith('data/c/')) {
      for (const c of dados) { unico(c.id); conferirCartao(c).forEach((e) => problemas.push(`${nome} ${c.id}: ${e}`)); }
      relatorio.push(`${nome}: ${dados.length} cartões`);
      continue;
    }
    const validas = [];
    for (const q of dados) {
      const erros = conferirQuestao(q);
      erros.forEach((e) => problemas.push(`${nome} ${q.id || '?'}: ${e}`));
      if (!erros.length) validas.push(q);
      unico(q.id);
      const chave = normal(`${q.c || ''} ${q.q} ${[...(q.o || [])].sort().join(' ')}`);
      if (enunciados.has(chave)) problemas.push(`${nome} ${q.id}: questão repetida de ${enunciados.get(chave)}`);
      enunciados.set(chave, q.id);
    }
    if (validas.length) {
      const v = vies(validas);
      if (validas.length >= 20 && v.maisLonga > 0.3) problemas.push(`${nome}: a certa é a mais longa em ${(v.maisLonga * 100).toFixed(0)}% (máximo 30%)`);
      if (validas.length >= 20 && v.maisCurta < 0.1) problemas.push(`${nome}: a certa é a mais curta em só ${(v.maisCurta * 100).toFixed(0)}% (mínimo 10%)`);
      const conta = (f) => [1, 2, 3].map((d) => validas.filter((q) => q.d === d && f(q)).length);
      relatorio.push(`${nome}: ${dados.length} questões; fáceis/médias/difíceis ${conta(() => true).join('/')}; certa mais longa ${(v.maisLonga * 100).toFixed(0)}%, mais curta ${(v.maisCurta * 100).toFixed(0)}%`);
      const porAssunto = {};
      for (const q of validas) porAssunto[q.t] = (porAssunto[q.t] || 0) + 1;
      relatorio.push(`  ${Object.entries(porAssunto).map(([k, n]) => `${k}=${n}`).join(' ')}`);
    }
  }
  return { problemas, relatorio };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const arquivos = args.length ? args : [...listar('q'), ...listar('c'), ...listar('r')];
  const { problemas, relatorio } = await conferir(arquivos);
  console.log(relatorio.join('\n'));
  console.log(problemas.length ? `\n${problemas.length} problema(s):\n${problemas.slice(0, 80).join('\n')}` : '\nsem problemas');
  process.exit(problemas.length ? 1 : 0);
}
