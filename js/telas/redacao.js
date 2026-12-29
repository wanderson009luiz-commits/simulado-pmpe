// Redação: temas prováveis, folha com relógio de 70 minutos e correção guiada pelos critérios do edital.
import { h, botao, cabecalho, cartao, vazio, tempo, dataCurta, cronometro } from '../ui.js?v=dev';

const PORTOES_CURTOS = 'Alguma causa de zero aconteceu?';

export const linhasEstimadas = (texto, porLinha) =>
  texto.split('\n').filter((p) => p.trim()).reduce((s, p) => s + Math.ceil(p.length / porLinha), 0);

// itens: { tema: [0..2 x5], coesao: [...], estrutura: [...] }
export function pontuar(regras, avaliacao, { itens, erros, letraRuim, linhas, zera }) {
  if (zera.length) return { total: 0, notas: [0, 0, 0, 0], eliminada: true };
  const soma = (l) => l.reduce((a, b) => a + b, 0);
  const gramatica = Math.max(0, 10 - erros - (letraRuim ? 2 : 0));
  const notas = [soma(itens.tema), soma(itens.coesao), soma(itens.estrutura), gramatica];
  const faltam = linhas > 0 ? Math.max(0, regras.linhasMin - linhas) : 0;
  const total = Math.max(0, soma(notas) - faltam * avaliacao.descontoPorLinhaFaltante);
  return { total, notas, eliminada: total < regras.minimo };
}

function pedidoDeCorrecao(tema, red, texto) {
  const criterios = red.default.criterios.map((c, i) => `${i + 1}. ${c.nome} (0 a ${c.pontos})`).join('\n');
  return [
    'Corrija a redação abaixo como banca do concurso de Soldado da PM de Pernambuco (Instituto AOCP).',
    `Gênero: dissertativo-argumentativo, ${red.default.regras.linhasMin} a ${red.default.regras.linhasMax} linhas. Vale 40 pontos:`,
    criterios,
    'Dê a nota de cada critério, aponte cada erro de gramática com a correção, diga o que tiraria mais pontos e como melhorar. Seja rigoroso.',
    '',
    `Tema: ${tema.titulo}`,
    '',
    texto || '(cole ou fotografe aqui o texto escrito à mão)',
  ].join('\n');
}

function folha(ctx, red, tema) {
  const { regras, criterios } = red.default;
  const porLinha = red.treino?.caracteresPorLinha || 65;
  const crono = cronometro();
  let rodando = false;
  let gasto = 0;
  const relogio = h('strong', { class: 'relogio-prova' }, tempo(regras.tempoMin * 60));
  const texto = h('textarea', { rows: 18, 'aria-label': 'Seu texto', placeholder: 'Escreva aqui, ou faça à mão e use só o relógio.' });
  const contador = h('p', { class: 'suave' }, `Linhas estimadas: 0 (de ${regras.linhasMin} a ${regras.linhasMax}).`);
  texto.addEventListener('input', () => {
    contador.textContent = `Linhas estimadas: ${linhasEstimadas(texto.value, porLinha)} (de ${regras.linhasMin} a ${regras.linhasMax}).`;
  });
  let base = 0;
  const tictac = () => {
    if (!rodando) return;
    gasto = crono.segundos() - base;
    const resta = regras.tempoMin * 60 - gasto;
    relogio.textContent = resta >= 0 ? tempo(resta) : `+${tempo(-resta)}`;
    relogio.classList.toggle('ruim', resta < 0);
  };
  const timer = setInterval(tictac, 1000);
  const iniciar = botao('Iniciar o relógio', () => {
    rodando = !rodando;
    if (rodando) base = crono.segundos() - gasto;
    iniciar.textContent = rodando ? 'Pausar' : 'Continuar';
  }, 'primario');

  const correcao = h('div', {});
  const terminar = botao('Terminei: avaliar', () => {
    rodando = false;
    terminar.disabled = true;
    correcao.replaceChildren(avaliacao(ctx, red, tema, texto, () => gasto));
    correcao.scrollIntoView({ block: 'start' });
  });

  const no = h('div', {},
    cabecalho(tema.titulo, `Tema provável (chance ${tema.chance}). É palpite de treino.`),
    cartao('Proposta',
      h('p', {}, tema.proposta),
      tema.textos.map((t, i) => h('p', { class: 'apoio' }, `Texto ${i + 1}. ${t}`)),
      tema.conferir && h('p', { class: 'suave' }, `Antes de usar dados: ${tema.conferir}`)),
    cartao(null,
      h('div', { class: 'linha' }, relogio, iniciar),
      texto, contador,
      h('p', { class: 'suave' }, 'Na prova é à mão, caneta azul ou preta, sem nenhum nome ou sinal.'),
      terminar),
    correcao);
  return { no, sair: () => { clearInterval(timer); crono.parar(); } };
}

