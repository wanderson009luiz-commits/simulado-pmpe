// Decide o que estudar: fila de revisões, assunto novo, missão do dia e montagem de simulados.
import { CONCURSO } from '../data/concurso.js?v=dev';
import { TOPICOS, topico, topicosDe } from '../data/topicos.js?v=dev';
import { GERADORES } from './geradores/rlm.js?v=dev';
import { diaNum } from './estado.js?v=dev';
import { ehCartao, discDe, chaveMemoria } from './banco.js?v=dev';
import { ganhoNaProva } from './memoria.js?v=dev';
import {
  pesos, dominioTopicos, caderno, primeiras, diasAteProva, dataProva, minimoDe,
} from './analise.js?v=dev';

export const assuntoDaChave = (chave, banco) =>
  (chave.startsWith('ger:') ? GERADORES[chave.slice(4)]?.t : banco.obter(chave)?.t);

// Uma chave de gerador vira uma questão nova, com outros números.
export const idDaChave = (chave, banco) =>
  (chave.startsWith('ger:') ? banco.gerar(chave.slice(4))?.id : banco.obter(chave) && chave);

// Itens vencidos, do que mais rende no dia da prova para o que menos rende.
export function vencidos(estado, banco, agora = Date.now(), { cartoes = false } = {}) {
  const hoje = diaNum(agora);
  const dias = Math.max(1, diasAteProva(estado, agora));
  const peso = pesos();
  const lista = [];
  for (const [chave, it] of Object.entries(estado.itens)) {
    if (it.vence > hoje || ehCartao(chave) !== cartoes) continue;
    const t = assuntoDaChave(chave, banco);
    if (!t) continue;
    const ganho = ganhoNaProva(it, Math.max(0, (agora - it.ult) / 864e5), dias) * (peso.get(t) || 0.1);
    lista.push({ chave, ganho });
  }
  return lista.sort((a, b) => b.ganho - a.ganho).map((x) => x.chave);
}

// Assuntos por prioridade: peso no edital x chance de errar, puxando as disciplinas pouco vistas.
export function prioridades(estado, banco, agora = Date.now()) {
  const dom = dominioTopicos(estado, banco, agora);
  const peso = pesos();
  const visto = {};
  for (const d of CONCURSO.disciplinas) {
    visto[d.id] = topicosDe(d.id).reduce((s, t) => s + (dom.get(t.id).n ? peso.get(t.id) : 0), 0) / d.questoes;
  }
  return banco.comQuestoes()
    .map((t) => ({ t, novo: dom.get(t).n === 0, ganho: peso.get(t) * (1 - dom.get(t).p) * (2 - visto[discDe(t)]) }))
    .sort((a, b) => b.novo - a.novo || b.ganho - a.ganho);
}

// Pega n questões dos assuntos, em rodízio; inéditas primeiro, depois as vistas há mais tempo.
export function escolherQuestoes(banco, estado, assuntos, n, { excluir = new Set(), rng = Math.random, facil = false } = {}) {
  const ultima = new Map();
  for (const [quando, id] of estado.respostas) ultima.set(id, quando);
  const filas = assuntos.map((t) => ({
    escritas: (banco.porTopico.get(t) || [])
      .filter((q) => !excluir.has(q.id) && (!facil || q.d === 1))
      .map((q) => ({ id: q.id, ult: ultima.get(q.id) || 0, r: rng() }))
      .sort((a, b) => a.ult - b.ult || a.r - b.r)
      .map((x) => x.id),
    geradores: banco.geradoresDe.get(t) || [],
  })).filter((f) => f.escritas.length || f.geradores.length);

  const ids = [];
  for (let vez = 0; ids.length < n && filas.some((f) => f.escritas.length || f.geradores.length); vez++) {
    const f = filas[vez % filas.length];
    const gerar = f.geradores.length && (!f.escritas.length || rng() < 0.4);
    if (gerar) ids.push(banco.gerar(f.geradores[Math.floor(rng() * f.geradores.length)]).id);
    else if (f.escritas.length) ids.push(f.escritas.shift());
  }
  return ids;
}

