// A tela do dia: quanto falta, a missão e o que ficou pela metade.
import { h, botao, barra, cabecalho, cartao, um } from '../ui.js?v=dev';
import { diaNum, diaDe } from '../estado.js?v=dev';
import { missaoDoDia, progressoBloco } from '../plano.js?v=dev';
import { diasAteProva, sequencia, notaPrevista, dataProva } from '../analise.js?v=dev';
import { CONCURSO } from '../../data/concurso.js?v=dev';

const FASES = {
  diagnostico: 'Primeiro passo: medir de onde você parte.',
  construcao: 'Fase de construção: um assunto novo por vez, sempre revisando.',
  'reta-final': 'Reta final: nada novo, só lembrar e treinar.',
  vespera: 'Véspera. Leve, curto e cedo para a cama.',
  prova: 'É hoje. Caneta preta, documento e calma.',
  depois: 'A data da prova já passou. Ajuste a data em Mais, Ajustes, se mudou.',
};

function comecar(ctx, bloco) {
  const { estado, banco } = ctx;
  if (bloco.tipo === 'diagnostico') return ctx.ir('simulado/diagnostico');
  if (bloco.tipo === 'simulado') return ctx.ir('simulado/completo');
  if (bloco.tipo === 'redacao') return ctx.ir('redacao');
  const hoje = diaNum();
  const feitas = new Set(estado.respostas.filter(([q]) => diaNum(q) === hoje).map((r) => r[1]));
  let ids = bloco.ids.filter((id) => !feitas.has(id));
  if (!ids.length) ids = [...bloco.ids];
  // Assunto novo: tenta duas antes, lê o resumo, continua.
  if (bloco.tipo === 'novo' && banco.resumos[bloco.assunto] && ids.length === bloco.ids.length) {
    ids = [...ids.slice(0, 2), `resumo:${bloco.assunto}`, ...ids.slice(2)];
  }
  const modo = { revisao: 'r', erros: 'e', cartoes: 'c', novo: 'n', treino: 't' }[bloco.tipo] || 't';
  return ctx.iniciarSessao({ titulo: bloco.titulo, ids, modo, voltar: 'hoje' });
}

function linhaBloco(ctx, bloco, dia) {
  const { feito, total } = progressoBloco(bloco, ctx.estado, dia);
  const pronto = total > 0 && feito >= total;
  return h('li', { class: `bloco ${pronto ? 'pronto' : ''}` },
    h('div', { class: 'bloco-texto' },
      h('h3', {}, `${pronto ? '✓ ' : ''}${bloco.titulo}`),
      h('p', { class: 'suave' }, `${bloco.sub} · cerca de ${bloco.min} min`),
      total > 1 && h('div', { class: 'linha' }, barra(feito / total, `${feito} de ${total}`), h('span', { class: 'suave' }, `${feito}/${total}`))),
    botao(pronto ? 'Refazer' : feito ? 'Continuar' : 'Começar', () => comecar(ctx, bloco), pronto ? '' : 'primario'));
}

export function telaHoje(ctx) {
  const { estado, banco } = ctx;
  const missao = missaoDoDia(estado, banco);
  ctx.salvar();
  const dias = diasAteProva(estado);
  const seguidos = sequencia(estado);
  const sub = [
    dias > 1 ? `Faltam ${dias} dias para a prova` : dias === 1 ? 'A prova é amanhã' : dias === 0 ? 'A prova é hoje' : 'Data da prova já passou',
    seguidos ? `${seguidos} dia${seguidos > 1 ? 's' : ''} seguido${seguidos > 1 ? 's' : ''}` : null,
  ].filter(Boolean).join(' · ');

  const sessao = estado.sessao && estado.sessao.pos < estado.sessao.ids.length ? estado.sessao : null;
  const emProva = estado.simulados.find((s) => s.status === 'andamento');
  const nota = notaPrevista(estado, banco);
  const temDados = nota.disciplinas.some((d) => d.respondidas);
  const d = estado.dias[diaDe()] || { q: 0, ac: 0, min: 0 };
  const semConteudo = CONCURSO.disciplinas.filter((x) => !banco.comQuestoes().some((t) => t.startsWith(`${x.id}.`)));

  const comResumo = Object.keys(banco.resumos);

  // A semana de treino começa na segunda; getDay() começa no domingo.
  const fisico = banco.extras.taf?.default.semana[(new Date().getDay() + 6) % 7];

  const no = h('div', {},
    cabecalho('Hoje', sub),
    emProva && cartao('Simulado em andamento',
      h('p', {}, `${emProva.nome}: o relógio continua correndo.`),
      botao('Voltar ao simulado', () => ctx.ir('prova'), 'primario')),
    sessao && cartao('Você parou no meio',
      h('p', {}, `${sessao.titulo}: ${Object.keys(sessao.respostas).length} de ${sessao.ids.length} respondidas.`),
      botao('Continuar', () => ctx.ir('sessao'), 'primario')),
    cartao('Missão de hoje',
      h('p', { class: 'suave' }, FASES[missao.fase]),
      missao.blocos.length
        ? h('ol', { class: 'blocos' }, missao.blocos.map((b) => linhaBloco(ctx, b, missao.dia)))
        : h('p', {}, 'Sem missão hoje.')),
    cartao('Onde você está',
      temDados
        ? h('p', { class: 'destaque' }, `${um(nota.media)} de ${nota.total}`, h('small', {}, ` previstas hoje (entre ${um(nota.min)} e ${um(nota.max)})`))
        : h('p', {}, 'A nota prevista aparece depois do diagnóstico.'),
      h('p', { class: 'suave' }, `Hoje: ${d.q} questões, ${d.ac} certas, ${Math.round(d.min)} min. Prova em ${dataProva(estado).split('-').reverse().join('/')}.`),
      comResumo.length > 0 && h('p', { class: 'suave' }, `Assuntos estudados com resumo: ${comResumo.filter((t) => estado.lidos[t]).length} de ${comResumo.length}.`),
      botao('Ver o painel', () => ctx.ir('painel'))),
    fisico && cartao('Treino físico de hoje',
      h('p', {}, fisico[1]),
      botao('Ver o treino', () => ctx.ir('taf'))),
    semConteudo.length > 0 && h('p', { class: 'suave' }, `Banco em construção: ainda sem questões de ${semConteudo.map((x) => x.curta).join(', ')}.`));
  return { no };
}
