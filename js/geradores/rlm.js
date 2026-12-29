// Raciocínio Lógico e Matemática: enunciado e gabarito calculados, questão nova a cada semente.
// o[0] é a certa; w[i] diz o erro que leva a o[i+1].
import { criarRng, inteiro, escolher, embaralhar } from '../rng.js?v=dev';

const GENERICO = 'Conta errada: refaça o cálculo passo a passo, conferindo cada dado do enunciado.';
const num = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const reais = (x) => `R$ ${x.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const mdc = (a, b) => (b ? mdc(b, a % b) : Math.abs(a));
const fracao = (n, d) => { const g = mdc(n, d) || 1; return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`; };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// Quatro erradas distintas da certa e entre si; reserva(k) completa se faltar.
function alternativas(r, certa, candidatas, reserva) {
  const vistas = new Set([certa]);
  const erradas = [];
  const tentar = ([texto, porque]) => {
    if (erradas.length < 4 && texto !== null && !vistas.has(texto)) {
      vistas.add(texto);
      erradas.push([texto, porque]);
    }
  };
  embaralhar(r, candidatas).forEach(tentar);
  for (let k = 1; reserva && erradas.length < 4 && k < 80; k++) tentar([reserva(k), GENERICO]);
  return { o: [certa, ...erradas.map((x) => x[0])], w: erradas.map((x) => x[1]) };
}

// Alternativas numéricas; as inválidas (negativas, infinitas) são descartadas.
function numerica(r, valor, candidatas, fmt = num) {
  const validas = candidatas.map(([v, porque]) => [Number.isFinite(v) && v >= 0 ? fmt(v) : null, porque]);
  return alternativas(r, fmt(valor), validas, (k) => {
    const v = valor + (k % 2 ? 1 : -1) * Math.ceil(k / 2);
    return v >= 0 ? fmt(v) : null;
  });
}

// ---------- Lógica proposicional ----------

const FRASES = [
  ['o soldado está de serviço', 'o soldado não está de serviço'],
  ['a viatura está abastecida', 'a viatura não está abastecida'],
  ['o rádio funciona', 'o rádio não funciona'],
  ['a ocorrência foi registrada', 'a ocorrência não foi registrada'],
  ['o sargento comanda a guarnição', 'o sargento não comanda a guarnição'],
  ['chove no Recife', 'não chove no Recife'],
  ['o candidato estuda todos os dias', 'o candidato não estuda todos os dias'],
  ['o plantão terminou', 'o plantão não terminou'],
  ['o relatório foi entregue', 'o relatório não foi entregue'],
  ['a rua está interditada', 'a rua não está interditada'],
  ['Ana é soldado', 'Ana não é soldado'],
  ['o trânsito está livre', 'o trânsito não está livre'],
];
const LINHAS = [[true, true], [true, false], [false, true], [false, false]];
export const tabela = (f) => LINHAS.map(([p, q]) => (f(p, q) ? '1' : '0')).join('');

const E = (a, b) => `${cap(a)} e ${b}.`;
const OU = (a, b) => `${cap(a)} ou ${b}.`;
const SE = (a, b) => `Se ${a}, então ${b}.`;
const SSE = (a, b) => `${cap(a)} se, e somente se, ${b}.`;

const formas = (P, nP, Q, nQ) => [
  [E(P, Q), (p, q) => p && q],
  [E(P, nQ), (p, q) => p && !q],
  [E(nP, Q), (p, q) => !p && q],
  [E(nP, nQ), (p, q) => !p && !q],
  [OU(P, Q), (p, q) => p || q],
  [OU(P, nQ), (p, q) => p || !q],
  [OU(nP, Q), (p, q) => !p || q],
  [OU(nP, nQ), (p, q) => !p || !q],
  [SE(P, Q), (p, q) => !p || q],
  [SE(Q, P), (p, q) => !q || p],
  [SE(P, nQ), (p, q) => !p || !q],
  [SE(nP, nQ), (p, q) => p || !q],
  [SE(nQ, nP), (p, q) => q || !p],
  [SE(nP, Q), (p, q) => p || q],
  [SE(nQ, P), (p, q) => q || p],
  [SSE(P, Q), (p, q) => p === q],
  [SSE(P, nQ), (p, q) => p !== q],
];

