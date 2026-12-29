import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICOS, topico } from '../data/topicos.js';
import { CONCURSO } from '../data/concurso.js';
import { GERADORES } from '../js/geradores/rlm.js';
import { montarBanco } from '../js/banco.js';
import { estadoInicial, diaNum, diaNumDe } from '../js/estado.js';
import { R, intervalo, revisar, notaDaResposta, proximaRevisao } from '../js/memoria.js';
import { responder, atualizarMemoria } from '../js/sessao.js';
import { caderno, binomialAte, notaPrevista, risco, diasAteProva } from '../js/analise.js';
import { montarSimulado, corrigir, repartir, missaoDoDia, vencidos, progressoBloco } from '../js/plano.js';

const reais = TOPICOS.filter((t) => !t.fora);
const bancoCheio = () =>
  montarBanco({
    questoes: reais.flatMap((t) =>
      Array.from({ length: 12 }, (_, i) => ({ id: `${t.disc}-${t.id}-${i}`, t: t.id, d: (i % 3) + 1, q: 'x', o: ['a', 'b', 'c', 'd', 'e'], w: ['1', '2', '3', '4'], e: 'e' }))),
    cartoes: reais.map((t) => ({ id: `c-${t.id}`, t: t.id, p: 'p', r: 'r' })),
  });
const DIA = 864e5;
const hoje = new Date(2026, 11, 29, 9).getTime(); // terça

test('todo gerador aponta para um assunto que existe', () => {
  for (const [tipo, g] of Object.entries(GERADORES)) assert.ok(topico(g.t), `${tipo} -> ${g.t}`);
});

test('memória: a chance de lembrar começa em 1, cai, e o intervalo cresce com os acertos', () => {
  let st = revisar(null, 3);
  assert.ok(R(0, st) > 0.999);
  assert.ok(R(30, st) < R(1, st));
  let anterior = intervalo(st);
  for (let i = 0; i < 4; i++) {
    st = revisar(st, 3, intervalo(st));
    assert.ok(intervalo(st) > anterior, `intervalo não cresceu na volta ${i}`);
    anterior = intervalo(st);
  }
  assert.ok(Math.abs(R(intervalo(st), st) - 0.9) < 0.01);
  assert.ok(revisar(st, 1, 10).s < st.s);
});

test('acerto no chute conta como erro na memória', () => {
  assert.equal(notaDaResposta(true, 1), 1);
  assert.equal(notaDaResposta(true, 0), 2);
  assert.equal(notaDaResposta(true, 3), 3);
  assert.equal(notaDaResposta(false, 3), 1);
});

test('primeiro contato volta em até 2 dias; item fraco é puxado para antes da prova', () => {
  const forte = revisar(null, 3);
  assert.ok(proximaRevisao(forte, 100, { primeira: true }) <= 102);
  const teste = { s: 40, sf: 30, d: 8 };
  const prova = 154;
  const vence = proximaRevisao(teste, 100, { diaProva: prova });
  assert.ok(vence < prova, `vence ${vence} depois da prova`);
});

test('resposta grava no histórico e agenda a volta', () => {
  const e = estadoInicial();
  assert.equal(responder(e, { id: 'por-x', alternativa: 0, certeza: 3, segundos: 30 }, hoje), true);
  assert.equal(responder(e, { id: 'por-y', alternativa: 2, certeza: 3 }, hoje), false);
  assert.equal(e.respostas.length, 2);
  assert.equal(e.respostas[1][6], 2);
  assert.ok(e.itens['por-x'].vence > diaNum(hoje));
  assert.equal(e.itens['por-y'].vence, diaNum(hoje) + 1);
});

test('gerador guarda a memória pela habilidade, não pelo número sorteado', () => {
  const e = estadoInicial();
  responder(e, { id: 'ger:neg-e:abc', alternativa: 1 }, hoje);
  responder(e, { id: 'ger:neg-e:xyz', alternativa: 0, certeza: 3 }, hoje + 60000);
  assert.deepEqual(Object.keys(e.itens), ['ger:neg-e']);
  assert.equal(e.itens['ger:neg-e'].n, 2);
});

test('caderno: entra no erro ou chute, sai com 2 acertos certos em dias diferentes', () => {
  const e = estadoInicial();
  responder(e, { id: 'dco-1', alternativa: 3, certeza: 3 }, hoje);
  responder(e, { id: 'dco-2', alternativa: 0, certeza: 1 }, hoje);
  assert.deepEqual(caderno(e).map((x) => x.id), ['dco-1', 'dco-2']);
  responder(e, { id: 'dco-1', alternativa: 0, certeza: 3 }, hoje + DIA);
  responder(e, { id: 'dco-1', alternativa: 0, certeza: 3 }, hoje + DIA + 1000);
  assert.equal(caderno(e).length, 2, 'dois acertos no mesmo dia não bastam');
  responder(e, { id: 'dco-1', alternativa: 0, certeza: 3 }, hoje + 3 * DIA);
  assert.deepEqual(caderno(e).map((x) => x.id), ['dco-2']);
});

test('binomial confere com a conta direta', () => {
  assert.ok(Math.abs(binomialAte(0, 10, 0.2) - 0.8 ** 10) < 1e-12);
  assert.ok(Math.abs(binomialAte(10, 10, 0.2) - 1) < 1e-12);
});

