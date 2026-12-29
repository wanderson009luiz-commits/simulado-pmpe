import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAVE, carregar, salvar, normalizar, exportar, importar, estadoInicial, registrarResposta, diaDe } from '../js/estado.js';

const armazem = (inicial = {}) => {
  const m = new Map(Object.entries(inicial));
  return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test('estado novo quando não há nada salvo', () => {
  assert.deepEqual(carregar(armazem()), estadoInicial());
});

test('salva e carrega o mesmo progresso', () => {
  const a = armazem();
  const e = estadoInicial();
  registrarResposta(e, { id: 'por-x-001', acerto: true, certeza: 3, segundos: 42 }, new Date(2026, 11, 29, 20).getTime());
  assert.equal(salvar(e, a), true);
  assert.deepEqual(carregar(a), e);
  assert.equal(e.dias['2026-12-29'].q, 1);
});

test('texto ilegível não é jogado fora', () => {
  const a = armazem({ [CHAVE]: '{quebrado' });
  assert.deepEqual(carregar(a), estadoInicial());
  assert.equal(a.m.get('alvorada.v1.ilegivel'), '{quebrado');
});

test('campo estragado não apaga o resto', () => {
  const e = normalizar({ v: 1, itens: { a: { s: 2 } }, respostas: 'x', simulados: [null, { nota: 1 }], perfil: { minutosDia: 60 } });
  assert.deepEqual(e.itens, { a: { s: 2 } });
  assert.deepEqual(e.respostas, []);
  assert.deepEqual(e.simulados, [{ nota: 1 }]);
  assert.equal(e.perfil.minutosDia, 60);
  assert.equal(e.perfil.tafSexo, '');
});

test('cópia de segurança: exporta, importa e recusa arquivo de outro app', () => {
  const e = estadoInicial();
  e.marcadas['q1'] = true;
  assert.deepEqual(importar(exportar(e)), e);
  assert.equal(importar('não é json'), null);
  assert.equal(importar(JSON.stringify({ app: 'torque', estado: { v: 1 } })), null);
});

test('sem espaço no aparelho, salvar avisa em vez de quebrar', () => {
  const cheio = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } };
  assert.equal(salvar(estadoInicial(), cheio), false);
});

test('o dia de estudo é o dia local', () => {
  assert.equal(diaDe(new Date(2027, 0, 5, 23, 59).getTime()), '2027-01-05');
});

test('o histórico não cresce sem limite', () => {
  const e = estadoInicial();
  e.respostas = Array.from({ length: 20005 }, (_, i) => [i, `q${i}`, 1, 2, 1]);
  salvar(e, armazem());
  assert.equal(e.respostas.length, 20000);
  assert.equal(e.respostas[0][1], 'q5');
});