// Contraexemplo que mostra por que a alternativa não serve.
function contraexemplo(f, alvo, P, nP, Q, nQ) {
  const [p, q] = LINHAS.find(([a, b]) => f(a, b) !== alvo(a, b));
  const valor = (v) => (v ? 'verdadeira' : 'falsa');
  return `Não equivale: no caso em que "${p ? P : nP}" e "${q ? Q : nQ}", esta frase é ${valor(f(p, q))} e a resposta teria de ser ${valor(alvo(p, q))}.`;
}

function proposicional(r, { original, alvo, comando, regra }) {
  const [[P, nP], [Q, nQ]] = embaralhar(r, FRASES);
  const enunciado = original(P, nP, Q, nQ);
  const todas = formas(P, nP, Q, nQ).filter(([texto]) => texto !== enunciado);
  const certas = todas.filter(([, f]) => tabela(f) === tabela(alvo));
  const [certa, fCerta] = escolher(r, certas);
  // Uma errada por tabela-verdade: duas erradas equivalentes entre si entregariam a resposta.
  const porTabela = new Map();
  for (const [texto, f] of embaralhar(r, todas)) {
    const t = tabela(f);
    if (t !== tabela(alvo) && !porTabela.has(t)) porTabela.set(t, [texto, f]);
  }
  const erradas = embaralhar(r, [...porTabela.values()]).slice(0, 4);
  return {
    q: `${comando}\n"${enunciado}"`,
    o: [certa, ...erradas.map(([texto]) => texto)],
    w: erradas.map(([, f]) => contraexemplo(f, alvo, P, nP, Q, nQ)),
    e: regra,
    aux: { tabelas: [tabela(fCerta), ...erradas.map(([, f]) => tabela(f))], alvo: tabela(alvo) },
  };
}

const NEGACAO = 'Assinale a alternativa que apresenta a negação da proposição:';
const EQUIVALE = 'Assinale a alternativa logicamente equivalente à proposição:';

// ---------- Quantificadores ----------

const PARES = [
  ['soldado', 'militar'], ['policial', 'servidor público'], ['recifense', 'pernambucano'],
  ['sargento', 'graduado'], ['patrulheiro', 'motorista'], ['aprovado', 'estudioso'], ['oficial', 'militar'],
];

function quantificador(r) {
  const [A, B] = escolher(r, PARES);
  const casos = [
    {
      frase: `Todo ${A} é ${B}.`,
      certa: `Algum ${A} não é ${B}.`,
      erradas: [`Nenhum ${A} é ${B}.`, `Algum ${A} é ${B}.`, `Todo ${B} é ${A}.`, `Nenhum ${B} é ${A}.`, `Algum ${B} não é ${A}.`, `Algum ${B} é ${A}.`],
      e: 'Para negar "todo", basta um contraexemplo: "algum ... não é ...". "Nenhum" é o contrário, não a negação.',
    },
    {
      frase: `Nenhum ${A} é ${B}.`,
      certa: `Algum ${A} é ${B}.`,
      erradas: [`Todo ${A} é ${B}.`, `Algum ${A} não é ${B}.`, `Todo ${B} é ${A}.`, `Algum ${B} não é ${A}.`, `Nenhum ${B} é ${A}.`],
      e: 'Negar "nenhum" é afirmar que existe pelo menos um: "algum ... é ...".',
    },
    {
      frase: `Algum ${A} é ${B}.`,
      certa: `Nenhum ${A} é ${B}.`,
      erradas: [`Algum ${A} não é ${B}.`, `Todo ${A} é ${B}.`, `Todo ${B} é ${A}.`, `Algum ${B} não é ${A}.`, `Algum ${B} é ${A}.`],
      e: 'Negar "algum" é dizer que não há nenhum.',
    },
  ];
  const caso = escolher(r, casos);
  const porque = (texto) => (texto.startsWith('Nenhum') && caso.frase.startsWith('Todo')
    ? '"Nenhum" é o contrário de "todo", não a sua negação: as duas frases podem ser falsas juntas.'
    : 'Esta frase pode ter o mesmo valor lógico da original, por isso não é a negação.');
  return {
    q: `${NEGACAO}\n"${caso.frase}"`,
    ...alternativas(r, caso.certa, caso.erradas.map((t) => [t, porque(t)])),
    e: caso.e,
  };
}

// ---------- Valor lógico ----------

