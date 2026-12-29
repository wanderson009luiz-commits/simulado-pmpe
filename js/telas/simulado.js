// Simulado: escolher, fazer com relógio (sem correção no meio) e ver o resultado.
import { h, botao, barra, cabecalho, cartao, tempo, dataCurta, cronometro, vazio } from '../ui.js?v=dev';
import { TIPOS_SIMULADO, montarSimulado, corrigir } from '../plano.js?v=dev';
import { responder } from '../sessao.js?v=dev';
import { calibracao } from '../analise.js?v=dev';
import { discDe } from '../banco.js?v=dev';
import { disciplina } from '../../data/concurso.js?v=dev';
import { rotulo, enunciado, listaAlternativas, ordemDe, posicaoDaTecla, LETRAS } from './questao.js?v=dev';

const emAndamento = (estado) => estado.simulados.find((s) => s.status === 'andamento');

export function entregar(ctx, s, quando = Date.now()) {
  // Com menos da metade respondida, o que ficou em branco não conta como "não sabe".
  const contarBrancas = Object.keys(s.respostas).length >= s.ids.length / 2;
  s.ids.forEach((id, i) => {
    const alternativa = s.respostas[i];
    if (!ctx.banco.obter(id) || (alternativa === undefined && !contarBrancas)) return;
    responder(ctx.estado, { id, alternativa: alternativa ?? -1, certeza: s.certezas[i] || 0, segundos: s.segundos[i] || 0, modo: 's' }, quando);
  });
  s.status = 'entregue';
  s.entregue = quando;
  s.resultado = corrigir(s.ids, s.respostas, ctx.banco);
  ctx.salvar();
}

// Prova que estourou o tempo com o app fechado é corrigida, não jogada fora.
export function corrigirVencidos(ctx, agora = Date.now()) {
  for (const s of ctx.estado.simulados) if (s.status === 'andamento' && agora >= s.fim) entregar(ctx, s, s.fim);
}

function comecar(ctx, tipo) {
  const { ids, nome, min } = montarSimulado(ctx.banco, ctx.estado, tipo);
  if (!ids.length) return ctx.avisar('Ainda não há questões para este simulado.');
  const agora = Date.now();
  ctx.estado.simulados.push({
    id: agora.toString(36), tipo, nome, status: 'andamento', inicio: agora, fim: agora + min * 60e3,
    ids, respostas: {}, certezas: {}, marcadas: {}, segundos: {}, pos: 0,
  });
  ctx.salvar();
  return ctx.ir('prova');
}

export function telaSimulado(ctx, pedido) {
  const { estado } = ctx;
  const atual = emAndamento(estado);
  const feitos = estado.simulados.filter((s) => s.status === 'entregue').reverse();

  const opcao = (tipo, destaque) => {
    const c = TIPOS_SIMULADO[tipo];
    return h('li', { class: `bloco ${destaque ? 'destacado' : ''}` },
      h('div', { class: 'bloco-texto' }, h('h3', {}, c.nome), h('p', { class: 'suave' }, `${c.desc} Tempo: ${tempo(c.min * 60)}.`)),
      botao('Começar', () => comecar(ctx, tipo), destaque ? 'primario' : '', { disabled: !!atual }));
  };
  const tipos = Object.keys(TIPOS_SIMULADO);
  const primeiro = tipos.includes(pedido) ? pedido : 'completo';

  const no = h('div', {},
    cabecalho('Simulado', 'Sem correção até entregar. O relógio não para se você fechar o app.'),
    atual && cartao('Em andamento', h('p', {}, atual.nome), botao('Voltar à prova', () => ctx.ir('prova'), 'primario')),
    cartao(null, h('ul', { class: 'blocos' }, opcao(primeiro, true), tipos.filter((t) => t !== primeiro).map((t) => opcao(t, false)))),
    cartao('Já feitos',
      feitos.length
        ? h('ul', { class: 'lista' }, feitos.map((s) => h('li', {},
          h('a', { href: `#/resultado/${s.id}` }, `${dataCurta(s.entregue)} · ${s.nome}`),
          h('span', { class: s.resultado.eliminacao.length ? 'ruim' : 'bom' }, `${s.resultado.certas}/${s.resultado.total}`))))
        : vazio('Nenhum simulado entregue ainda.')));
  return { no };
}

