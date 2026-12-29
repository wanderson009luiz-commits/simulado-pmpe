// Treino passo a passo: questões, cartões e resumos, na ordem da fila guardada em estado.sessao.
import { h, botao, barra, cabecalho, cartao, cronometro, tempo } from '../ui.js?v=dev';
import { questaoTreino } from './questao.js?v=dev';
import { blocoResumo } from './resumo.js?v=dev';
import { responder, avaliarCartao } from '../sessao.js?v=dev';
import { ehCartao, chaveMemoria } from '../banco.js?v=dev';
import { topico } from '../../data/topicos.js?v=dev';

const MOTIVOS = ['Não sabia', 'Confundi', 'Li mal', 'Pressa', 'Errei a conta'];
const VOLTA_DEPOIS_DE = 5;
const VEZES_MAXIMAS = 3;

// Errou ou chutou: o mesmo item volta depois de outros cinco, no máximo três vezes.
export function reinserir(sessao, id, banco) {
  const chave = chaveMemoria(id);
  const vezes = sessao.ids.filter((x) => chaveMemoria(x) === chave).length;
  if (vezes >= VEZES_MAXIMAS) return;
  const novo = id.startsWith('ger:') ? banco.gerar(id.split(':')[1]).id : id;
  sessao.ids.splice(Math.min(sessao.ids.length, sessao.pos + 1 + VOLTA_DEPOIS_DE), 0, novo);
}

function topo(ctx, sessao) {
  const n = Math.min(sessao.pos + 1, sessao.ids.length);
  return h('div', { class: 'sessao-topo' },
    h('div', { class: 'linha' },
      h('h1', { tabindex: '-1' }, sessao.titulo),
      botao('Sair', () => ctx.ir(sessao.voltar), 'discreto')),
    h('div', { class: 'linha' }, barra(sessao.pos / sessao.ids.length, `${n} de ${sessao.ids.length}`), h('span', { class: 'suave' }, `${n} de ${sessao.ids.length}`)));
}

function fim(ctx, sessao) {
  const respostas = Object.entries(sessao.respostas).map(([i, r]) => ({ id: sessao.ids[i], ...r }));
  const questoes = respostas.filter((r) => !ehCartao(r.id));
  const certas = questoes.filter((r) => r.alt === 0).length;
  const assuntos = [...new Set(questoes.filter((r) => r.alt !== 0).map((r) => topico(ctx.banco.obter(r.id).t).nome))];
  const sair = () => {
    ctx.estado.sessao = null;
    ctx.salvar();
    ctx.ir(sessao.voltar);
  };
  const no = h('div', {},
    cabecalho('Bloco concluído', sessao.titulo),
    cartao(null,
      questoes.length > 0 && h('p', { class: 'destaque' }, `${certas} de ${questoes.length}`, h('small', {}, ' certas')),
      respostas.length > questoes.length && h('p', {}, `${respostas.length - questoes.length} cartões revisados.`),
      assuntos.length > 0 && h('p', {}, `Para rever: ${assuntos.join(', ')}.`),
      botao('Continuar', sair, 'primario')));
  return { no, teclas: (e) => { if (e.key === 'Enter' && !e.target.closest('button')) sair(); } };
}

function avancar(ctx, sessao) {
  sessao.pos += 1;
  ctx.salvar();
  window.scrollTo(0, 0);
  ctx.ir('sessao');
}

function passoResumo(ctx, sessao, assunto) {
  const r = ctx.banco.resumos[assunto];
  const seguir = () => {
    ctx.estado.lidos[assunto] = Date.now();
    avancar(ctx, sessao);
  };
  const no = h('div', {}, topo(ctx, sessao), blocoResumo(assunto, r), botao('Entendi, continuar', seguir, 'primario largo'));
  return { no };
}

function passoCartao(ctx, sessao, c) {
  const crono = cronometro();
  const ja = sessao.respostas[sessao.pos];
  if (ja) { sessao.pos += 1; ctx.salvar(); ctx.ir('sessao'); return null; }
  const verso = h('div', { class: 'verso', hidden: true },
    h('p', { class: 'resposta-cartao' }, c.r),
    c.e && h('p', { class: 'suave' }, c.e),
    c.f && h('p', { class: 'fonte' }, `Fonte: ${c.f}`));
  const avaliar = (nota) => {
    sessao.respostas[sessao.pos] = { alt: nota > 1 ? 0 : 1, certeza: nota };
    avaliarCartao(ctx.estado, { id: c.id, nota, segundos: crono.segundos() });
    if (nota === 1) reinserir(sessao, c.id, ctx.banco);
    avancar(ctx, sessao);
  };
  const notas = h('div', { class: 'envio', hidden: true },
    botao('Errei', () => avaliar(1)), botao('Difícil', () => avaliar(2)), botao('Acertei', () => avaliar(3), 'primario'),
    h('p', { class: 'atalhos' }, 'Teclado: 1 errei · 2 difícil · 3 acertei'));
  const virar = botao('Mostrar resposta', () => {
    verso.hidden = false;
    notas.hidden = false;
    virar.remove();
  }, 'primario largo');
  const no = h('div', {}, topo(ctx, sessao),
    h('article', { class: 'cartao memoria' },
      h('p', { class: 'etiqueta' }, topico(c.t).nome),
      h('p', { class: 'enunciado' }, c.p),
      h('p', { class: 'suave' }, 'Responda de cabeça antes de virar.'),
      verso),
    virar, notas);
  const teclas = (e) => {
    if (verso.hidden && (e.key === ' ' || e.key === 'Enter') && !e.target.closest('button')) {
      e.preventDefault();
      virar.click();
    } else if (!verso.hidden && ['1', '2', '3'].includes(e.key)) avaliar(Number(e.key));
  };
  return { no, teclas, sair: () => crono.parar() };
}