const COMPOSTAS = [
  ['p ∧ ¬q', (p, q) => p && !q], ['¬p ∨ r', (p, q, s) => !p || s], ['p → q', (p, q) => !p || q],
  ['q → p', (p, q) => !q || p], ['¬(p ∧ r)', (p, q, s) => !(p && s)], ['(p ∨ q) → r', (p, q, s) => !(p || q) || s],
  ['p ↔ q', (p, q) => p === q], ['¬p ∧ ¬q', (p, q) => !p && !q], ['(p → q) ∧ r', (p, q, s) => (!p || q) && s],
  ['¬r → p', (p, q, s) => s || p], ['q ∧ r', (p, q, s) => q && s], ['¬q ∨ ¬r', (p, q, s) => !q || !s],
  ['(p ∧ q) ∨ ¬r', (p, q, s) => (p && q) || !s], ['r → (p ∧ q)', (p, q, s) => !s || (p && q)], ['¬p ↔ r', (p, q, s) => !p === s],
];

function valorLogico(r) {
  for (;;) {
    const v = [r() < 0.5, r() < 0.5, r() < 0.5];
    const pedeVerdadeira = r() < 0.5;
    const comValor = embaralhar(r, COMPOSTAS).map(([t, f]) => [t, f(...v)]);
    const certas = comValor.filter(([, x]) => x === pedeVerdadeira);
    const erradas = comValor.filter(([, x]) => x !== pedeVerdadeira);
    if (!certas.length || erradas.length < 4) continue;
    const nome = (x) => (x ? 'VERDADEIRA' : 'FALSA');
    const letra = (x) => (x ? 'V' : 'F');
    return {
      q: `Sabendo que p é ${nome(v[0])}, q é ${nome(v[1])} e r é ${nome(v[2])}, assinale a proposição ${nome(pedeVerdadeira)}.`,
      o: [certas[0][0], ...erradas.slice(0, 4).map(([t]) => t)],
      w: erradas.slice(0, 4).map(([t, x]) => `Com esses valores, ${t} é ${nome(x)}.`),
      e: `Troque p, q e r por ${v.map(letra).join(', ')} e resolva de dentro para fora. O condicional só é falso em V → F.`,
      aux: { valores: v, pedeVerdadeira },
    };
  }
}

// ---------- Sequências ----------

function sequencia(r) {
  const tipo = inteiro(r, 0, 4);
  let termos;
  let e;
  if (tipo === 0) {
    const a = inteiro(r, 2, 20); const d = inteiro(r, 3, 12);
    termos = Array.from({ length: 7 }, (_, i) => a + i * d);
    e = `Progressão aritmética: cada termo soma ${d} ao anterior.`;
  } else if (tipo === 1) {
    const a = inteiro(r, 1, 5); const q = inteiro(r, 2, 3);
    termos = Array.from({ length: 7 }, (_, i) => a * q ** i);
    e = `Progressão geométrica: cada termo é o anterior vezes ${q}.`;
  } else if (tipo === 2) {
    const a = inteiro(r, 1, 9); const d = inteiro(r, 2, 5); const k = inteiro(r, 1, 3);
    termos = [a];
    for (let i = 0; i < 6; i++) termos.push(termos[i] + d + i * k);
    e = `As diferenças crescem de ${k} em ${k}, começando em ${d}.`;
  } else if (tipo === 3) {
    const a = inteiro(r, 1, 10); const da = inteiro(r, 2, 6); const b = inteiro(r, 30, 60); const db = inteiro(r, 3, 7);
    termos = Array.from({ length: 7 }, (_, i) => (i % 2 ? b - db * ((i - 1) / 2) : a + da * (i / 2)));
    e = `Duas sequências intercaladas: a das posições ímpares soma ${da}; a das pares subtrai ${db}.`;
  } else {
    termos = [inteiro(r, 1, 6), inteiro(r, 2, 8)];
    for (let i = 2; i < 7; i++) termos.push(termos[i - 1] + termos[i - 2]);
    e = 'Cada termo é a soma dos dois anteriores.';
  }
  const prox = termos[6];
  const vistos = termos.slice(0, 6);
  const dif = vistos[5] - vistos[4];
  return {
    q: `Qual é o próximo termo da sequência ${vistos.map(num).join(', ')}, ...?`,
    ...numerica(r, prox, [
      [vistos[5] + dif, 'Repetiu a última diferença sem conferir a lei de formação.'],
      [prox + Math.abs(dif), 'Avançou um passo a mais.'],
      [vistos[5] + vistos[4], 'Somou os dois últimos, mas essa não é a regra.'],
      [vistos[5] * 2, 'Dobrou o último termo, mas essa não é a regra.'],
      [prox + 2, GENERICO],
      [prox - 2, GENERICO],
    ]),
    e,
    aux: { termos },
  };
}