test('nota prevista sem nenhum dado é o chute, com risco de zerar de 11%', () => {
  const n = notaPrevista(estadoInicial(), bancoCheio(), hoje);
  assert.ok(Math.abs(n.media - 12) < 1e-9);
  assert.ok(Math.abs(risco(n.disciplinas).zero.por - 0.8 ** 10) < 1e-9);
});

test('simulado completo: 60 questões diferentes, 10 por disciplina, na ordem do edital', () => {
  const banco = bancoCheio();
  for (let vez = 0; vez < 20; vez++) {
    const s = montarSimulado(banco, estadoInicial(), 'completo');
    assert.equal(new Set(s.ids).size, 60);
    const ordem = s.ids.map((id) => banco.obter(id).t.split('.')[0]);
    assert.deepEqual(ordem, CONCURSO.disciplinas.flatMap((d) => Array(10).fill(d.id)));
  }
  assert.equal(montarSimulado(banco, estadoInicial(), 'mini').ids.length, 30);
  assert.equal(montarSimulado(banco, estadoInicial(), 'bloco:II').ids.length, 20);
});

test('repartição não perde nem sobra vaga', () => {
  const r = repartir(10, [{ peso: 3 }, { peso: 2 }, { peso: 1 }, { peso: 1 }, { peso: 1 }, { peso: 1 }, { peso: 1 }]);
  assert.equal(r.reduce((s, x) => s + x.n, 0), 10);
});

test('correção aplica as três regras de eliminação', () => {
  const banco = bancoCheio();
  const s = montarSimulado(banco, estadoInicial(), 'completo');
  const tudoCerto = Object.fromEntries(s.ids.map((_, i) => [i, 0]));
  assert.deepEqual(corrigir(s.ids, tudoCerto, banco).eliminacao, []);
  const zerouPortugues = { ...tudoCerto };
  for (let i = 0; i < 10; i++) zerouPortugues[i] = 1;
  assert.deepEqual(corrigir(s.ids, zerouPortugues, banco).eliminacao, ['Zerou Língua Portuguesa.']);
  const soUm = Object.fromEntries([0, 10, 20, 30, 40, 50].map((i) => [i, 0]));
  const r = corrigir(s.ids, soUm, banco);
  assert.equal(r.certas, 6);
  assert.equal(r.eliminacao.length, 4); // três blocos e o total
});

test('missão: diagnóstico primeiro; depois revisões, assunto novo, treino e cartões', () => {
  const banco = bancoCheio();
  const e = estadoInicial();
  assert.equal(diasAteProva(e, hoje), diaNumDe('2027-02-21') - diaNum(hoje));
  assert.deepEqual(missaoDoDia(e, banco, hoje).blocos.map((b) => b.tipo), ['diagnostico']);

  e.simulados.push({ tipo: 'diagnostico', status: 'entregue', entregue: hoje });
  const s = montarSimulado(banco, e, 'diagnostico');
  s.ids.forEach((id, i) => responder(e, { id, alternativa: i % 3 === 0 ? 1 : 0, certeza: 2 }, hoje - DIA * 3));
  // Um erro de agora há pouco: ainda não venceu como revisão, então entra pelo caderno.
  const recente = [...banco.porId.keys()].find((id) => !s.ids.includes(id));
  responder(e, { id: recente, alternativa: 1 }, hoje - 1000);
  e.missao = null;
  const m = missaoDoDia(e, banco, hoje);
  const tipos = m.blocos.map((b) => b.tipo);
  for (const t of ['revisao', 'novo', 'treino', 'erros', 'cartoes']) assert.ok(tipos.includes(t), `falta ${t}: ${tipos}`);
  assert.equal(vencidos(e, banco, hoje).length > 0, true);
  const revisao = m.blocos.find((b) => b.tipo === 'revisao');
  assert.equal(progressoBloco(revisao, e, m.dia).feito, 0);
  responder(e, { id: revisao.ids[0], alternativa: 0, certeza: 3, modo: 'r' }, hoje);
  assert.equal(progressoBloco(revisao, e, m.dia).feito, 1);
  assert.equal(missaoDoDia(e, banco, hoje + 1000), m, 'a missão do dia não muda enquanto se responde');
});

test('domingo é dia de simulado; véspera é leve', () => {
  const banco = bancoCheio();
  const e = estadoInicial();
  e.simulados.push({ tipo: 'diagnostico', status: 'entregue', entregue: hoje });
  const domingo = new Date(2027, 0, 10, 9).getTime();
  assert.ok(missaoDoDia(e, banco, domingo).blocos.some((b) => b.tipo === 'simulado'));
  const vespera = new Date(2027, 1, 20, 9).getTime();
  assert.equal(missaoDoDia(e, banco, vespera).fase, 'vespera');
});

test('memória atualizada usa o tempo desde a última vez', () => {
  const e = estadoInicial();
  atualizarMemoria(e, 'a', 3, hoje);
  const s1 = e.itens.a.s;
  atualizarMemoria(e, 'a', 3, hoje + 5 * DIA);
  assert.ok(e.itens.a.s > s1);
});
