// Memória de cada questão e cartão: FSRS-7 (quanto tempo até a chance de lembrar cair a 90%).
//
// O núcleo (W, curva, intervalo, revisar) foi adaptado do ts-fsrs, models/fsrs-7:
// https://github.com/open-spaced-repetition/ts-fsrs
//
// MIT License
// Copyright (c) 2026 Open Spaced Repetition
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
// associated documentation files (the "Software"), to deal in the Software without restriction,
// including without limitation the rights to use, copy, modify, merge, publish, distribute,
// sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
// The above copyright notice and this permission notice shall be included in all copies or
// substantial portions of the Software.
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
// NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
// NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
// OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
//
// Estado: { s: estabilidade longa (dias), sf: estabilidade curta (dias), d: dificuldade 1..10 }.
// Nota: 1 = errei, 2 = difícil, 3 = bom, 4 = fácil. Tempo em dias, com fração.

export const W = Object.freeze([
  0.1104, 2.2395, 3.9221, 11.7841, 6.1686, 0.6457, 3.6807, 1.9795, 0, 1.3826,
  0.7024, 0.5999, 0.8146, 0.6398, 1, 1.3207, 0.6707, 3.8668, 0.4416, 0.0934,
  1.8631, 0.6162, 1.0869, 0.1567, 0.0801, 0.2421, 0.9464, 0.1433, 0.7145, 0,
  0.5667, 0.3734, 0.5333, 0.3048,
]);

const S_MIN = 0.0001;
const S_MAX = 36500;
const T_MIN = 1 / 86400; // 1 segundo
const clamp = (x, lo, hi) => Math.min(Math.max(x, lo), hi);
const r8 = (x) => Math.round(x * 1e8) / 1e8;

// Cada componente da curva é (1 + escala * t) ^ decaimento.
const pot = (t, c) => (1 + c.escala * Math.max(t, 0)) ** c.dec;
const dpot = (t, c) => c.dec * (1 + c.escala * Math.max(t, 0)) ** (c.dec - 1) * c.escala;

function curva(st, w) {
  const s = clamp(st.s, S_MIN, S_MAX);
  const sf = clamp(st.sf, S_MIN, S_MAX);
  const d = clamp(st.d, 1, 10);

  const decCurto = -clamp(w[23] * sf ** (w[33] - 0.3), 0.01, 0.95);
  const fatorCurto = Math.exp(Math.min(Math.log(w[25]) / decCurto, 60)) - 1;
  const curto = { dec: decCurto, escala: fatorCurto / sf };

  const decLongo = -clamp(w[24], 0.01, 0.95);
  const escalaLongo = ((w[26] ** (1 / decLongo) - 1) * Math.exp((d - 5) * (w[32] - 0.3))) / s;
  const longo = { dec: decLongo, escala: escalaLongo };

  const pesoCurto = w[27] * sf ** -w[29];
  const pesoLongo = w[28] * s ** w[30] * Math.exp((d - 5) * (w[31] - 0.5));
  return { s, sf, d, curto, longo, pesoCurto, pesoLongo };
}

const rDe = (t, c) =>
  ((c.pesoCurto * pot(t, c.curto) + c.pesoLongo * pot(t, c.longo)) / (c.pesoCurto + c.pesoLongo)) *
    (1 - 2e-5) + 1e-5;
const drDe = (t, c) =>
  ((c.pesoCurto * dpot(t, c.curto) + c.pesoLongo * dpot(t, c.longo)) / (c.pesoCurto + c.pesoLongo)) *
  (1 - 2e-5);

/** Probabilidade de lembrar t dias depois da última revisão. */
export const R = (t, st, w = W) => rDe(t, curva(st, w));