// ---------- Porcentagem ----------

function porcentagemSucessiva(r) {
  const preco = 20 * inteiro(r, 6, 30);
  const d = 5 * inteiro(r, 2, 6);
  const a = 5 * inteiro(r, 2, 6);
  const final = Math.round(preco * (100 - d) * (100 + a)) / 10000;
  return {
    q: `Um par de coturnos custava ${reais(preco)}. Teve um desconto de ${d}% e, depois, um acréscimo de ${a}% sobre o novo preço. Qual é o preço final?`,
    ...numerica(r, final, [
      [preco * (100 - d + a) / 100, 'Somou os percentuais; o acréscimo incide sobre o preço já com desconto.'],
      [preco * (100 - d) / 100, 'Parou no desconto e esqueceu o acréscimo.'],
      [preco * (100 + a) / 100, 'Aplicou só o acréscimo.'],
      [preco, 'Desconto e acréscimo não se anulam: as bases são diferentes.'],
      [preco * (100 - d) / 100 + preco * a / 100, 'Calculou o acréscimo sobre o preço antigo.'],
    ], reais),
    e: `Multiplique os fatores: ${reais(preco)} × ${num((100 - d) / 100)} × ${num((100 + a) / 100)} = ${reais(final)}.`,
    aux: { preco, desconto: d, acrescimo: a, final },
  };
}

function porcentagemReversa(r) {
  const original = 10 * inteiro(r, 8, 60);
  const desc = escolher(r, [10, 20, 25, 30, 40]);
  const pago = original * (100 - desc) / 100;
  return {
    q: `Depois de um desconto de ${desc}%, um rádio comunicador saiu por ${reais(pago)}. Qual era o preço antes do desconto?`,
    ...numerica(r, original, [
      [pago * (100 + desc) / 100, `Somou ${desc}% ao preço pago; o desconto foi calculado sobre o preço antigo, que é maior.`],
      [pago + desc, 'Somou o percentual como se fosse reais.'],
      [pago * (100 - desc) / 100, 'Aplicou o desconto de novo.'],
      [pago * 100 / desc, 'Tratou o preço pago como se fosse o valor do desconto.'],
      [original + 10, GENERICO],
    ], reais),
    e: `O preço pago vale ${100 - desc}% do antigo: ${reais(pago)} ÷ ${num((100 - desc) / 100)} = ${reais(original)}.`,
    aux: { original, pago, desc },
  };
}

function porcentagemDePorcentagem(r) {
  const total = 100 * inteiro(r, 4, 20);
  const p1 = escolher(r, [20, 30, 40, 60, 70]);
  const p2 = escolher(r, [15, 25, 35, 45, 55]);
  const base = total * p1 / 100;
  const res = base * p2 / 100;
  return {
    q: `De ${num(total)} inscritos em um curso, ${p1}% são mulheres. Entre as mulheres, ${p2}% têm curso superior. Quantas mulheres com curso superior há?`,
    ...numerica(r, res, [
      [total * p2 / 100, 'Calculou o segundo percentual sobre o total, e não sobre as mulheres.'],
      [base, 'Parou no número de mulheres.'],
      [total * (p1 + p2) / 100, 'Somou os percentuais.'],
      [total * Math.abs(p1 - p2) / 100, 'Subtraiu os percentuais.'],
      [base - res, 'Contou as mulheres sem curso superior.'],
    ]),
    e: `${num(total)} × ${p1}% = ${num(base)} mulheres; ${num(base)} × ${p2}% = ${num(res)}.`,
    aux: { total, p1, p2 },
  };
}

// ---------- Regra de três e proporção ----------

function regraInversa(r) {
  for (;;) {
    const a = inteiro(r, 4, 12); const h = inteiro(r, 3, 12); const b = inteiro(r, 2, 16);
    const res = a * h / b;
    if (a === b || !Number.isInteger(res * 2)) continue;
    return {
      q: `Trabalhando no mesmo ritmo, ${a} policiais fazem a vistoria de um depósito em ${h} horas. Em quantas horas ${b} policiais fariam a mesma vistoria?`,
      ...numerica(r, res, [
        [h * b / a, 'Usou regra de três direta; mais gente leva menos tempo (grandezas inversas).'],
        [h + (a - b), 'Somou a diferença de policiais às horas.'],
        [a * h, 'Calculou o total de horas de trabalho e não dividiu pela equipe.'],
        [Math.round(a * h / (a + b) * 100) / 100, 'Somou as duas equipes.'],
        [res + 1, GENERICO],
      ]),
      e: `O trabalho é o mesmo: ${a} × ${h} = ${a * h} horas-policial; ${a * h} ÷ ${b} = ${num(res)} h.`,
      aux: { a, h, b },
    };
  }
}