export const cartoesNovos = (banco, estado, assuntos, n) =>
  assuntos.flatMap((t) => banco.cartoesPorTopico.get(t) || []).filter((c) => !estado.itens[c.id]).slice(0, n).map((c) => c.id);

// ---- Missão do dia ----

function montarBlocos(estado, banco, agora) {
  const dias = diasAteProva(estado, agora);
  const minutos = estado.perfil.minutosDia || 120;
  const fator = minutos / 120;
  const semana = new Date(agora).getDay();
  const blocos = [];
  const bloco = (tipo, titulo, sub, min, extra = {}) => blocos.push({ tipo, titulo, sub, min: Math.round(min), ...extra });

  const fezDiagnostico = estado.simulados.some((s) => s.tipo === 'diagnostico' && s.status === 'entregue');
  if (!fezDiagnostico && primeiras(estado.respostas).size < 30) {
    bloco('diagnostico', 'Diagnóstico', 'Mede o ponto de partida. Sem correção até o fim.', 90);
    return { fase: 'diagnostico', blocos };
  }

  const revisoes = vencidos(estado, banco, agora).slice(0, Math.round(60 * fator)).map((c) => idDaChave(c, banco)).filter(Boolean);
  if (revisoes.length) bloco('revisao', 'Revisões', 'O que está na hora de lembrar.', 40 * fator, { ids: revisoes });

  if (dias === 1) {
    const faceis = escolherQuestoes(banco, estado, banco.comQuestoes(), 20, { facil: true });
    bloco('treino', 'Aquecimento leve', 'Véspera: nada novo, nada pesado.', 30, { ids: faceis });
    return { fase: 'vespera', blocos };
  }

  const vistos = dominioTopicos(estado, banco, agora);
  const prio = prioridades(estado, banco, agora);
  const domingoDeSimulado = semana === 0 && dias >= 7;
  let hojeNovos = [];

  if (domingoDeSimulado) {
    bloco('simulado', 'Simulado completo', '60 questões no horário da prova.', 240);
  } else if (dias > 10) {
    // Entram primeiro os nunca vistos; depois, os já vistos cujo resumo ainda não foi lido.
    // Sem isto, o que caiu no diagnóstico nunca teria o resumo apresentado.
    const pendentes = prio.filter((x) => x.novo || (banco.resumos[x.t] && !estado.lidos[x.t]));
    // O ritmo se ajusta para o edital inteiro caber antes dos últimos 10 dias (domingo é de simulado).
    const diasDeEstudo = Math.max(1, Math.floor(((dias - 10) * 6) / 7));
    const teto = minutos >= 180 ? 3 : minutos >= 90 ? 2 : 1;
    hojeNovos = pendentes.slice(0, Math.min(teto, Math.ceil(pendentes.length / diasDeEstudo))).map((x) => x.t);
    for (const t of hojeNovos) {
      const ids = escolherQuestoes(banco, estado, [t], 6);
      const nome = `${vistos.get(t).n ? 'Assunto a reforçar' : 'Assunto novo'}: ${topico(t).nome}`;
      bloco('novo', nome, 'Tente antes, leia o resumo, depois responda.', 25, { assunto: t, ids });
    }
  }

  if (!domingoDeSimulado) {
    const iniciados = banco.comQuestoes().filter((t) => vistos.get(t).n && !hojeNovos.includes(t));
    const assuntos = prio.filter((x) => iniciados.includes(x.t)).map((x) => x.t).slice(0, 12);
    if (assuntos.length) {
      const n = Math.round((dias > 10 ? 18 : 30) * fator);
      const ids = escolherQuestoes(banco, estado, assuntos, n, { excluir: new Set(revisoes) });
      bloco('treino', 'Treino misturado', 'Assuntos alternados, como na prova.', 25 * fator, { ids });
    }
  }

  const jaRevisadas = new Set(revisoes.map(chaveMemoria));
  const erros = caderno(estado)
    .filter((e) => !jaRevisadas.has(e.chave))
    .slice(0, Math.round(10 * fator))
    .map((e) => idDaChave(e.chave, banco))
    .filter(Boolean);
  if (erros.length) bloco('erros', 'Caderno de erros', 'O que você errou ou chutou.', 10 * fator, { ids: erros });

  const cartoes = [
    ...vencidos(estado, banco, agora, { cartoes: true }).slice(0, Math.round(40 * fator)),
    ...cartoesNovos(banco, estado, [...hojeNovos, ...prio.map((x) => x.t)], Math.round(10 * fator)),
  ];
  if (cartoes.length) bloco('cartoes', 'Cartões', 'Lei seca, datas, atalhos e regras.', 10 * fator, { ids: cartoes });

  if ((semana === 2 || semana === 4) && dias > 3 && banco.extras.redacao) {
    bloco('redacao', 'Redação', 'Vale 40 de 100. À mão, com tempo.', 70);
  }
  return { fase: dias > 10 ? 'construcao' : 'reta-final', blocos };
}

