// Provas anteriores: abre o PDF oficial e marca as respostas num cartão que o app corrige.
// As questões não são copiadas para o app (são da banca), só as letras do gabarito.
import { h, botao, barra, cabecalho, cartao, vazio, dataDeTexto } from '../ui.js?v=dev';
import { CONCURSO } from '../../data/concurso.js?v=dev';

const LETRAS = ['A', 'B', 'C', 'D', 'E'];

export function corrigirProva(prova, respostas) {
  const porDisc = new Map();
  let certas = 0;
  const erradas = [];
  prova.gabarito.forEach((letra, i) => {
    const n = i + 1;
    const anulada = letra === null;
    const acertou = anulada || respostas[n] === letra; // questão anulada vale o ponto para todos
    if (acertou) certas += 1;
    else erradas.push({ n, sua: respostas[n] || null, certa: letra });
    const d = prova.disciplinas[i] || 'fora';
    const s = porDisc.get(d) || porDisc.set(d, { certas: 0, total: 0 }).get(d);
    s.total += 1;
    if (acertou) s.certas += 1;
  });
  return { certas, total: prova.gabarito.length, erradas, porDisc };
}

const nomeDisc = (id) => CONCURSO.disciplinas.find((d) => d.id === id)?.curta || 'Fora do edital atual';
const link = (url, texto) => url && h('a', { class: 'botao', href: url, target: '_blank', rel: 'noopener noreferrer' }, texto);

function umaProva(ctx, prova) {
  const salvo = (ctx.estado.provas[prova.id] ||= { respostas: {}, corrigida: null });
  const titulo = `Prova de ${prova.ano} (${prova.banca})`;
  const topo = [
    cabecalho(titulo, `${prova.cargo}${prova.aplicacao ? `, aplicada em ${dataDeTexto(prova.aplicacao)}` : ''}. Gabarito ${prova.definitivo ? 'definitivo' : 'não definitivo'}.`),
    cartao(null,
      h('p', {}, 'Abra a prova, resolva no papel com relógio e marque as letras aqui.'),
      h('div', { class: 'linha quebra' }, link(prova.prova_url, 'Abrir a prova (PDF)'), link(prova.gabarito_url, 'Gabarito original'), link(prova.fonte_oficial_url, 'Página oficial')),
      prova.observacao && h('p', { class: 'suave' }, prova.observacao)),
  ];
  if (!prova.gabarito.length) return { no: h('div', {}, topo) };

  const resultado = h('div', {});
  const linhas = prova.gabarito.map((_, i) => {
    const n = i + 1;
    const botoes = LETRAS.map((l) => h('button', {
      type: 'button', class: 'bolha', 'aria-pressed': String(salvo.respostas[n] === l), 'aria-label': `Questão ${n}, letra ${l}`,
      onclick: () => {
        if (salvo.respostas[n] === l) delete salvo.respostas[n];
        else salvo.respostas[n] = l;
        for (const b of botoes) b.setAttribute('aria-pressed', String(salvo.respostas[n] === b.textContent));
        ctx.salvar();
      },
    }, l));
    return h('li', {}, h('span', { class: 'numero' }, `${n}.`), botoes);
  });

  function mostrar() {
    const r = corrigirProva(prova, salvo.respostas);
    resultado.replaceChildren(
      cartao('Resultado',
        h('p', { class: 'destaque' }, `${r.certas} de ${r.total}`),
        h('ul', { class: 'disciplinas' }, [...r.porDisc].map(([d, s]) => h('li', {}, h('span', {}, nomeDisc(d)), barra(s.certas / s.total, `${s.certas} de ${s.total}`), h('span', {}, `${s.certas}/${s.total}`)))),
        r.erradas.length > 0 && h('p', {}, h('strong', {}, 'Erradas: '), r.erradas.map((e) => `${e.n} (você ${e.sua || 'em branco'}, certa ${e.certa})`).join('; ')),
        Object.entries(prova.alertas || {}).map(([n, texto]) => h('p', { class: 'alerta' }, `Questão ${n}: ${texto}`))));
  }

  const corrigir = () => {
    salvo.corrigida = Date.now();
    ctx.salvar();
    mostrar();
    resultado.scrollIntoView({ block: 'start' });
  };
  const limpar = () => {
    delete ctx.estado.provas[prova.id];
    ctx.salvar();
    ctx.redesenhar();
  };
  if (salvo.corrigida) mostrar();

  return {
    no: h('div', {}, topo,
      cartao('Cartão de respostas', h('ol', { class: 'gabarito' }, linhas),
        h('div', { class: 'linha quebra' }, botao('Corrigir', corrigir, 'primario'), botao('Limpar respostas', limpar, 'discreto'))),
      resultado),
  };
}

export function telaProvas(ctx, id) {
  const provas = ctx.banco.extras.provas?.default || [];
  const prova = provas.find((p) => p.id === id);
  if (prova) return umaProva(ctx, prova);
  const no = h('div', {},
    cabecalho('Provas anteriores', 'A de 2024 é da mesma banca. Guarde-a para as últimas semanas.'),
    provas.length
      ? cartao(null, h('ul', { class: 'blocos' }, provas.map((p) => {
        const salvo = ctx.estado.provas[p.id];
        const nota = salvo?.corrigida ? corrigirProva(p, salvo.respostas) : null;
        return h('li', { class: 'bloco' },
          h('div', { class: 'bloco-texto' },
            h('h3', {}, h('a', { href: `#/provas/${p.id}` }, `${p.ano} · ${p.banca}`)),
            h('p', { class: 'suave' }, p.gabarito.length ? `${p.gabarito.length} questões${nota ? ` · você fez ${nota.certas}` : ''}` : 'Só o link; não foi possível ler.')));
      })))
      : vazio('Lista de provas indisponível.'),
    h('p', { class: 'suave' }, 'Provas antigas tinham outras disciplinas; o app mostra quais questões ainda batem com o edital atual.'));
  return { no };
}
