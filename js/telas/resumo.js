// Resumos: lista por disciplina e página de cada assunto, com leitura em voz alta.
import { h, botao, cabecalho, cartao, vazio } from '../ui.js?v=dev';
import { CONCURSO } from '../../data/concurso.js?v=dev';
import { topico, topicosDe } from '../../data/topicos.js?v=dev';

export function blocoResumo(assunto, r) {
  return h('article', { class: 'cartao resumo' },
    h('h2', {}, r.titulo || topico(assunto)?.nome),
    h('ul', {}, (r.ideias || []).map((x) => h('li', {}, x))),
    r.pegadinhas?.length > 0 && h('div', { class: 'pegadinhas' }, h('h3', {}, 'Onde a banca pega'), h('ul', {}, r.pegadinhas.map((x) => h('li', {}, x)))),
    r.memoria && h('p', { class: 'memoria-dica' }, h('strong', {}, 'Para lembrar: '), r.memoria),
    r.fontes?.length > 0 && h('p', { class: 'fonte' }, `Fontes: ${r.fontes.join('; ')}`));
}

const textoFalado = (r) =>
  [r.titulo, ...(r.ideias || []), r.pegadinhas?.length ? 'Onde a banca pega.' : '', ...(r.pegadinhas || []), r.memoria || ''].filter(Boolean).join('. ');

function botaoOuvir(r) {
  const fala = globalThis.speechSynthesis;
  if (!fala) return null;
  let falando = false;
  const b = botao('▶ Ouvir', () => {
    if (falando) return parar();
    const voz = new SpeechSynthesisUtterance(textoFalado(r));
    voz.lang = 'pt-BR';
    voz.onend = parar;
    fala.cancel();
    fala.speak(voz);
    falando = true;
    b.textContent = '■ Parar';
  });
  function parar() {
    fala.cancel();
    falando = false;
    b.textContent = '▶ Ouvir';
  }
  return b;
}

export function telaResumo(ctx, assunto) {
  const r = ctx.banco.resumos[assunto];
  if (!r) {
    ctx.trocar('resumos');
    return null;
  }
  ctx.estado.lidos[assunto] = Date.now();
  ctx.salvar();
  const treinar = () => {
    const ids = (ctx.banco.porTopico.get(assunto) || []).map((q) => ({ id: q.id, r: Math.random() })).sort((a, b) => a.r - b.r).slice(0, 10).map((x) => x.id);
    for (const tipo of ctx.banco.geradoresDe.get(assunto) || []) ids.push(ctx.banco.gerar(tipo).id);
    ctx.iniciarSessao({ titulo: topico(assunto).nome, ids, voltar: `resumo/${assunto}` });
  };
  const no = h('div', {},
    cabecalho(topico(assunto).nome, CONCURSO.disciplinas.find((d) => d.id === topico(assunto).disc).nome),
    blocoResumo(assunto, r),
    h('div', { class: 'linha quebra' }, botao('Treinar este assunto', treinar, 'primario'), botaoOuvir(r), botao('Todos os resumos', () => ctx.ir('resumos'), 'discreto')));
  return { no, sair: () => globalThis.speechSynthesis?.cancel() };
}

export function telaResumos(ctx) {
  const { banco, estado } = ctx;
  const grupos = CONCURSO.disciplinas
    .map((d) => ({ d, lista: topicosDe(d.id).filter((t) => banco.resumos[t.id]) }))
    .filter((g) => g.lista.length);
  const no = h('div', {},
    cabecalho('Resumos', 'O essencial de cada assunto, com a pegadinha.'),
    grupos.length
      ? grupos.map(({ d, lista }) => cartao(d.nome,
        h('ul', { class: 'lista' }, lista.map((t) => h('li', {},
          h('a', { href: `#/resumo/${t.id}` }, t.nome),
          estado.lidos[t.id] && h('span', { class: 'suave' }, 'lido'))))))
      : vazio('Os resumos ainda estão sendo escritos.'));
  return { no };
}