export function telaProva(ctx) {
  const s = emAndamento(ctx.estado);
  if (!s) {
    ctx.trocar('simulado');
    return null;
  }
  if (Date.now() >= s.fim) {
    entregar(ctx, s, s.fim);
    ctx.trocar(`resultado/${s.id}`);
    return null;
  }

  let crono = cronometro();
  let itens = [];
  const relogio = h('strong', { class: 'relogio-prova' });
  const contagem = h('span', { class: 'suave' });
  const confirmar = h('div', { class: 'cartao confirmar', hidden: true });
  const area = h('div', { class: 'area-prova' });
  const grade = h('div', { class: 'grade' }, s.ids.map((id, i) => botao(String(i + 1), () => ir(i), 'casa')));

  const somarTempo = () => {
    s.segundos[s.pos] = (s.segundos[s.pos] || 0) + crono.segundos();
    crono.parar();
    crono = cronometro();
  };

  function marcarGrade() {
    [...grade.children].forEach((b, i) => {
      b.classList.toggle('respondida', s.respostas[i] !== undefined);
      b.classList.toggle('marcada', !!s.marcadas[i]);
      if (i === s.pos) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    contagem.textContent = `${Object.keys(s.respostas).length} de ${s.ids.length} respondidas`;
  }

  function ir(i) {
    if (i < 0 || i >= s.ids.length) return;
    if (i !== s.pos) somarTempo();
    s.pos = i;
    ctx.salvar();
    desenhar();
    area.scrollIntoView({ block: 'start' });
  }

  function escolher(alt) {
    if (s.respostas[s.pos] === alt) delete s.respostas[s.pos];
    else s.respostas[s.pos] = alt;
    for (const x of itens) x.b.setAttribute('aria-pressed', String(s.respostas[s.pos] === x.alt));
    marcarGrade();
    ctx.salvar();
  }

  function desenhar() {
    const id = s.ids[s.pos];
    const q = ctx.banco.obter(id);
    const i = s.pos;
    const d = disciplina(discDe(q.t));
    itens = listaAlternativas(q, ordemDe(s.id, id), escolher);
    for (const x of itens) x.b.setAttribute('aria-pressed', String(s.respostas[i] === x.alt));
    const duvida = (valor, texto) => {
      const b = botao(texto, () => {
        if (s.certezas[i] === valor) delete s.certezas[i];
        else s.certezas[i] = valor;
        ctx.salvar();
        for (const x of chips.children) x.setAttribute('aria-pressed', String(Number(x.dataset.v) === s.certezas[i]));
      }, 'chip', { 'aria-pressed': String(s.certezas[i] === valor), 'data-v': valor });
      return b;
    };
    const chips = h('div', { class: 'chips' }, duvida(3, 'Certeza'), duvida(2, 'Dúvida'), duvida(1, 'Chutei'));
    const marcar = botao(s.marcadas[i] ? '★ Marcada para revisar' : '☆ Marcar para revisar', () => {
      if (s.marcadas[i]) delete s.marcadas[i];
      else s.marcadas[i] = true;
      marcar.textContent = s.marcadas[i] ? '★ Marcada para revisar' : '☆ Marcar para revisar';
      marcarGrade();
      ctx.salvar();
    }, 'discreto');
    area.replaceChildren(h('article', { class: 'questao' },
      h('p', { class: 'etiqueta' }, `Questão ${i + 1} · Bloco ${d.bloco} · ${d.curta}`),
      enunciado(q),
      h('ol', { class: 'alternativas' }, itens.map((x) => x.li)),
      h('div', { class: 'linha quebra' }, chips, marcar),
      h('div', { class: 'linha' },
        botao('← Anterior', () => ir(i - 1), '', { disabled: i === 0 }),
        botao('Próxima →', () => ir(i + 1), 'primario', { disabled: i === s.ids.length - 1 }))));
    marcarGrade();
  }

  function pedirEntrega() {
    const faltam = s.ids.length - Object.keys(s.respostas).length;
    confirmar.hidden = false;
    confirmar.replaceChildren(
      h('p', {}, faltam ? `Faltam ${faltam} em branco. Entregar mesmo assim?` : 'Entregar a prova agora?'),
      h('div', { class: 'linha' },
        botao('Sim, entregar', () => { somarTempo(); entregar(ctx, s); ctx.trocar(`resultado/${s.id}`); }, 'primario'),
        botao('Voltar à prova', () => { confirmar.hidden = true; })));
    confirmar.scrollIntoView({ block: 'nearest' });
  }

  const tictac = () => {
    const resta = (s.fim - Date.now()) / 1000;
    relogio.textContent = tempo(resta);
    relogio.classList.toggle('ruim', resta < 600);
    if (resta <= 0) {
      clearInterval(timer);
      somarTempo();
      entregar(ctx, s, s.fim);
      ctx.trocar(`resultado/${s.id}`);
    }
  };

  desenhar();
  const timer = setInterval(tictac, 1000);
  tictac();

  const no = h('div', { class: 'prova' },
    h('div', { class: 'prova-topo' },
      h('h1', { tabindex: '-1' }, s.nome),
      h('div', { class: 'linha' }, relogio, contagem, botao('Entregar', pedirEntrega))),
    confirmar,
    area,
    cartao('Cartão de respostas', grade, h('p', { class: 'suave' }, 'Cheia: respondida. Com estrela: marcada para revisar.')));

  const teclas = (e) => {
    const k = e.key.toLowerCase();
    const i = posicaoDaTecla(k);
    if (i >= 0 && itens[i]) escolher(itens[i].alt);
    else if (k === 'arrowright') ir(s.pos + 1);
    else if (k === 'arrowleft') ir(s.pos - 1);
  };
  return {
    no,
    teclas,
    sair: () => {
      clearInterval(timer);
      if (s.status === 'andamento') somarTempo();
      crono.parar();
      ctx.salvar();
    },
  };
}

function revisaoDaQuestao(ctx, s, id, i) {
  const q = ctx.banco.obter(id);
  const marcada = s.respostas[i];
  const ordem = ordemDe(s.id, id);
  return h('details', { class: 'revisao' },
    h('summary', {}, `${i + 1}. ${rotulo(q)} · ${marcada === undefined ? 'em branco' : marcada === 0 ? 'certa' : 'errada'}`),
    enunciado(q),
    h('ol', { class: 'alternativas' }, ordem.map((alt, pos) => h('li', {},
      h('div', { class: `alternativa fixa ${alt === 0 ? 'certa' : alt === marcada ? 'errada' : ''}` },
        h('span', { class: 'letra' }, LETRAS[pos]), h('span', { class: 'texto' }, q.o[alt])),
      alt === marcada && alt !== 0 && q.w?.[alt - 1] && h('p', { class: 'comentario' }, q.w[alt - 1])))),
    q.e && h('p', { class: 'comentario' }, q.e),
    q.f && h('p', { class: 'fonte' }, `Fonte: ${q.f}`));
}

export function telaResultado(ctx, id) {
  const s = ctx.estado.simulados.find((x) => x.id === id);
  if (!s) {
    ctx.trocar('simulado');
    return null;
  }
  if (s.status !== 'entregue') {
    ctx.trocar('prova');
    return null;
  }
  const r = s.resultado;
  const erradas = s.ids.map((qid, i) => ({ qid, i })).filter(({ qid, i }) => s.respostas[i] !== 0 && ctx.banco.obter(qid));
  const cal = calibracao(s.ids.map((qid, i) => [0, qid, s.respostas[i] === 0 ? 1 : 0, s.certezas[i] || 0]));
  const linhaCal = (v, nome) => cal[v].n > 0 && h('li', {}, `${nome}: ${cal[v].certas} de ${cal[v].n} certas`);

  const no = h('div', {},
    cabecalho('Resultado', `${s.nome} · ${dataCurta(s.entregue)} · ${tempo((s.entregue - s.inicio) / 1000)} de prova`),
    cartao(null,
      h('p', { class: 'destaque' }, `${r.certas} de ${r.total}`, h('small', {}, ` pontos (mínimo ${r.minimoTotal})`)),
      r.eliminacao.length
        ? h('div', { class: 'alerta' }, h('p', {}, h('strong', {}, 'Na prova de verdade, isto eliminaria:')), h('ul', {}, r.eliminacao.map((x) => h('li', {}, x))))
        : h('p', { class: 'bom' }, 'Passou em todos os mínimos.'),
      h('p', { class: 'suave' }, 'Passar do mínimo não basta: só tem a redação corrigida quem fica até a posição 4.866 na ampla concorrência (edital, item 12.1).')),
    cartao('Por disciplina', h('ul', { class: 'disciplinas' }, r.disciplinas.map((d) => h('li', {},
      h('span', {}, `${d.curta} (bloco ${d.bloco})`),
      barra(d.certas / d.total, `${d.certas} de ${d.total}`, d.certas === 0 ? 'ruim' : ''),
      h('span', {}, `${d.certas}/${d.total}`))))),
    (cal[1].n + cal[2].n + cal[3].n) > 0 && cartao('O quanto a sua certeza vale', h('ul', {}, linhaCal(3, 'Com certeza'), linhaCal(2, 'Em dúvida'), linhaCal(1, 'No chute'))),
    erradas.length > 0 && cartao(`Erradas e em branco (${erradas.length})`,
      botao('Refazer as erradas', () => ctx.iniciarSessao({ titulo: 'Erradas do simulado', ids: erradas.map((x) => x.qid), modo: 'e', voltar: `resultado/${s.id}` }), 'primario'),
      erradas.map(({ qid, i }) => revisaoDaQuestao(ctx, s, qid, i))),
    h('div', { class: 'linha quebra' }, botao('Ver o painel', () => ctx.ir('painel')), botao('Voltar para Hoje', () => ctx.ir('hoje'), 'discreto')));
  return { no };
}