function avaliacao(ctx, red, tema, texto, segundos) {
  const { regras, criterios } = red.default;
  const itens = { tema: [], coesao: [], estrutura: [] };
  const zera = new Set();
  const porItem = criterios.slice(0, 3).map((c) => h('fieldset', {}, h('legend', {}, c.nome),
    c.itens.map((item, i) => {
      itens[c.id][i] = 0;
      const s = h('select', { onchange: () => { itens[c.id][i] = Number(s.value); } },
        h('option', { value: 0 }, 'Não fiz'), h('option', { value: 1 }, 'Pela metade'), h('option', { value: 2 }, 'Fiz bem'));
      return h('label', { class: 'campo' }, h('span', {}, item), s);
    })));
  const erros = h('input', { type: 'number', min: 0, value: 0 });
  const letra = h('input', { type: 'checkbox' });
  const digitadas = linhasEstimadas(texto.value, red.treino?.caracteresPorLinha || 65);
  const linhas = h('input', { type: 'number', min: 0, value: digitadas || '' });
  const portoes = h('fieldset', {}, h('legend', {}, PORTOES_CURTOS), regras.zera.map((z, i) => {
    const c = h('input', { type: 'checkbox', onchange: () => (c.checked ? zera.add(i) : zera.delete(i)) });
    return h('label', { class: 'marca-item' }, c, h('span', {}, z));
  }));
  const resultado = h('div', { 'aria-live': 'polite' });

  const salvarNota = () => {
    const r = pontuar(regras, red.avaliacao, {
      itens, erros: Number(erros.value) || 0, letraRuim: letra.checked, linhas: Number(linhas.value) || 0, zera: [...zera],
    });
    ctx.estado.redacoes.push({ quando: Date.now(), tema: tema.id, total: r.total, notas: r.notas, eliminada: r.eliminada, segundos: Math.round(segundos()), texto: texto.value.slice(0, 4000) });
    ctx.salvar();
    const faixa = red.avaliacao.faixas.find((f) => r.total >= f.de && r.total <= f.ate);
    resultado.replaceChildren(
      h('p', { class: 'destaque' }, `${r.total} de ${regras.valor}`, h('small', {}, faixa ? faixa.leitura : '')),
      h('p', { class: 'suave' }, `Tema ${r.notas[0]}/10, coesão ${r.notas[1]}/10, estrutura ${r.notas[2]}/10, gramática ${r.notas[3]}/10.`),
      red.eixos?.[tema.id] && h('p', {}, h('strong', {}, 'Um caminho para este tema: '), red.eixos[tema.id]),
      botao('Copiar pedido de correção para uma IA', () => navigator.clipboard.writeText(pedidoDeCorrecao(tema, red, texto.value))
        .then(() => ctx.avisar('Copiado. Cole no assistente que você usa.'), () => ctx.avisar('Não consegui copiar.'))),
      h('p', { class: 'suave' }, red.avaliacao.dica));
  };

  return cartao('Correção guiada',
    h('p', { class: 'suave' }, red.avaliacao.escalaItem),
    porItem,
    h('p', {}, red.avaliacao.gramatica),
    h('label', { class: 'campo' }, h('span', {}, 'Erros de gramática encontrados'), erros),
    h('label', { class: 'marca-item' }, letra, h('span', {}, 'A letra atrapalha a leitura')),
    h('label', { class: 'campo' }, h('span', {}, 'Linhas escritas na folha'), linhas),
    portoes,
    botao('Calcular e guardar a nota', salvarNota, 'primario'),
    resultado);
}

export function telaRedacao(ctx, id) {
  const red = ctx.banco.extras.redacao;
  if (!red?.default) return { no: h('div', {}, cabecalho('Redação'), vazio('Não consegui carregar os temas.')) };
  const { regras, temas, estrutura, erros, modelos } = red.default;
  const tema = temas.find((t) => t.id === id);
  if (tema) return folha(ctx, red, tema);

  const feitas = [...ctx.estado.redacoes].reverse();
  const nomeTema = (tid) => temas.find((t) => t.id === tid)?.titulo || tid;
  const no = h('div', {},
    cabecalho('Redação', `Vale ${regras.valor} pontos. Mínimo ${regras.minimo}. Meta: duas por semana, à mão.`),
    cartao('Como é corrigida',
      h('ul', {},
        h('li', {}, 'Só é corrigida se você passar na objetiva e ficar dentro do limite de posições.'),
        h('li', {}, 'É escrita à mão, na mesma prova, dentro das 5 horas.'),
        h('li', {}, 'Qualquer nome, sinal ou desenho na folha zera.')),
      h('details', {}, h('summary', {}, 'Regras completas'), h('p', {}, regras.correcao)),
      h('p', { class: 'suave' }, red.treino?.tempo)),
    cartao('Estrutura que funciona', h('ol', {}, estrutura.map((e) => h('li', {}, h('strong', {}, `${e.parte} (${e.linhas} linhas): `), e.fazer, h('br'), h('em', {}, e.exemplo))))),
    cartao('Temas para treinar', h('ul', { class: 'blocos' }, temas.map((t) => {
      const vezes = ctx.estado.redacoes.filter((r) => r.tema === t.id).length;
      return h('li', { class: 'bloco' },
        h('div', { class: 'bloco-texto' }, h('h3', {}, t.titulo), h('p', { class: 'suave' }, `Chance ${t.chance}${vezes ? ` · feita ${vezes}x` : ''}`)),
        botao('Escrever', () => ctx.ir(`redacao/${t.id}`), vezes ? '' : 'primario'));
    }))),
    feitas.length > 0 && cartao('Suas redações', h('ul', { class: 'lista' }, feitas.map((r) => h('li', {},
      h('span', {}, `${dataCurta(r.quando)} · ${nomeTema(r.tema)}`), h('span', { class: r.eliminada ? 'ruim' : 'bom' }, `${r.total}`))))),
    cartao('Erros que derrubam', h('details', {}, h('summary', {}, `Lista (${erros.length})`), h('ul', {}, erros.map((x) => h('li', {}, x))))),
    cartao('Modelos comentados', modelos.map((m) => h('details', {},
      h('summary', {}, nomeTema(m.tema)),
      h('p', { class: 'apoio' }, m.linhas.join(' ')),
      h('p', { class: 'suave' }, m.comentario)))),
    red.temasCobrados && cartao('Temas que já caíram', h('ul', {}, red.temasCobrados.lista.map((x) => h('li', {}, `${x.ano}, ${x.prova} (${x.banca}): ${x.tema}`))), h('p', { class: 'suave' }, red.temasCobrados.padrao)));
  return { no };
}
