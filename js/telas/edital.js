// Edital: aviso de idade, datas, requisitos e o que levar no dia.
import { h, cabecalho, cartao, vazio, dataDeTexto } from '../ui.js?v=dev';
import { diaNum, diaNumDe } from '../estado.js?v=dev';

const lista = (itens, ordenada = false) => h(ordenada ? 'ol' : 'ul', {}, itens.map((x) => h('li', {}, x)));

export function telaEdital(ctx) {
  const e = ctx.banco.extras.edital?.default;
  if (!e) return { no: h('div', {}, cabecalho('Edital'), vazio('Não consegui carregar o edital.')) };
  const hoje = diaNum();
  const no = h('div', {},
    cabecalho('Edital e datas', `Conferido em ${dataDeTexto(e.atualizado)}. As datas são prováveis e podem mudar.`),
    h('section', { class: 'cartao alerta' }, h('h2', {}, 'Atenção: idade'), e.idade.map((p) => h('p', {}, p))),
    cartao('Datas', h('ul', { class: 'linhas datas' }, e.datas.map(([data, texto]) =>
      h('li', { class: diaNumDe(data) < hoje ? 'passou' : '' }, h('strong', {}, dataDeTexto(data)), h('span', {}, texto))))),
    cartao('Resumo', h('ul', { class: 'linhas' }, e.resumo.map(([a, b]) => h('li', {}, h('span', {}, a), h('strong', {}, b))))),
    cartao('Requisitos', lista(e.requisitos)),
    cartao('A prova objetiva', lista(e.prova)),
    cartao('A redação', lista(e.redacao)),
    cartao('Barreiras e desempate', lista(e.barreiras), h('p', { class: 'suave' }, 'Ordem de desempate:'), lista(e.desempate, true)),
    cartao('No dia: levar', lista(e.levar)),
    cartao('No dia: proibido', lista(e.proibido)),
    cartao('Fases, todas eliminatórias', lista(e.fases, true)),
    cartao('Documentos oficiais', h('ul', {}, e.documentos.map((d) =>
      h('li', {}, h('a', { href: d.url, target: '_blank', rel: 'noopener noreferrer' }, d.nome))))));
  return { no };
}