// A missão é fixada no começo do dia, para não mudar enquanto se responde.
export function missaoDoDia(estado, banco, agora = Date.now()) {
  const dia = diaNum(agora);
  const diagnosticoHoje = estado.simulados.some(
    (s) => s.tipo === 'diagnostico' && s.status === 'entregue' && diaNum(s.entregue) === dia);
  // Entregar o diagnóstico muda a missão do mesmo dia: aparecem os blocos seguintes.
  const chave = `${dia}|${estado.perfil.minutosDia}|${dataProva(estado)}|${banco.porId.size}|${diagnosticoHoje}`;
  if (estado.missao?.chave === chave) return estado.missao;
  const dias = diasAteProva(estado, agora);
  const conteudo = dias <= 0 ? { fase: dias === 0 ? 'prova' : 'depois', blocos: [] } : montarBlocos(estado, banco, agora);
  if (diagnosticoHoje && dias > 0) {
    conteudo.blocos.unshift({ tipo: 'diagnostico', titulo: 'Diagnóstico', sub: 'Ponto de partida medido.', min: 90 });
  }
  estado.missao = { chave, dia, ...conteudo };
  return estado.missao;
}

export function progressoBloco(bloco, estado, dia) {
  if (bloco.tipo === 'redacao') {
    return { feito: estado.redacoes.some((r) => diaNum(r.quando) === dia) ? 1 : 0, total: 1 };
  }
  if (bloco.tipo === 'simulado' || bloco.tipo === 'diagnostico') {
    const tipo = bloco.tipo === 'diagnostico' ? 'diagnostico' : 'completo';
    const feito = estado.simulados.some((s) => s.tipo === tipo && s.status === 'entregue' && diaNum(s.entregue) === dia);
    return { feito: feito ? 1 : 0, total: 1 };
  }
  const respondidos = new Set(estado.respostas.filter(([q]) => diaNum(q) === dia).map((r) => r[1]));
  return { feito: bloco.ids.filter((id) => respondidos.has(id)).length, total: bloco.ids.length };
}

// ---- Simulados ----

export const TIPOS_SIMULADO = {
  completo: { nome: 'Simulado completo', porDisc: 10, min: 300, desc: '60 questões, como no dia. Reserve 70 min para a redação.' },
  diagnostico: { nome: 'Diagnóstico', porDisc: 10, min: 180, desc: '60 questões para medir o ponto de partida.' },
  mini: { nome: 'Meio simulado', porDisc: 5, min: 150, desc: '30 questões, 5 por disciplina.' },
  'bloco:I': { nome: 'Bloco I', porDisc: 10, min: 90, desc: 'Português e História de Pernambuco.' },
  'bloco:II': { nome: 'Bloco II', porDisc: 10, min: 90, desc: 'Raciocínio Lógico e Informática.' },
  'bloco:III': { nome: 'Bloco III', porDisc: 10, min: 90, desc: 'Constitucional e Legislação.' },
};

