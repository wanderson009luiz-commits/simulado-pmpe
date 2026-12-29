// O que acontece quando uma resposta chega: registra e atualiza a memória do item.
import { registrarResposta, diaNum, diaNumDe } from './estado.js?v=dev';
import { revisar, notaDaResposta, proximaRevisao } from './memoria.js?v=dev';
import { dataProva } from './analise.js?v=dev';
import { chaveMemoria } from './banco.js?v=dev';

export function atualizarMemoria(estado, chave, nota, agora = Date.now()) {
  const antes = estado.itens[chave];
  const st = revisar(antes || null, nota, antes ? Math.max(0, (agora - antes.ult) / 864e5) : 0);
  estado.itens[chave] = {
    ...st,
    ult: agora,
    vence: proximaRevisao(st, diaNum(agora), { diaProva: diaNumDe(dataProva(estado)), primeira: !antes }),
    n: (antes?.n || 0) + 1,
    err: (antes?.err || 0) + (nota === 1 ? 1 : 0),
  };
}

/** alternativa: índice na lista original (0 = certa). certeza: 1 chute, 2 dúvida, 3 certeza, 0 não informada. */
export function responder(estado, { id, alternativa, certeza = 0, segundos = 0, modo = 't' }, agora = Date.now()) {
  const correta = alternativa === 0;
  registrarResposta(estado, { id, acerto: correta, certeza, segundos, modo, alternativa }, agora);
  atualizarMemoria(estado, chaveMemoria(id), notaDaResposta(correta, certeza), agora);
  return correta;
}

/** Cartão de memória: nota 1 errei, 2 difícil, 3 acertei. */
export function avaliarCartao(estado, { id, nota, segundos = 0 }, agora = Date.now()) {
  registrarResposta(estado, { id, acerto: nota > 1, certeza: nota, segundos, modo: 'c' }, agora);
  atualizarMemoria(estado, id, nota, agora);
}
