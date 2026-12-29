// "Mais": atalhos e ajustes (data, rotina, cópia de segurança, lembrete).
import { h, botao, cabecalho, cartao } from '../ui.js?v=dev';
import { exportar, importar, estadoInicial, diaDe } from '../estado.js?v=dev';
import { CONCURSO } from '../../data/concurso.js?v=dev';

const PAGINAS = [
  ['redacao', 'Redação', 'Temas prováveis, relógio de 70 minutos e correção guiada.'],
  ['resumos', 'Resumos', 'O essencial de cada assunto, com a pegadinha da banca.'],
  ['provas', 'Provas anteriores', 'O PDF oficial e o cartão que o app corrige.'],
  ['taf', 'Teste físico', 'Índices, suas marcas e o treino da fase.'],
  ['edital', 'Edital e datas', 'Idade, datas, requisitos e o que levar no dia.'],
  ['ajustes', 'Ajustes', 'Data da prova, tempo por dia, cópia de segurança e lembrete.'],
];

export function telaMais() {
  const no = h('div', {},
    cabecalho('Mais'),
    cartao(null, h('ul', { class: 'blocos' }, PAGINAS.map(([rota, nome, desc]) => h('li', { class: 'bloco' },
      h('div', { class: 'bloco-texto' }, h('h3', {}, h('a', { href: `#/${rota}` }, nome)), h('p', { class: 'suave' }, desc)))))),
    h('p', { class: 'suave' }, `${CONCURSO.nome}. ${CONCURSO.edital}. Este app é um estudo particular, sem ligação com a banca ou com o governo.`));
  return { no };
}

function baixar(nome, texto, tipo) {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = h('a', { href: url, download: nome });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function calendario(hora, ate, agora = new Date()) {
  const dois = (n) => String(n).padStart(2, '0');
  const [hh, mm] = hora.split(':');
  const hoje = `${agora.getFullYear()}${dois(agora.getMonth() + 1)}${dois(agora.getDate())}`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Alvorada//PT', 'BEGIN:VEVENT', 'UID:estudo-diario@alvorada',
    `DTSTAMP:${agora.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${hoje}T${hh}${mm}00`, 'DURATION:PT30M',
    `RRULE:FREQ=DAILY;UNTIL=${ate.replace(/-/g, '')}T235959`,
    'SUMMARY:Estudar para a PM-PE (Alvorada)',
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Hora de estudar', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

const campo = (rotulo, controle, dica) =>
  h('label', { class: 'campo' }, h('span', {}, rotulo), controle, dica && h('small', { class: 'suave' }, dica));

const escolha = (opcoes, valor, aoMudar) => {
  const s = h('select', { onchange: () => aoMudar(s.value) }, opcoes.map(([v, t]) => h('option', { value: v }, t)));
  s.value = String(valor);
  return s;
};

export function telaAjustes(ctx) {
  const { estado } = ctx;
  const p = estado.perfil;
  const mudar = (chave, valor) => {
    p[chave] = valor;
    estado.missao = null;
    ctx.salvar();
    ctx.aplicarTema();
  };

  const arquivo = h('input', {
    type: 'file', accept: '.json,application/json',
    onchange: async () => {
      const texto = await arquivo.files[0]?.text();
      const novo = texto && importar(texto);
      if (!novo) return ctx.avisar('Esse arquivo não é uma cópia deste app.');
      confirmar(`Trocar o progresso deste aparelho pela cópia (${novo.respostas.length} respostas)?`, 'Sim, trocar', novo);
    },
  });
  const confirmacao = h('div', { class: 'alerta', hidden: true });
  function confirmar(pergunta, sim, novo) {
    confirmacao.hidden = false;
    confirmacao.replaceChildren(
      h('p', {}, pergunta),
      h('div', { class: 'linha' },
        botao(sim, () => {
          Object.assign(estado, novo);
          ctx.salvar();
          ctx.aplicarTema();
          ctx.avisar('Feito.');
          ctx.ir('hoje');
        }, 'perigo'),
        botao('Cancelar', () => { confirmacao.hidden = true; })));
    confirmacao.scrollIntoView({ block: 'nearest' });
  }

  const hora = h('input', { type: 'time', value: '20:00' });
  const contestadas = Object.keys(estado.contestadas);

  const no = h('div', {},
    cabecalho('Ajustes'),
    cartao('Sua rotina',
      campo('Data da prova objetiva', h('input', { type: 'date', value: p.dataProva || CONCURSO.dataProva, onchange: (e) => mudar('dataProva', e.target.value === CONCURSO.dataProva ? null : e.target.value || null) }), 'O edital marca 21/02/2027.'),
      campo('Tempo de estudo por dia', escolha([['60', '1 hora'], ['90', '1 hora e meia'], ['120', '2 horas'], ['180', '3 horas'], ['240', '4 horas']], p.minutosDia, (v) => mudar('minutosDia', Number(v))), 'A missão do dia se ajusta a isso.'),
      campo('Aparência', escolha([['', 'Automática'], ['claro', 'Clara'], ['escuro', 'Escura']], p.tema, (v) => mudar('tema', v)))),
    cartao('Lembrete diário',
      h('p', { class: 'suave' }, 'Baixa um evento de calendário que repete todo dia até a prova. Abra o arquivo para adicionar ao seu calendário.'),
      campo('Horário', hora),
      botao('Baixar lembrete', () => baixar('estudo-pmpe.ics', calendario(hora.value || '20:00', p.dataProva || CONCURSO.dataProva), 'text/calendar'))),
    cartao('Cópia de segurança',
      h('p', { class: 'suave' }, 'O progresso fica só neste aparelho. Guarde uma cópia toda semana.'),
      h('div', { class: 'linha quebra' },
        botao('Salvar cópia', () => baixar(`alvorada-${diaDe()}.json`, exportar(estado), 'application/json'), 'primario'),
        botao('Pedir para o aparelho não apagar', async () => {
          const ok = await navigator.storage?.persist?.();
          ctx.avisar(ok ? 'Pronto: o navegador vai preservar seu progresso.' : 'O navegador não garantiu. Instale o app na tela inicial e guarde cópias.');
        })),
      campo('Restaurar de uma cópia', arquivo),
      confirmacao),
    contestadas.length > 0 && cartao(`Questões que você marcou com erro (${contestadas.length})`,
      h('p', { class: 'suave' }, 'Copie e mande para quem cuida do app.'),
      botao('Copiar a lista', () => navigator.clipboard.writeText(contestadas.join('\n')).then(() => ctx.avisar('Lista copiada.')))),
    cartao('Começar do zero',
      botao('Apagar todo o progresso', () => confirmar('Apagar respostas, simulados e redações deste aparelho? Isto não tem volta.', 'Sim, apagar tudo', estadoInicial()), 'perigo')));
  return { no };
}