function divisaoProporcional(r) {
  const partes = embaralhar(r, [2, 3, 4, 5, 7]).slice(0, 3).sort((x, y) => x - y);
  const soma = partes[0] + partes[1] + partes[2];
  const unidade = 10 * inteiro(r, 3, 20);
  const total = soma * unidade;
  const maior = partes[2] * unidade;
  return {
    q: `Uma gratificação de ${reais(total)} será dividida entre três militares em partes diretamente proporcionais a ${partes[0]}, ${partes[1]} e ${partes[2]}. Quanto recebe o de maior parte?`,
    ...numerica(r, maior, [
      [total / 3, 'Dividiu em três partes iguais.'],
      [total / partes[2], 'Dividiu o total pelo número da parte, e não pela soma.'],
      [partes[0] * unidade, 'Calculou a menor parte.'],
      [partes[1] * unidade, 'Calculou a parte do meio.'],
      [unidade, 'Parou no valor de uma parte.'],
    ], reais),
    e: `Uma parte vale ${reais(total)} ÷ ${soma} = ${reais(unidade)}; a maior tem ${partes[2]} partes = ${reais(maior)}.`,
    aux: { partes, total },
  };
}

// ---------- Conjuntos, contagem e probabilidade ----------

function conjuntos(r) {
  const c = inteiro(r, 5, 15);
  const soA = inteiro(r, 10, 30);
  const soB = inteiro(r, 8, 25);
  const fora = inteiro(r, 4, 20);
  const a = soA + c; const b = soB + c; const total = soA + soB + c + fora;
  return {
    q: `Em uma companhia com ${total} militares, ${a} praticam corrida, ${b} praticam natação e ${c} praticam as duas atividades. Quantos não praticam nenhuma delas?`,
    ...numerica(r, fora, [
      [total - a - b, 'Esqueceu de devolver os que foram contados duas vezes.'],
      [a + b - c, 'Esse é o total de quem pratica alguma atividade.'],
      [total - (a + b), 'Subtraiu as duas turmas sem descontar a interseção.'],
      [total - a - b - c, 'Subtraiu a interseção em vez de somar.'],
      [fora + c, 'Contou a interseção junto com quem não pratica.'],
      [total - a, 'Considerou só a corrida.'],
    ]),
    e: `Praticam alguma: ${a} + ${b} − ${c} = ${a + b - c}. Nenhuma: ${total} − ${a + b - c} = ${fora}.`,
    aux: { total, a, b, c },
  };
}

const fat = (n) => (n <= 1 ? 1 : n * fat(n - 1));
const comb = (n, k) => fat(n) / (fat(k) * fat(n - k));

function combinacao(r) {
  const n = inteiro(r, 6, 10); const k = inteiro(r, 2, 4);
  const res = comb(n, k);
  return {
    q: `De quantas maneiras diferentes é possível escolher uma equipe de ${k} policiais, sem distinção de função, entre ${n} disponíveis?`,
    ...numerica(r, res, [
      [fat(n) / fat(n - k), 'Contou a ordem de escolha (arranjo); na equipe a ordem não importa.'],
      [n * k, 'Multiplicou os números do enunciado.'],
      [n ** k, 'Permitiu repetir o mesmo policial.'],
      [comb(n, k - 1), `Calculou equipes de ${k - 1}.`],
      [comb(n - 1, k), 'Deixou um policial de fora da contagem.'],
      [fat(k), 'Contou só as ordens dentro de uma equipe.'],
    ]),
    e: `Combinação de ${n} tomados ${k} a ${k}: ${n}! ÷ (${k}! × ${n - k}!) = ${num(res)}.`,
    aux: { n, k },
  };
}

