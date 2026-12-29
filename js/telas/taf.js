// Teste físico: índices, registro de marcas, nível por exercício e o plano da fase atual.
import { h, botao, cabecalho, cartao, vazio, dataDeTexto, dataCurta } from '../ui.js?v=dev';
import { diaDe, diaNum, diaNumDe } from '../estado.js?v=dev';

export const mmss = (s) => `${Math.floor(s / 60)}'${String(Math.round(s % 60)).padStart(2, '0')}"`;
const NIVEIS = ['parado', 'médio', 'bom'];

// 'parado' quando não há marca (não completa) ou está abaixo do corte de médio.
export function nivel(indice, valor) {
  if (!(valor > 0)) return 0;
  if (indice.melhor === 'menor') return valor <= indice.bom ? 2 : 1;
  return valor >= indice.bom ? 2 : valor >= indice.medio ? 1 : 0;
}
export const atinge = (indice, valor, alvo = indice.minimo) =>
  valor > 0 && (indice.melhor === 'menor' ? valor <= alvo : valor >= alvo);

const feito = (v) => v !== null && v !== undefined; // zero repetição é marca, não é "não testei"
const formatar = (indice, v) => {
  if (!feito(v)) return '—';
  return indice.tempo ? mmss(v) : `${String(v).replace('.', ',')}${indice.un ? ` ${indice.un}` : ''}`;
};

// Aceita "11:30", "11'30" ou segundos.
export function lerValor(texto, tempo) {
  const t = String(texto).trim().replace(',', '.');
  if (!t) return null;
  const partes = t.split(/[:'′]/);
  if (tempo && partes.length >= 2) return Number(partes[0]) * 60 + Number(partes[1].replace(/["″]/g, ''));
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function faseAtual(fases, hoje = diaNum()) {
  return fases.find((f) => hoje <= diaNumDe(f.ate)) || fases[fases.length - 1];
}

export function telaTaf(ctx) {
  const taf = ctx.banco.extras.taf?.default;
  if (!taf) return { no: h('div', {}, cabecalho('Teste físico'), vazio('Não consegui carregar o plano.')) };
  const { estado } = ctx;
  const sexo = estado.perfil.tafSexo;
  const escolher = (s) => () => { estado.perfil.tafSexo = s; ctx.salvar(); ctx.redesenhar(); };

  if (!sexo) {
    return {
      no: h('div', {}, cabecalho('Teste físico', 'Os índices são diferentes para homens e mulheres.'),
        cartao(null, h('div', { class: 'linha quebra' }, botao('Masculino', escolher('M'), 'primario'), botao('Feminino', escolher('F'), 'primario')))),
    };
  }

  const ultimo = (id) => [...estado.taf].reverse().find((r) => r[id] !== null && r[id] !== undefined)?.[id];
  const fase = faseAtual(taf.fases);
  const faseTreino = ['F1', 'F2', 'F3', 'F4'].includes(fase.id) ? fase.id : 'F1';

  const entradas = Object.fromEntries(taf.testes.map((t) => [t.id, h('input', { type: 'text', inputmode: 'decimal', placeholder: t[sexo].tempo ? 'mm:ss' : '' })]));
  const data = h('input', { type: 'date', value: diaDe() });
  const salvarMarcas = () => {
    const marca = { data: data.value || diaDe() };
    let algum = false;
    for (const t of taf.testes) {
      marca[t.id] = lerValor(entradas[t.id].value, t[sexo].tempo);
      if (marca[t.id] !== null) algum = true;
    }
    if (!algum) return ctx.avisar('Preencha pelo menos um teste.');
    estado.taf.push(marca);
    estado.taf.sort((a, b) => a.data.localeCompare(b.data));
    ctx.salvar();
    return ctx.redesenhar();
  };

  const no = h('div', {},
    cabecalho('Teste físico', 'De 23/07 a 01/08/2027. Comece devagar e comece já.'),
    h('section', { class: 'cartao alerta' }, h('p', {}, h('strong', {}, 'Médico primeiro. '), taf.aviso)),
    cartao('Seus índices',
      h('div', { class: 'tabela' }, h('table', {},
        h('thead', {}, h('tr', {}, ['Teste', 'Mínimo', 'Meta com folga', 'Sua marca', 'Nível'].map((x) => h('th', { scope: 'col' }, x)))),
        h('tbody', {}, taf.testes.map((t) => {
          const i = t[sexo];
          const v = ultimo(t.id);
          return h('tr', {},
            h('th', { scope: 'row' }, t.nome),
            h('td', {}, formatar(i, i.minimo)),
            h('td', {}, formatar(i, i.meta)),
            h('td', { class: feito(v) ? (atinge(i, v) ? 'bom' : 'ruim') : '' }, formatar(i, v)),
            h('td', {}, feito(v) ? NIVEIS[nivel(i, v)] : '—'));
        })))),
      h('p', { class: 'suave' }, `Sexo: ${sexo === 'M' ? 'masculino' : 'feminino'}.`),
      botao('Trocar', escolher(sexo === 'M' ? 'F' : 'M'), 'discreto')),
    cartao('Registrar um teste',
      h('label', { class: 'campo' }, h('span', {}, 'Data'), data),
      taf.testes.map((t) => h('label', { class: 'campo' }, h('span', {}, t[sexo].rotulo), entradas[t.id])),
      botao('Salvar marcas', salvarMarcas, 'primario'),
      estado.taf.length > 0 && h('details', {}, h('summary', {}, `Histórico (${estado.taf.length})`),
        h('ul', { class: 'lista' }, [...estado.taf].reverse().map((r) => h('li', {},
          h('span', {}, dataDeTexto(r.data)),
          h('span', {}, taf.testes.map((t) => formatar(t[sexo], r[t.id])).join(' · '))))))),
    cartao(`Agora: ${fase.nome}`,
      h('p', {}, `${dataCurta(new Date(`${fase.de}T12:00`))} a ${dataCurta(new Date(`${fase.ate}T12:00`))}. ${fase.foco}`),
      h('ul', { class: 'linhas' }, taf.semana.map(([dia, texto]) => h('li', {}, h('strong', {}, dia), h('span', {}, texto)))),
      h('p', { class: 'suave' }, `Próximo teste de controle: ${dataDeTexto(taf.controles.find((c) => diaNumDe(c) >= diaNum()) || taf.controles.at(-1))}.`)),
    cartao('Treino por exercício (no seu nível)',
      taf.testes.map((t) => {
        const chave = t.id === 'barra' ? `barra-${sexo}` : t.id;
        const n = nivel(t[sexo], ultimo(t.id));
        return h('details', {},
          h('summary', {}, `${t.nome}: nível ${NIVEIS[n]}`),
          h('p', {}, taf.progressao[chave][faseTreino][n]),
          h('ul', { class: 'suave' }, t.anula.map((x) => h('li', {}, x))));
      })),
    cartao('Regras do dia', h('ul', {}, taf.regras.map((x) => h('li', {}, x)))),
    cartao('Pare na hora e procure atendimento (SAMU 192)', h('ul', {}, taf.parar.map((x) => h('li', {}, x))),
      h('h3', {}, 'Suspenda e marque consulta'), h('ul', {}, taf.consultar.map((x) => h('li', {}, x)))),
    h('p', { class: 'suave' }, 'Os índices e regras são do edital. O plano de treino é orientação geral e não substitui um profissional.'));
  return { no };
}
