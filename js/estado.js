// Progresso guardado no aparelho. Nada sai daqui: não há servidor.
// A origem github.io é dividida com outros apps, por isso as chaves começam com "alvorada.".
export const CHAVE = 'alvorada.v1';
const CHAVE_COPIA = 'alvorada.v1.ilegivel';
const MAX_RESPOSTAS = 20000;

export function estadoInicial() {
  return {
    v: 1,
    perfil: { dataProva: null, minutosDia: 120, tafSexo: '', tafNivel: '', tema: '' },
    itens: {}, // chave -> { s, sf, d, ult (ms), vence (dia), n, err } (ver js/memoria.js)
    respostas: [], // [quando (ms), id, acerto 0|1, certeza 0..3, segundos, modo, alternativa marcada]
    motivos: {}, // id -> por que errou
    marcadas: {}, // id -> true
    contestadas: {}, // id -> ms (questão que a pessoa acha errada)
    lidos: {}, // assunto -> ms (resumo já lido)
    simulados: [],
    redacoes: [],
    taf: [], // { data, barra, salto, natacao, abdominal, corrida }
    provas: {}, // id da prova antiga -> { respostas: { n: letra }, corrigida (ms) }
    dias: {}, // 'AAAA-MM-DD' -> { min, q, ac }
    missao: null,
    sessao: null, // treino em andamento, para retomar depois de fechar
  };
}

const objeto = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : null);
const lista = (x) => (Array.isArray(x) ? x : []);

// Aceita o que for reconhecível e completa o resto: um campo estragado não apaga o histórico.
export function normalizar(bruto) {
  const base = estadoInicial();
  const x = objeto(bruto);
  if (!x || x.v !== 1) return base;
  return {
    ...base,
    perfil: { ...base.perfil, ...objeto(x.perfil) },
    itens: objeto(x.itens) || {},
    respostas: lista(x.respostas).filter((r) => Array.isArray(r) && typeof r[1] === 'string'),
    motivos: objeto(x.motivos) || {},
    marcadas: objeto(x.marcadas) || {},
    contestadas: objeto(x.contestadas) || {},
    lidos: objeto(x.lidos) || {},
    simulados: lista(x.simulados).filter(objeto),
    redacoes: lista(x.redacoes).filter(objeto),
    taf: lista(x.taf).filter(objeto),
    provas: objeto(x.provas) || {},
    dias: objeto(x.dias) || {},
    missao: objeto(x.missao),
    sessao: objeto(x.sessao),
  };
}

export function carregar(armazem = globalThis.localStorage) {
  let texto = null;
  try {
    texto = armazem.getItem(CHAVE);
    return texto ? normalizar(JSON.parse(texto)) : estadoInicial();
  } catch {
    // Texto ilegível fica guardado à parte, para não ser sobrescrito pelo estado vazio.
    try { if (texto) armazem.setItem(CHAVE_COPIA, texto); } catch { /* sem espaço: nada a fazer */ }
    return estadoInicial();
  }
}

// Devolve false se o aparelho não deixou gravar (modo anônimo, sem espaço).
export function salvar(estado, armazem = globalThis.localStorage) {
  if (estado.respostas.length > MAX_RESPOSTAS) estado.respostas.splice(0, estado.respostas.length - MAX_RESPOSTAS);
  try {
    armazem.setItem(CHAVE, JSON.stringify(estado));
    return true;
  } catch {
    return false;
  }
}

export const exportar = (estado) => JSON.stringify({ app: 'alvorada', quando: new Date().toISOString(), estado });

export function importar(texto) {
  let x;
  try { x = JSON.parse(texto); } catch { return null; }
  if (objeto(x)?.app !== 'alvorada' || objeto(x.estado)?.v !== 1) return null;
  return normalizar(x.estado);
}

// Data local no formato AAAA-MM-DD (o "dia de estudo" é o do aparelho, não o UTC).
export function diaDe(ms = Date.now()) {
  const d = new Date(ms);
  const dois = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

// Número inteiro do dia local, para contar dias sem erro de fuso ou horário de verão.
export function diaNum(ms = Date.now()) {
  const d = new Date(ms);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
}

export function diaNumDe(texto) {
  const [a, m, d] = String(texto).split('-').map(Number);
  return Date.UTC(a, m - 1, d) / 864e5;
}

export function registrarResposta(estado, { id, acerto, certeza = 2, segundos = 0, modo = '', alternativa = -1 }, agora = Date.now()) {
  estado.respostas.push([agora, id, acerto ? 1 : 0, certeza, Math.round(segundos), modo, alternativa]);
  const dia = diaDe(agora);
  const d = estado.dias[dia] || { min: 0, q: 0, ac: 0 };
  d.q += 1;
  d.ac += acerto ? 1 : 0;
  d.min += Math.min(segundos, 300) / 60; // uma questão esquecida aberta não vira hora de estudo
  estado.dias[dia] = d;
}