function passoQuestao(ctx, sessao, q) {
  const { estado, banco } = ctx;
  const crono = cronometro();
  const posicao = sessao.pos;
  let proxima = null;

  const depois = (resposta) => {
    const errou = resposta.alt !== 0 || resposta.certeza === 1;
    const motivos = h('div', { class: 'chips' }, MOTIVOS.map((m) => {
      const b = botao(m, () => {
        estado.motivos[q.id] = m;
        ctx.salvar();
        for (const x of motivos.children) x.setAttribute('aria-pressed', String(x === b));
      }, 'chip', { 'aria-pressed': String(estado.motivos[q.id] === m) });
      return b;
    }));
    const alternar = (mapa, textoSim, textoNao) => {
      const b = botao(mapa[q.id] ? textoSim : textoNao, () => {
        if (mapa[q.id]) delete mapa[q.id];
        else mapa[q.id] = Date.now();
        b.textContent = mapa[q.id] ? textoSim : textoNao;
        ctx.salvar();
      }, 'discreto');
      return b;
    };
    proxima = botao(sessao.pos + 1 >= sessao.ids.length ? 'Ver resultado' : 'Próxima', () => avancar(ctx, sessao), 'primario largo');
    queueMicrotask(() => proxima.focus({ preventScroll: true }));
    return h('div', {},
      errou && h('div', {}, h('p', {}, 'Antes de seguir, diga para si por que a certa está certa. O que te derrubou?'), motivos),
      h('div', { class: 'linha quebra' },
        alternar(estado.marcadas, '★ Marcada', '☆ Marcar'),
        alternar(estado.contestadas, 'Avisado: questão com erro', 'Acho que esta questão tem erro'),
        banco.resumos[q.t] && botao('Ler o resumo', () => ctx.ir(`resumo/${q.t}`), 'discreto')),
      proxima);
  };

  const vista = questaoTreino(q, {
    semente: `${sessao.sid}:${posicao}`,
    resposta: sessao.respostas[posicao] || null,
    aoEnviar(alt, certeza) {
      sessao.respostas[posicao] = { alt, certeza };
      responder(estado, { id: q.id, alternativa: alt, certeza, segundos: crono.segundos(), modo: sessao.modo });
      if (alt !== 0 || certeza === 1) reinserir(sessao, q.id, banco);
      ctx.salvar();
    },
    depois,
  });

  const marcador = h('span', { class: 'suave relogio' }, '');
  const relogio = setInterval(() => { if (!vista.respondida()) marcador.textContent = tempo(crono.segundos()); }, 1000);
  const no = h('div', {}, topo(ctx, sessao), marcador, vista.no);
  const teclas = (e) => {
    if (!vista.respondida()) vista.teclas(e);
    else if ((e.key === 'Enter' || e.key === 'ArrowRight') && !e.target.closest('button')) avancar(ctx, sessao);
  };
  return { no, teclas, sair: () => { clearInterval(relogio); crono.parar(); } };
}

export function telaSessao(ctx) {
  const sessao = ctx.estado.sessao;
  if (!sessao?.ids?.length) {
    ctx.trocar('hoje');
    return null;
  }
  if (sessao.pos >= sessao.ids.length) return fim(ctx, sessao);
  const id = sessao.ids[sessao.pos];
  if (id.startsWith('resumo:')) {
    const assunto = id.slice(7);
    if (ctx.banco.resumos[assunto]) return passoResumo(ctx, sessao, assunto);
  }
  const item = id.startsWith('resumo:') ? null : ctx.banco.obter(id);
  if (!item) {
    // Item que saiu do banco: pula.
    sessao.ids.splice(sessao.pos, 1);
    ctx.salvar();
    return telaSessao(ctx);
  }
  return ehCartao(id) ? passoCartao(ctx, sessao, item) : passoQuestao(ctx, sessao, item);
}
