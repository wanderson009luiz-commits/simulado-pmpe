// Treino livre: por disciplina, por assunto, revisões, erros, marcadas e cartões.
import { h, botao, barra, cabecalho, cartao, pct } from '../ui.js?v=dev';
import { CONCURSO } from '../../data/concurso.js?v=dev';
import { topicosDe } from '../../data/topicos.js?v=dev';
import { dominioTopicos, caderno, pesos } from '../analise.js?v=dev';
import { vencidos, escolherQuestoes, prioridades, cartoesNovos, idDaChave } from '../plano.js?v=dev';

const embaralhado = (lista) => lista.map((x) => ({ x, r: Math.random() })).sort((a, b) => a.r - b.r).map((y) => y.x);

export function telaTreinar(ctx) {
  const { banco, estado } = ctx;
  const dom = dominioTopicos(estado, banco);
  const peso = pesos();
  const com = new Set(banco.comQuestoes());
  const revisoes = vencidos(estado, banco);
  const erros = caderno(estado);
  const marcadas = Object.keys(estado.marcadas).filter((id) => banco.obter(id));
  const cartoes = [
    ...vencidos(estado, banco, Date.now(), { cartoes: true }).slice(0, 30),
    ...cartoesNovos(banco, estado, prioridades(estado, banco).map((x) => x.t), 10),
  ];
  // Baralho das mudanças recentes na lei: os ainda não vistos vêm primeiro.
  const recentes = [...banco.cartaoPorId.keys()].filter((id) => id.startsWith('c-nov-'));
  const mudancas = () => [
    ...embaralhado(recentes.filter((id) => !estado.itens[id])),
    ...embaralhado(recentes.filter((id) => estado.itens[id])),
  ].slice(0, 20);

  const sessao = (titulo, ids, modo) => ctx.iniciarSessao({ titulo, ids, modo, voltar: 'treinar' });
  const treinar = (titulo, assuntos, n) => sessao(titulo, escolherQuestoes(banco, estado, assuntos, n), 't');
  const atalho = (texto, n, acao) => botao(`${texto} (${n})`, acao, '', { disabled: !n });

  const porDisciplina = (d) => {
    const assuntos = topicosDe(d.id).filter((t) => !t.fora);
    const ativos = assuntos.filter((t) => com.has(t.id));
    const soma = assuntos.reduce((s, t) => s + peso.get(t.id), 0);
    const nivel = assuntos.reduce((s, t) => s + peso.get(t.id) * dom.get(t.id).p, 0) / soma;
    return h('section', { class: 'cartao' },
      h('div', { class: 'linha titulo' }, h('h2', {}, d.nome),
        botao('Treinar 10', () => treinar(d.curta, embaralhado(ativos.map((t) => t.id)), 10), 'primario', { disabled: !ativos.length })),
      h('div', { class: 'linha' }, barra(nivel, `Domínio ${pct(nivel)}`), h('span', { class: 'suave' }, pct(nivel))),
      h('details', {},
        h('summary', {}, `Assuntos (${assuntos.length})`),
        h('ul', { class: 'assuntos' }, assuntos.map((t) => {
          const n = (banco.porTopico.get(t.id) || []).length;
          const gera = banco.geradoresDe.has(t.id);
          const info = dom.get(t.id);
          return h('li', {},
            h('div', { class: 'bloco-texto' },
              h('h3', {}, t.nome),
              h('p', { class: 'suave' }, `${gera ? `${n} questões + geradas na hora` : `${n} questões`} · ${info.n ? `${info.certas}/${info.n} na primeira vez` : 'ainda não visto'}`),
              barra(info.p, `Domínio ${pct(info.p)}`)),
            botao('Treinar', () => treinar(t.nome, [t.id], 10), '', { disabled: !com.has(t.id) }),
            banco.resumos[t.id] && botao('Resumo', () => ctx.ir(`resumo/${t.id}`), 'discreto'));
        }))));
  };

  const no = h('div', {},
    cabecalho('Treinar', 'Escolha o alvo. A correção vem na hora, com o porquê de cada alternativa.'),
    cartao(null, h('div', { class: 'linha quebra' },
      atalho('Revisões', revisoes.length, () => sessao('Revisões', revisoes.slice(0, 30).map((c) => idDaChave(c, banco)).filter(Boolean), 'r')),
      atalho('Caderno de erros', erros.length, () => sessao('Caderno de erros', erros.slice(0, 20).map((e) => idDaChave(e.chave, banco)).filter(Boolean), 'e')),
      atalho('Marcadas', marcadas.length, () => sessao('Marcadas', embaralhado(marcadas).slice(0, 30), 't')),
      atalho('Cartões', cartoes.length, () => sessao('Cartões', cartoes, 'c')),
      recentes.length > 0 && atalho('Mudanças na lei', recentes.length, () => sessao('Mudanças na lei', mudancas(), 'c')),
      botao('Misturado 20', () => treinar('Misturado', embaralhado([...com]), 20), 'primario', { disabled: !com.size }))),
    CONCURSO.disciplinas.map(porDisciplina));
  return { no };
}