/** Dias até R cair para a retenção desejada (resolve R(t) = alvo: Newton em log t, depois bisseção). */
export function intervalo(st, retencao = 0.9, w = W) {
  const alvo = clamp(retencao, 0.0001, 0.9999);
  if (alvo >= 0.9999) return 0;
  const c = curva(st, w);
  const maior = Math.max(c.s, c.sf);
  let lt = Math.log(maior);
  for (let i = 0; i < 7; i++) {
    lt = clamp(lt, Math.log(T_MIN), Math.log(S_MAX));
    const t = clamp(Math.exp(lt), T_MIN, S_MAX);
    lt -= clamp((rDe(t, c) - alvo) / Math.min(drDe(t, c) * t, -1e-12), -4, 4);
    if (!Number.isFinite(lt)) break;
  }
  const t = clamp(Math.exp(lt), 0, S_MAX);
  if (Math.abs(rDe(t, c) - alvo) <= 0.001) return t;
  let lo = 0;
  let hi = Math.min(Math.max(maior, 1), S_MAX);
  while (rDe(hi, c) > alvo && hi < S_MAX) hi = Math.min(2 * hi, S_MAX);
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (rDe(m, c) > alvo) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

// Nova estabilidade. k = 7 para a longa (w7..w14), k = 15 para a curta (w15..w22).
function proximaS(w, s, d, r, nota, k) {
  const falha = Math.min(s, w[k + 3] * ((s + 1) ** w[k + 4] - 1) * Math.exp((1 - r) * w[k + 5]));
  if (nota === 1) return falha;
  const ganho =
    1 + Math.exp(w[k] - 1.5) * (11 - d) * s ** -w[k + 1] * (Math.exp((1 - r) * w[k + 2]) - 1) *
      (nota === 2 ? w[k + 6] : 1) * (nota === 4 ? w[k + 7] : 1);
  return Math.max(falha, s * ganho);
}

const d0 = (w, nota) => w[4] - Math.exp(w[5] * (nota - 1)) + 1;

/**
 * Novo estado depois de uma resposta.
 * @param st   estado anterior, ou null se o item é novo
 * @param nota 1..4
 * @param dias tempo desde a revisão anterior, em dias (pode ser fração)
 */
export function revisar(st, nota, dias = 0, r = null, w = W) {
  if (![1, 2, 3, 4].includes(nota)) throw new RangeError(`nota inválida: ${nota}`);
  if (!st) {
    const s0 = clamp(w[nota - 1], S_MIN, S_MAX);
    return { s: r8(s0), sf: clamp(r8(0.8 * s0), S_MIN, S_MAX), d: clamp(r8(d0(w, nota)), 1, 10) };
  }
  const c = curva(st, w);
  const rr = r ?? rDe(dias, c);
  const s = proximaS(w, c.s, c.d, rr, nota, 7);
  let sf = proximaS(w, c.sf, c.d, pot(dias, c.curto), nota, 15);
  if (nota === 1) sf = Math.min(sf, 0.8 * s);
  let delta = -w[6] * (nota - 3);
  if (nota === 1) delta *= rr + 0.1;
  const d = 0.01 * d0(w, 4) + 0.99 * (c.d + ((10 - c.d) * delta) / 9);
  return { s: clamp(r8(s), S_MIN, S_MAX), sf: clamp(r8(sf), S_MIN, S_MAX), d: clamp(r8(d), 1, 10) };
}

// ---- Regras do app (não fazem parte do FSRS) ----

/** Certeza: 1 chute, 2 dúvida, 3 certeza, 0 não informada. Acerto no chute não é lembrança. */
export function notaDaResposta(correta, certeza) {
  if (!correta || certeza === 1) return 1;
  return certeza === 3 ? 3 : 2;
}

/**
 * Dia (número inteiro) da próxima revisão.
 * Primeiro contato volta em até 2 dias; o que chegaria fraco à prova é puxado para os últimos 10.
 */
export function proximaRevisao(st, hoje, { diaProva = null, primeira = false, retencao = 0.9 } = {}) {
  let vence = hoje + Math.max(1, Math.floor(intervalo(st, retencao)));
  if (primeira) vence = Math.min(vence, hoje + 2);
  if (diaProva !== null && diaProva > hoje && vence > diaProva - 1 && R(diaProva - hoje, st) < 0.9) {
    vence = Math.max(hoje + 1, diaProva - 10);
  }
  return vence;
}

/** Quanto a chance de lembrar no dia da prova sobe se o item for revisado hoje. Ordena a fila. */
export function ganhoNaProva(st, diasDesdeUltima, diasAteProva) {
  const p = R(diasDesdeUltima, st);
  const semRevisar = R(diasDesdeUltima + diasAteProva, st);
  const seAcertar = revisar(st, 3, diasDesdeUltima);
  const seErrar = revisar(revisar(st, 1, diasDesdeUltima), 3, 10 / 1440);
  return p * R(diasAteProva, seAcertar) + (1 - p) * R(diasAteProva, seErrar) - semRevisar;
}
