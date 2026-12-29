// Uma questão na tela. Atualiza os próprios elementos ao responder, sem redesenhar a página
// (assim a rolagem não pula).
import { h, botao } from '../ui.js?v=dev';
import { criarRng, embaralhar } from '../rng.js?v=dev';
import { topico } from '../../data/topicos.js?v=dev';
import { disciplina } from '../../data/concurso.js?v=dev';

export const LETRAS = ['A', 'B', 'C', 'D', 'E'];
export const CERTEZAS = [
  { v: 3, nome: 'Tenho certeza', tecla: 'enter' },
  { v: 2, nome: 'Estou em dúvida', tecla: 'u' },
  { v: 1, nome: 'Chutei', tecla: 'h' },
];

// A mesma semente mantém a ordem das alternativas se a tela for redesenhada.
export const ordemDe = (semente, id) => embaralhar(criarRng(`${semente}:${id}`), [0, 1, 2, 3, 4]);

export const rotulo = (q) => {
  const t = topico(q.t);
  return `${disciplina(t.disc)?.curta || ''} · ${t.nome}`;
};

export const enunciado = (q) => [
  q.c && h('div', { class: 'apoio' }, q.c),
  h('p', { class: 'enunciado' }, q.q),
];

// 1 a 5 ou A a E escolhem a alternativa.
export const posicaoDaTecla = (k) => Math.max('12345'.indexOf(k), 'abcde'.indexOf(k));

export const listaAlternativas = (q, ordem, aoEscolher) =>
  ordem.map((alt, i) => {
    const b = h('button', { type: 'button', class: 'alternativa', 'aria-pressed': 'false', onclick: () => aoEscolher(alt) },
      h('span', { class: 'letra' }, LETRAS[i]), h('span', { class: 'texto' }, q.o[alt]));
    const nota = h('p', { class: 'comentario', hidden: true });
    return { alt, b, nota, li: h('li', {}, b, nota) };
  });

/**
 * Modo treino: escolhe, envia dizendo o quanto confia e vê a correção.
 * opcoes: { semente, resposta: {alt, certeza} | null, aoEnviar(alt, certeza), depois(resposta) }
 */
export function questaoTreino(q, { semente, resposta = null, aoEnviar, depois }) {
  let escolhida = resposta ? resposta.alt : null;
  const itens = listaAlternativas(q, ordemDe(semente, q.id), escolher);
  const envio = h('div', { class: 'envio' },
    h('p', { class: 'suave' }, 'Escolha e diga o quanto confia:'),
    CERTEZAS.map((c) => botao(c.nome, () => enviar(c.v), c.v === 3 ? 'primario' : '', { disabled: true })),
    h('p', { class: 'atalhos' }, 'Teclado: 1 a 5 escolhe · Enter certeza · U dúvida · H chute'));
  const retorno = h('div', { class: 'retorno', 'aria-live': 'polite' });
  const no = h('article', { class: 'questao' },
    h('p', { class: 'etiqueta' }, rotulo(q)),
    enunciado(q),
    h('ol', { class: 'alternativas' }, itens.map((x) => x.li)),
    envio,
    retorno);

  function escolher(alt) {
    if (resposta) return;
    escolhida = alt;
    for (const x of itens) x.b.setAttribute('aria-pressed', String(x.alt === alt));
    for (const b of envio.querySelectorAll('button')) b.disabled = false;
  }

  function enviar(certeza) {
    if (resposta || escolhida === null) return;
    resposta = { alt: escolhida, certeza };
    aoEnviar(escolhida, certeza);
    revelar();
  }

  function revelar() {
    const certa = resposta.alt === 0;
    envio.remove();
    for (const x of itens) {
      x.b.disabled = true;
      x.b.setAttribute('aria-pressed', String(x.alt === resposta.alt));
      if (x.alt === 0) x.b.classList.add('certa');
      else if (x.alt === resposta.alt) x.b.classList.add('errada');
      x.nota.textContent = x.alt === 0 ? q.e || '' : q.w?.[x.alt - 1] || '';
      x.nota.hidden = !x.nota.textContent;
    }
    const titulo = !certa ? 'Errou. Ela volta daqui a pouco.' : resposta.certeza === 1 ? 'Certa, mas no chute: vai voltar.' : 'Certa.';
    retorno.replaceChildren(
      h('p', { class: `veredito ${certa ? 'bom' : 'ruim'}` }, `${certa ? '✓' : '✗'} ${titulo}`),
      q.f ? h('p', { class: 'fonte' }, `Fonte: ${q.f}`) : '',
      depois ? depois(resposta) : '',
    );
  }

  if (resposta) revelar();

  function teclas(e) {
    if (resposta) return;
    const k = e.key.toLowerCase();
    const i = posicaoDaTecla(k);
    if (i >= 0 && itens[i]) escolher(itens[i].alt);
    else {
      const c = CERTEZAS.find((x) => x.tecla === k);
      // Enter sobre um dos botões de envio já clica nele.
      if (!c || (k === 'enter' && envio.contains(e.target))) return;
      e.preventDefault();
      enviar(c.v);
    }
  }

  return { no, teclas, respondida: () => !!resposta };
}
