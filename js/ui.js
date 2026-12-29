// Monta elementos sem innerHTML (o texto nunca vira marcação) e guarda os enfeites comuns.
export function h(tag, props = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'open') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) if (f !== null && f !== undefined && f !== false) el.append(f);
  return el;
}

export const botao = (texto, acao, classe = '', props = {}) =>
  h('button', { type: 'button', class: `botao ${classe}`.trim(), onclick: acao, ...props }, texto);

export function barra(fracao, rotulo, classe = '') {
  const miolo = h('span');
  miolo.style.width = `${Math.round(Math.max(0, Math.min(1, fracao)) * 100)}%`;
  return h('div', { class: `barra ${classe}`.trim(), role: 'img', 'aria-label': rotulo }, miolo);
}

export const pct = (x) => `${Math.round(x * 100)}%`;
export const um = (x) => (Math.round(x * 10) / 10).toLocaleString('pt-BR');

export function tempo(seg) {
  const s = Math.max(0, Math.round(seg));
  const horas = Math.floor(s / 3600);
  const min = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const resto = String(s % 60).padStart(2, '0');
  return horas ? `${horas}:${min}:${resto}` : `${min}:${resto}`;
}

export const dataCurta = (ms) => new Date(ms).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
export const dataDeTexto = (t) => {
  const [a, m, d] = t.split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const cabecalho = (titulo, sub, extra) =>
  h('header', { class: 'titulo' }, h('div', {}, h('h1', { tabindex: '-1' }, titulo), sub && h('p', { class: 'suave' }, sub)), extra);

export const cartao = (titulo, ...filhos) =>
  h('section', { class: 'cartao' }, titulo && h('h2', {}, titulo), ...filhos);

export const vazio = (texto) => h('p', { class: 'vazio' }, texto);

// Contador de tempo que só corre com a tela visível.
export function cronometro() {
  let soma = 0;
  let desde = document.visibilityState === 'visible' ? Date.now() : null;
  const aoMudar = () => {
    if (document.visibilityState === 'visible') desde = Date.now();
    else if (desde) { soma += Date.now() - desde; desde = null; }
  };
  document.addEventListener('visibilitychange', aoMudar);
  return {
    segundos: () => (soma + (desde ? Date.now() - desde : 0)) / 1000,
    parar: () => document.removeEventListener('visibilitychange', aoMudar),
  };
}