function senha(r) {
  const casas = inteiro(r, 3, 4);
  const digitos = inteiro(r, 5, 9);
  const semRepetir = fat(digitos) / fat(digitos - casas);
  return {
    q: `Uma senha de rádio tem ${casas} algarismos distintos, escolhidos entre ${digitos} algarismos disponíveis. Quantas senhas diferentes podem ser formadas?`,
    ...numerica(r, semRepetir, [
      [digitos ** casas, 'Permitiu algarismos repetidos; o enunciado pede distintos.'],
      [comb(digitos, casas), 'Ignorou a ordem; em senha a ordem importa.'],
      [digitos * casas, 'Multiplicou os números do enunciado.'],
      [fat(casas), 'Contou só as ordens de um mesmo grupo.'],
      [(digitos - 1) ** casas, GENERICO],
    ]),
    e: `Princípio multiplicativo, sem repetir: ${Array.from({ length: casas }, (_, i) => digitos - i).join(' × ')} = ${num(semRepetir)}.`,
    aux: { casas, digitos },
  };
}

function probabilidade(r) {
  const a = inteiro(r, 3, 7); const b = inteiro(r, 2, 6); const n = a + b;
  const certa = fracao(a * (a - 1), n * (n - 1));
  return {
    q: `Uma caixa tem ${a} coletes novos e ${b} usados, todos iguais por fora. Retirando dois ao acaso, um de cada vez e sem devolver, qual é a probabilidade de os dois serem novos?`,
    ...alternativas(r, certa, [
      [fracao(a * a, n * n), 'Calculou com reposição.'],
      [fracao(a, n), 'É a chance de só o primeiro ser novo.'],
      [fracao(a - 1, n - 1), 'É a chance do segundo, já sabendo que o primeiro foi novo.'],
      [fracao(2 * a, 2 * n - 1), 'Somou numeradores e denominadores.'],
      [fracao(b * (b - 1), n * (n - 1)), 'É a chance de os dois serem usados.'],
      [fracao(a * b * 2, n * (n - 1)), 'É a chance de sair um novo e um usado.'],
    ], (k) => fracao(k, n * (n - 1))),
    e: `(${a}/${n}) × (${a - 1}/${n - 1}) = ${certa}.`,
    aux: { a, b },
  };
}

// ---------- Estatística ----------

function estatistica(r) {
  const lista = Array.from({ length: 7 }, () => inteiro(r, 18, 35));
  const repetida = lista[0]; lista[1] = repetida; lista[2] = repetida;
  const vals = embaralhar(r, lista);
  const ord = [...vals].sort((x, y) => x - y);
  const mediana = ord[3];
  const media = Math.round(vals.reduce((s, x) => s + x, 0) / 7 * 100) / 100;
  const contagem = (x) => vals.filter((y) => y === x).length;
  const maxima = Math.max(...vals.map(contagem));
  const modas = [...new Set(vals)].filter((x) => contagem(x) === maxima);
  const pede = modas.length === 1 ? escolher(r, ['mediana', 'moda', 'média']) : escolher(r, ['mediana', 'média']);
  const valor = pede === 'mediana' ? mediana : pede === 'moda' ? modas[0] : media;
  return {
    q: `As idades de sete recrutas são: ${vals.join(', ')}. Qual é a ${pede} dessas idades?`,
    ...numerica(r, valor, [
      [vals[3], 'Pegou o número do meio sem colocar a lista em ordem.'],
      [mediana, 'Esse é o valor central da lista ordenada (a mediana).'],
      [media, 'Essa é a média.'],
      [modas[0], 'Esse é o valor que mais se repete (a moda).'],
      [ord[6] - ord[0], 'Essa é a amplitude.'],
      [(ord[0] + ord[6]) / 2, 'Fez a média só entre o menor e o maior.'],
    ]),
    e: `Em ordem: ${ord.join(', ')}. Mediana ${mediana}; média ${num(media)}${modas.length === 1 ? `; moda ${modas[0]}` : ''}.`,
    aux: { vals, pede },
  };
}

// ---------- Contas do dia a dia ----------

function velocidade(r) {
  let v; let min; let km;
  do {
    v = escolher(r, [40, 60, 80, 90, 120]);
    min = escolher(r, [10, 15, 20, 30, 45]);
    km = v * min / 60;
  } while (!Number.isInteger(km * 2));
  return {
    q: `Uma viatura percorre ${num(km)} km a uma velocidade constante de ${v} km/h. Quantos minutos dura o percurso?`,
    ...numerica(r, min, [
      [km / v, 'Esse é o tempo em horas; o enunciado pede minutos.'],
      [km * 60 / 100, GENERICO],
      [v / km, 'Inverteu a divisão.'],
      [Math.round(km / v * 100), 'Converteu hora em 100 minutos; uma hora tem 60.'],
      [km, 'Repetiu a distância como se fosse o tempo.'],
      [min + 5, GENERICO],
    ]),
    e: `Tempo = distância ÷ velocidade = ${num(km)} ÷ ${v} h = ${min} min.`,
    aux: { v, km },
  };
}

