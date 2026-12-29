// Regras da prova, tiradas do edital PMPE 001/2026 (29/09/2026), Soldado QPMG, itens 9, 10 e 11.20.
// Trocar de edital é trocar este arquivo.
export const CONCURSO = {
  id: 'pmpe-soldado-2026',
  nome: 'PMPE Soldado',
  edital: 'Edital conjunto SAD/SDS 001/2026',
  banca: 'Instituto AOCP',
  dataProva: '2027-02-21',
  duracaoMin: 300, // 5 horas, incluindo redação e folha de respostas
  alternativas: 5,
  disciplinas: [
    { id: 'por', nome: 'Língua Portuguesa', curta: 'Português', bloco: 'I', questoes: 10 },
    { id: 'his', nome: 'História de Pernambuco', curta: 'História de PE', bloco: 'I', questoes: 10 },
    { id: 'rlm', nome: 'Raciocínio Lógico', curta: 'Lógica', bloco: 'II', questoes: 10 },
    { id: 'inf', nome: 'Informática', curta: 'Informática', bloco: 'II', questoes: 10 },
    { id: 'dco', nome: 'Direito Constitucional', curta: 'Constitucional', bloco: 'III', questoes: 10 },
    { id: 'leg', nome: 'Direitos Humanos e Legislação Extravagante', curta: 'DH e Legislação', bloco: 'III', questoes: 10 },
  ],
  blocos: ['I', 'II', 'III'],
  // Item 10.1.4: 30% em cada bloco, nenhuma área zerada e 30% no total.
  minimos: { porBloco: 0.3, total: 0.3, zeraElimina: true },
  redacao: { valor: 40, minimo: 12, linhasMin: 15, linhasMax: 20 },
  desempate: 'por', // maior nota em Língua Portuguesa
};

export const disciplina = (id) => CONCURSO.disciplinas.find((d) => d.id === id);