// Maiores sobras: reparte n vagas na proporção dos pesos, sem perder nem sobrar nenhuma.
export function repartir(n, itens) {
  const soma = itens.reduce((s, x) => s + x.peso, 0);
  const cotas = itens.map((x) => ({ ...x, exata: (n * x.peso) / soma }));
  cotas.forEach((c) => { c.n = Math.floor(c.exata); });
  let resto = n - cotas.reduce((s, c) => s + c.n, 0);
  for (const c of [...cotas].sort((a, b) => b.exata - b.n - (a.exata - a.n))) {
    if (resto <= 0) break;
    c.n += 1;
    resto -= 1;
  }
  return cotas;
}

// Questões do mesmo texto de apoio ficam em sequência, como na prova.
function juntarPorTexto(ids, banco) {
  const grupos = new Map();
  for (const id of ids) {
    const chave = banco.obter(id).c || id;
    (grupos.get(chave) || grupos.set(chave, []).get(chave)).push(id);
  }
  return [...grupos.values()].flat();
}

export function montarSimulado(banco, estado, tipo, rng = Math.random) {
  const config = TIPOS_SIMULADO[tipo];
  const disciplinas = CONCURSO.disciplinas.filter((d) => !tipo.startsWith('bloco:') || d.bloco === tipo.slice(6));
  const com = new Set(banco.comQuestoes());
  const ids = [];
  for (const d of disciplinas) {
    const assuntos = topicosDe(d.id).filter((t) => com.has(t.id));
    if (!assuntos.length) continue;
    // Sorteia a ordem para as sobras não caírem sempre nos mesmos assuntos.
    const sorteados = assuntos.map((t) => ({ t: t.id, peso: t.peso, r: rng() })).sort((a, b) => a.r - b.r);
    const usados = new Set();
    const daDisc = [];
    for (const cota of repartir(config.porDisc, sorteados)) {
      for (const id of escolherQuestoes(banco, estado, [cota.t], cota.n, { excluir: usados, rng })) {
        daDisc.push(id);
        usados.add(id);
      }
    }
    // Assunto com pouca questão: completa com os outros da mesma disciplina.
    const falta = config.porDisc - daDisc.length;
    if (falta > 0) daDisc.push(...escolherQuestoes(banco, estado, assuntos.map((t) => t.id), falta, { excluir: usados, rng }));
    ids.push(...juntarPorTexto(daDisc, banco));
  }
  return { ids, nome: config.nome, min: config.min };
}

/** respostas: { posição: índice original da alternativa marcada }. */
export function corrigir(ids, respostas, banco) {
  const porDisc = new Map();
  ids.forEach((id, i) => {
    const q = banco.obter(id);
    if (!q) return; // questão retirada do banco depois de o simulado começar
    const d = discDe(q.t);
    const s = porDisc.get(d) || porDisc.set(d, { total: 0, certas: 0, brancas: 0 }).get(d);
    s.total += 1;
    if (respostas[i] === 0) s.certas += 1;
    if (respostas[i] === undefined) s.brancas += 1;
  });
  const disciplinas = CONCURSO.disciplinas.filter((d) => porDisc.has(d.id)).map((d) => ({ ...d, ...porDisc.get(d.id) }));
  const soma = (lista, campo) => lista.reduce((s, x) => s + x[campo], 0);
  const blocos = CONCURSO.blocos
    .map((b) => {
      const lista = disciplinas.filter((d) => d.bloco === b);
      const total = soma(lista, 'total');
      return { bloco: b, total, certas: soma(lista, 'certas'), minimo: minimoDe(total, CONCURSO.minimos.porBloco) };
    })
    .filter((b) => b.total);
  const total = soma(disciplinas, 'total');
  const certas = soma(disciplinas, 'certas');
  const minimoTotal = minimoDe(total, CONCURSO.minimos.total);
  const eliminacao = [
    ...disciplinas.filter((d) => d.certas === 0).map((d) => `Zerou ${d.nome}.`),
    ...blocos.filter((b) => b.certas < b.minimo).map((b) => `Bloco ${b.bloco}: ${b.certas} de ${b.total} (mínimo ${b.minimo}).`),
    ...(certas < minimoTotal ? [`Total: ${certas} de ${total} (mínimo ${minimoTotal}).`] : []),
  ];
  return { disciplinas, blocos, total, certas, minimoTotal, eliminacao };
}