const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

function calendario(r) {
  const hoje = inteiro(r, 0, 6);
  const n = inteiro(r, 20, 400);
  const certa = DIAS[(hoje + n) % 7];
  const porque = `${n} dividido por 7 deixa resto ${n % 7}; conte ${n % 7} dia(s) a partir de ${DIAS[hoje]}.`;
  return {
    q: `Se hoje é ${DIAS[hoje]}, que dia da semana será daqui a ${n} dias?`,
    ...alternativas(r, certa, DIAS.filter((d) => d !== certa).map((d) => [d, porque])),
    e: `Semanas completas não mudam o dia: o resto de ${n} ÷ 7 é ${n % 7}.`,
    aux: { hoje, n },
  };
}

function idades(r) {
  for (;;) {
    const f = inteiro(r, 6, 18); const p = inteiro(r, 30, 55);
    const x = p - 2 * f;
    if (x < 2) continue;
    return {
      q: `Um cabo tem ${p} anos e seu filho, ${f}. Daqui a quantos anos a idade do pai será o dobro da idade do filho?`,
      ...numerica(r, x, [
        [p - f, 'Essa é a diferença de idades.'],
        [p / 2 - f, 'Dividiu só a idade do pai, sem envelhecer os dois.'],
        [2 * f, 'Essa é o dobro da idade atual do filho.'],
        [f, 'Repetiu a idade do filho.'],
        [Math.abs(p - 3 * f), 'Montou a equação com o triplo.'],
        [x + 2, GENERICO],
      ]),
      e: `${p} + x = 2 × (${f} + x), logo x = ${p} − ${2 * f} = ${x}.`,
      aux: { p, f },
    };
  }
}

function veiculos(r) {
  const carros = inteiro(r, 5, 25); const motos = inteiro(r, 5, 25);
  const v = carros + motos; const rodas = 4 * carros + 2 * motos;
  return {
    q: `No pátio de um batalhão há ${v} veículos, entre carros e motos, somando ${rodas} rodas (sem contar estepes). Quantas são as motos?`,
    ...numerica(r, motos, [
      [carros, 'Essa é a quantidade de carros.'],
      [rodas / 4, 'Dividiu todas as rodas por 4.'],
      [rodas / 2 - v - 1, GENERICO],
      [rodas - 2 * v, 'Parou antes de dividir por 2.'],
      [v / 2, 'Supôs metade de cada tipo.'],
      [motos + 2, GENERICO],
    ]),
    e: `Se todos fossem carros seriam ${4 * v} rodas; faltam ${4 * v - rodas}, e cada moto tem 2 a menos: ${motos} motos.`,
    aux: { v, rodas },
  };
}

function perimetro(r) {
  const c = 10 * inteiro(r, 6, 12); const l = 10 * inteiro(r, 3, 5); const voltas = inteiro(r, 3, 8);
  const res = 2 * (c + l) * voltas;
  return {
    q: `Um recruta dá ${voltas} voltas completas em torno de um campo retangular de ${c} m por ${l} m. Quantos metros ele corre?`,
    ...numerica(r, res, [
      [(c + l) * voltas, 'Somou só dois lados; o contorno tem quatro.'],
      [c * l, 'Calculou a área.'],
      [2 * (c + l), 'Esqueceu de multiplicar pelo número de voltas.'],
      [(2 * c + l) * voltas, 'Contou três lados.'],
      [4 * c * voltas, 'Tratou o campo como quadrado.'],
    ]),
    e: `Contorno: 2 × (${c} + ${l}) = ${2 * (c + l)} m; × ${voltas} voltas = ${num(res)} m.`,
    aux: { c, l, voltas },
  };
}

