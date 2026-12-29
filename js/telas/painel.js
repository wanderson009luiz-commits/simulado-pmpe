// Painel: nota prevista, risco de eliminação, certeza x acerto, memória e constância.
import { h, botao, barra, cabecalho, cartao, vazio, pct, um } from '../ui.js?v=dev';
import { diaDe } from '../estado.js?v=dev';
import { notaPrevista, risco, calibracao, memoriaNaProva, sequencia } from '../analise.js?v=dev';
import { prioridades } from '../plano.js?v=dev';
import { topico } from '../../data/topicos.js?v=dev';
import { CONCURSO } from '../../data/concurso.js?v=dev';

function graficoDias(estado) {
  const dias = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 13 + i);
    return { d, v: estado.dias[diaDe(d.getTime())]?.q || 0 };
  });
  const max = Math.max(20, ...dias.map((x) => x.v));
  return h('div', { class: 'colunas', role: 'img', 'aria-label': `Questões por dia nos últimos 14 dias: ${dias.map((x) => x.v).join(', ')}` },
    dias.map(({ d, v }) => {
      const coluna = h('span');
      coluna.style.height = `${Math.round((v / max) * 100)}%`;
      return h('div', { class: 'coluna', title: `${d.getDate()}/${d.getMonth() + 1}: ${v} questões` }, coluna, h('small', {}, String(d.getDate())));
    }));
}

export function telaPainel(ctx) {
  const { estado, banco } = ctx;
  const nota = notaPrevista(estado, banco);
  const temDados = nota.disciplinas.some((d) => d.respondidas);
  const r = risco(nota.disciplinas);
  const cal = calibracao(estado.respostas);
  const mem = memoriaNaProva(estado);
  const fracos = prioridades(estado, banco).slice(0, 8);
  const porcento = (p) => (p < 0.005 ? 'menos de 1%' : pct(p));
  const zeros = CONCURSO.disciplinas.map((d) => ({ d, p: r.zero[d.id] })).sort((a, b) => b.p - a.p);

  const linhaCal = (v, nome, meta) => {
    const c = cal[v];
    return h('li', {}, h('span', {}, nome), h('span', {}, c.n ? `${pct(c.certas / c.n)} de acerto em ${c.n}` : 'sem dados'), h('span', { class: 'suave' }, meta));
  };

  const no = h('div', {},
    cabecalho('Painel', 'Estimativas a partir das suas primeiras respostas a cada questão.'),
    cartao('Nota prevista na objetiva',
      temDados
        ? [h('p', { class: 'destaque' }, um(nota.media), h('small', {}, ` de ${nota.total} (entre ${um(nota.min)} e ${um(nota.max)})`)),
          h('p', { class: 'suave' }, nota.redacao === null ? 'Redação: faça uma para entrar na conta.' : `Redação (média das duas últimas): ${um(nota.redacao)} de 40.`)]
        : vazio('Responda o diagnóstico para ver a previsão.')),
    cartao('Por disciplina', h('ul', { class: 'disciplinas' }, nota.disciplinas.map((d) => h('li', {},
      h('span', {}, d.curta), barra(d.p, `${d.nome}: ${pct(d.p)}`), h('span', {}, d.respondidas ? `${um(d.p * d.questoes)}/${d.questoes}` : 'sem dados'))))),
    temDados && cartao('Risco de eliminação hoje',
      h('p', { class: 'suave' }, 'Zerar uma disciplina, ou ficar abaixo de 30% em um bloco ou no total, elimina.'),
      h('ul', { class: 'linhas' },
        zeros.slice(0, 3).map(({ d, p }) => h('li', {}, h('span', {}, `Zerar ${d.curta}`), h('span', { class: p > 0.05 ? 'ruim' : 'bom' }, porcento(p)))),
        CONCURSO.blocos.map((b) => h('li', {}, h('span', {}, `Bloco ${b} abaixo do mínimo`), h('span', { class: r.bloco[b] > 0.05 ? 'ruim' : 'bom' }, porcento(r.bloco[b])))),
        h('li', {}, h('span', {}, 'Total abaixo do mínimo'), h('span', { class: r.total > 0.05 ? 'ruim' : 'bom' }, porcento(r.total))))),
    cartao('Certeza x acerto',
      h('ul', { class: 'linhas tres' }, linhaCal(3, 'Tenho certeza', 'meta: 90%'), linhaCal(2, 'Em dúvida', ''), linhaCal(1, 'Chute', 'sorte pura: 20%')),
      cal[3].n >= 20 && cal[3].certas / cal[3].n < 0.8 && h('p', { class: 'alerta' }, 'Você está confiando demais. Releia o comando e elimine antes de marcar.')),
    cartao('Memória para o dia da prova',
      mem
        ? h('p', {}, `${mem.n} itens estudados. Se parar de revisar hoje, a chance média de lembrar no dia é ${pct(mem.media)}; ${mem.fortes} já estão firmes.`)
        : vazio('Aparece depois das primeiras respostas.')),
    cartao('Constância', h('p', {}, `${sequencia(estado)} dia(s) seguido(s).`), graficoDias(estado)),
    fracos.length > 0 && cartao('O que mais rende estudar agora', h('ol', {}, fracos.map((x) => h('li', {},
      h('a', { href: banco.resumos[x.t] ? `#/resumo/${x.t}` : '#/treinar' }, topico(x.t).nome), x.novo ? ' (ainda não visto)' : '')))),
    h('div', { class: 'linha quebra' }, botao('Treinar', () => ctx.ir('treinar'), 'primario')));
  return { no };
}
