// Os geradores são conferidos por um cálculo independente do que monta o gabarito.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GERADORES, gerarQuestao } from '../js/geradores/rlm.js';

const SEMENTES = 600;
const tipos = Object.keys(GERADORES);
const numero = (texto) => Number(texto.replace(/R\$\s*/, '').replace(/\./g, '').replace(',', '.'));
const perto = (a, b) => Math.abs(a - b) < 0.006;
const fat = (n) => (n <= 1 ? 1 : n * fat(n - 1));

test('toda questão gerada tem 5 alternativas distintas, comentários e explicação', () => {
  for (const tipo of tipos) {
    for (let s = 1; s <= SEMENTES; s++) {
      const q = gerarQuestao(tipo, s);
      const onde = `${tipo}:${s}`;
      assert.equal(q.o.length, 5, `${onde}: ${q.o.length} alternativas`);
      assert.equal(new Set(q.o).size, 5, `${onde}: alternativas repetidas ${q.o.join(' | ')}`);
      assert.equal(q.w.length, 4, `${onde}: comentários`);
      assert.ok(q.q && q.e, `${onde}: enunciado ou explicação vazios`);
      for (const texto of [q.q, q.e, ...q.o, ...q.w]) {
        assert.ok(typeof texto === 'string' && texto.length, `${onde}: texto vazio`);
        assert.doesNotMatch(texto, /NaN|undefined|Infinity|\[object/, `${onde}: ${texto}`);
      }
      assert.ok([1, 2, 3].includes(q.d), `${onde}: dificuldade`);
      assert.equal(q.c, undefined, `${onde}: campo de texto de apoio usado por engano`);
      assert.equal(q.f, undefined, `${onde}: campo de fonte usado por engano`);
    }
  }
});

test('a mesma semente refaz a mesma questão', () => {
  for (const tipo of tipos) assert.deepEqual(gerarQuestao(tipo, 77), gerarQuestao(tipo, 77));
  assert.equal(gerarQuestao('nao-existe', 1), null);
});

test('lógica: só a certa tem a tabela-verdade pedida, e as erradas diferem entre si', () => {
  for (const tipo of tipos.filter((t) => t.startsWith('neg-') || t.startsWith('equ-'))) {
    for (let s = 1; s <= SEMENTES; s++) {
      const { aux } = gerarQuestao(tipo, s);
      assert.equal(aux.tabelas[0], aux.alvo, `${tipo}:${s}: a certa não tem a tabela pedida`);
      assert.ok(aux.tabelas.slice(1).every((t) => t !== aux.alvo), `${tipo}:${s}: errada equivalente à certa`);
      assert.equal(new Set(aux.tabelas.slice(1)).size, 4, `${tipo}:${s}: erradas equivalentes entre si`);
    }
  }
});

test('lógica: tabelas-verdade esperadas, escritas à mão (linhas VV, VF, FV, FF)', () => {
  const esperado = { 'neg-e': '0111', 'neg-ou': '0001', 'neg-se': '0100', 'equ-se': '1011', 'equ-ou': '1110' };
  for (const [tipo, tabela] of Object.entries(esperado)) assert.equal(gerarQuestao(tipo, 3).aux.alvo, tabela, tipo);
});

test('valor lógico: a certa bate com os valores sorteados', () => {
  const contas = {
    'p ∧ ¬q': (p, q) => p && !q, '¬p ∨ r': (p, q, r) => !p || r, 'p → q': (p, q) => !p || q, 'q → p': (p, q) => !q || p,
    '¬(p ∧ r)': (p, q, r) => !(p && r), '(p ∨ q) → r': (p, q, r) => !(p || q) || r, 'p ↔ q': (p, q) => p === q,
    '¬p ∧ ¬q': (p, q) => !p && !q, '(p → q) ∧ r': (p, q, r) => (!p || q) && r, '¬r → p': (p, q, r) => r || p,
    'q ∧ r': (p, q, r) => q && r, '¬q ∨ ¬r': (p, q, r) => !q || !r, '(p ∧ q) ∨ ¬r': (p, q, r) => (p && q) || !r,
    'r → (p ∧ q)': (p, q, r) => !r || (p && q), '¬p ↔ r': (p, q, r) => !p === r,
  };
  for (let s = 1; s <= SEMENTES; s++) {
    const { o, aux } = gerarQuestao('valor-logico', s);
    const valores = o.map((f) => contas[f](...aux.valores));
    assert.equal(valores[0], aux.pedeVerdadeira, `semente ${s}`);
    assert.ok(valores.slice(1).every((v) => v !== aux.pedeVerdadeira), `semente ${s}: duas respostas`);
  }
});

test('quantificadores: a negação é a esperada', () => {
  for (let s = 1; s <= SEMENTES; s++) {
    const q = gerarQuestao('quantificador', s);
    const [, q1, A, B] = q.q.match(/"(Todo|Nenhum|Algum) (.+?) é (.+?)\."/);
    const esperada = q1 === 'Todo' ? `Algum ${A} não é ${B}.` : q1 === 'Nenhum' ? `Algum ${A} é ${B}.` : `Nenhum ${A} é ${B}.`;
    assert.equal(q.o[0], esperada, `semente ${s}`);
    assert.ok(!q.o.slice(1).includes(esperada));
  }
});

test('contas: o gabarito confere com um recálculo independente', () => {
  const confere = {
    'pct-sucessiva': ({ aux }) => aux.preco * (1 - aux.desconto / 100) * (1 + aux.acrescimo / 100),
    'pct-reversa': ({ aux }) => aux.pago / (1 - aux.desc / 100),
    'pct-de-pct': ({ aux }) => (aux.total * aux.p1 * aux.p2) / 10000,
    'regra-inversa': ({ aux }) => (aux.a * aux.h) / aux.b,
    proporcional: ({ aux }) => (aux.total * Math.max(...aux.partes)) / aux.partes.reduce((x, y) => x + y, 0),
    conjuntos: ({ aux }) => aux.total - aux.a - aux.b + aux.c,
    combinacao: ({ aux }) => { let v = 1; for (let i = 0; i < aux.k; i++) v = (v * (aux.n - i)) / (i + 1); return v; },
    senha: ({ aux }) => fat(aux.digitos) / fat(aux.digitos - aux.casas),
    velocidade: ({ aux }) => (aux.km / aux.v) * 60,
    idades: ({ aux }) => aux.p - 2 * aux.f,
    veiculos: ({ aux }) => (4 * aux.v - aux.rodas) / 2,
    perimetro: ({ aux }) => (aux.c + aux.l + aux.c + aux.l) * aux.voltas,
    'fracao-quantidade': ({ aux }) => (aux.total - aux.total / aux.d1) * (1 - aux.n2 / aux.d2),
  };
  for (const [tipo, conta] of Object.entries(confere)) {
    for (let s = 1; s <= SEMENTES; s++) {
      const q = gerarQuestao(tipo, s);
      assert.ok(perto(numero(q.o[0]), conta(q)), `${tipo}:${s}: ${q.q} → ${q.o[0]}, esperado ${conta(q)}`);
    }
  }
});

test('sequência: o termo pedido segue a regra declarada', () => {
  for (let s = 1; s <= SEMENTES; s++) {
    const q = gerarQuestao('sequencia', s);
    const t = q.aux.termos;
    const ok = q.e.startsWith('Progressão aritmética') ? t.every((x, i) => i === 0 || x - t[i - 1] === t[1] - t[0])
      : q.e.startsWith('Progressão geométrica') ? t.every((x, i) => i === 0 || x / t[i - 1] === t[1] / t[0])
        : q.e.startsWith('As diferenças') ? t.slice(2).every((x, i) => (x - t[i + 1]) - (t[i + 1] - t[i]) === (t[2] - t[1]) - (t[1] - t[0]))
          : q.e.startsWith('Duas sequências') ? t.slice(2).every((x, i) => x - t[i] === (i % 2 ? t[3] - t[1] : t[2] - t[0]))
            : t.slice(2).every((x, i) => x === t[i + 1] + t[i]);
    assert.ok(ok, `semente ${s}: ${t.join(', ')} (${q.e})`);
    assert.equal(numero(q.o[0]), t[6], `semente ${s}`);
  }
});

test('probabilidade, estatística e calendário', () => {
  const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  for (let s = 1; s <= SEMENTES; s++) {
    const p = gerarQuestao('probabilidade', s);
    const [n, d = 1] = p.o[0].split('/').map(Number);
    const { a, b } = p.aux;
    assert.ok(perto(n / d, (a / (a + b)) * ((a - 1) / (a + b - 1))), `probabilidade ${s}`);

    const e = gerarQuestao('estatistica', s);
    const ord = [...e.aux.vals].sort((x, y) => x - y);
    const media = ord.reduce((x, y) => x + y, 0) / ord.length;
    const moda = ord.reduce((m, x) => (ord.filter((y) => y === x).length > ord.filter((y) => y === m).length ? x : m), ord[0]);
    const esperado = { mediana: ord[3], 'média': media, moda }[e.aux.pede];
    assert.ok(perto(numero(e.o[0]), esperado), `estatística ${s}: ${e.q} → ${e.o[0]}`);

    const c = gerarQuestao('calendario', s);
    let dia = c.aux.hoje;
    for (let i = 0; i < c.aux.n; i++) dia = (dia + 1) % 7;
    assert.equal(c.o[0], DIAS[dia], `calendário ${s}`);
  }
});