function fracaoDeQuantidade(r) {
  const [d1, d2, n2] = escolher(r, [[3, 4, 1], [4, 5, 2], [5, 3, 1], [3, 5, 2], [4, 3, 2]]);
  const total = d1 * d2 * inteiro(r, 5, 20);
  const primeiro = total / d1;
  const resto = total - primeiro;
  const segundo = resto * n2 / d2;
  const sobra = resto - segundo;
  return {
    q: `De um efetivo de ${total} alunos, 1/${d1} foi para o estágio. Dos que restaram, ${n2}/${d2} foram para a instrução de tiro. Quantos alunos não foram para nenhuma das duas atividades?`,
    ...numerica(r, sobra, [
      [total - primeiro - total * n2 / d2, 'Calculou a segunda fração sobre o total, e não sobre o que restou.'],
      [segundo, 'Esses são os que foram para a instrução de tiro.'],
      [resto, 'Parou depois do estágio.'],
      [primeiro, 'Esses são os do estágio.'],
      [total - segundo, 'Esqueceu de tirar os do estágio.'],
      [sobra + d2, GENERICO],
    ]),
    e: `Estágio: ${primeiro}; restam ${resto}. Tiro: ${n2}/${d2} de ${resto} = ${segundo}. Sobram ${sobra}.`,
    aux: { total, d1, n2, d2 },
  };
}

// ---------- Catálogo ----------

const de = (original, alvo, comando, regra) => (r) => proposicional(r, { original, alvo, comando, regra });

export const GERADORES = {
  'neg-e': { t: 'rlm.negacao', d: 2, gerar: de((P, nP, Q) => E(P, Q), (p, q) => !(p && q), NEGACAO, 'Lei de De Morgan: a negação de "e" é "ou", negando as duas partes. "Se p, então não q" diz o mesmo.') },
  'neg-ou': { t: 'rlm.negacao', d: 2, gerar: de((P, nP, Q) => OU(P, Q), (p, q) => !(p || q), NEGACAO, 'Lei de De Morgan: a negação de "ou" é "e", negando as duas partes.') },
  'neg-se': { t: 'rlm.negacao', d: 2, gerar: de((P, nP, Q) => SE(P, Q), (p, q) => p && !q, NEGACAO, 'Negar o "se... então" é manter a primeira parte e negar a segunda.') },
  'equ-se': { t: 'rlm.equivalencias', d: 3, gerar: de((P, nP, Q) => SE(P, Q), (p, q) => !p || q, EQUIVALE, 'O condicional equivale à contrapositiva (se não q, então não p) e a "não p ou q".') },
  'equ-ou': { t: 'rlm.equivalencias', d: 3, gerar: de((P, nP, Q) => OU(P, Q), (p, q) => p || q, EQUIVALE, '"p ou q" equivale a "se não p, então q".') },
  quantificador: { t: 'rlm.quantificadores', d: 2, gerar: quantificador },
  'valor-logico': { t: 'rlm.tabela', d: 2, gerar: valorLogico },
  sequencia: { t: 'rlm.sequencias', d: 2, gerar: sequencia },
  'pct-sucessiva': { t: 'rlm.porcentagem', d: 2, gerar: porcentagemSucessiva },
  'pct-reversa': { t: 'rlm.porcentagem', d: 3, gerar: porcentagemReversa },
  'pct-de-pct': { t: 'rlm.porcentagem', d: 1, gerar: porcentagemDePorcentagem },
  'regra-inversa': { t: 'rlm.regra3', d: 2, gerar: regraInversa },
  proporcional: { t: 'rlm.razao', d: 2, gerar: divisaoProporcional },
  conjuntos: { t: 'rlm.diagramas', d: 2, gerar: conjuntos },
  combinacao: { t: 'rlm.contagem', d: 3, gerar: combinacao },
  senha: { t: 'rlm.contagem', d: 2, gerar: senha },
  probabilidade: { t: 'rlm.probabilidade', d: 3, gerar: probabilidade },
  estatistica: { t: 'mat.estatistica', d: 2, gerar: estatistica },
  velocidade: { t: 'mat.grandezas', d: 1, gerar: velocidade },
  calendario: { t: 'rlm.calendario', d: 1, gerar: calendario },
  idades: { t: 'mat.equacoes', d: 2, gerar: idades },
  veiculos: { t: 'mat.equacoes', d: 2, gerar: veiculos },
  perimetro: { t: 'mat.geometria', d: 1, gerar: perimetro },
  'fracao-quantidade': { t: 'mat.fracoes', d: 2, gerar: fracaoDeQuantidade },
};

// Questão pronta a partir do tipo e da semente; o mesmo id sempre refaz a mesma questão.
export function gerarQuestao(tipo, sem) {
  const g = GERADORES[tipo];
  if (!g) return null;
  return { id: `ger:${tipo}:${sem}`, t: g.t, d: g.d, ...g.gerar(criarRng(`${tipo}:${sem}`)) };
}
