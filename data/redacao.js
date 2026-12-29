// Convertido de pesquisa/07-redacao.md (pesquisa de 29/12/2026).
// O export default segue o esquema do app. Os exports nomeados guardam o que não cabe nele.

const proposta = (titulo) =>
  `Com base nos três textos e no que você sabe, escreva um texto dissertativo-argumentativo, em português formal, de 15 a 20 linhas, sobre o tema "${titulo}". Não copie os textos.`;

const tema = (id, chance, titulo, textos, conferir) => ({
  id,
  titulo,
  proposta: proposta(titulo),
  textos,
  chance,
  ...(conferir && { conferir }),
});

export default {
  regras: {
    linhasMin: 15,
    linhasMax: 20,
    valor: 40,
    minimo: 12,
    tempoMin: 70,
    correcao:
      'A redação vale 40 dos 100 pontos da 1ª etapa (a objetiva vale 60). A prova é em 21/02/2027, junto com a objetiva, com 5 horas para tudo. ' +
      'Só é corrigida a redação de quem passa na objetiva (mínimo de 30% em cada bloco, nenhuma área zerada e 30% do total) e fica dentro do limite de classificação, contado apenas pela nota da objetiva. ' +
      'No cargo de Soldado: até o 4.866º na ampla concorrência, 1.878º entre pretos e pardos, 378º entre PcD, 228º entre indígenas e 150º entre quilombolas. ' +
      'Empatados com o último também são corrigidos. Quem fica fora do limite é eliminado, mesmo aprovado na objetiva. ' +
      'O rascunho não é avaliado, e a folha é digitalizada com a identificação omitida. ' +
      'A nota final soma objetiva e redação, e a nota da redação é o 6º critério de desempate. ' +
      'Calendário: em 12/04/2027 sai a lista de quem terá a redação corrigida; em 26/04/2027, o espelho, a folha e o resultado preliminar; de 27 a 29/04/2027, o recurso, sem identificação; em 20/05/2027, o resultado após os recursos.',
    // Ordem igual à dos portões Z1 a Z7 da pesquisa.
    zera: [
      'Fugir do tema.',
      'Não escrever no tipo de texto exigido, a dissertação (relato, carta, narrativa, poema ou lista não servem).',
      'Desestruturação acentuada ou atentado ao pudor.',
      'Escrever a lápis ou com tinta que não seja azul ou preta.',
      'Não usar a folha definitiva, entregar em branco, ter letra ilegível ou espaçamento excessivo entre letras, palavras, parágrafos e margens.',
      'Qualquer identificação: nome, número, letra, sinal, desenho ou código. Na nossa leitura, citar uma lei ou um ano dentro do argumento é conteúdo, não identificação.',
      'Folha não corrigida: preenchida de forma inadequada, sem assinatura, assinada fora do local, amassada ou danificada.',
    ],
  },

  criterios: [
    {
      id: 'tema',
      nome: 'Atendimento e desenvolvimento do tema, informatividade e argumentação',
      pontos: 10,
      itens: [
        'Respondi a todas as palavras-chave do tema, do começo ao fim',
        'Apresentei uma tese clara na introdução',
        'Expliquei o argumento 1 com causa e efeito, sem apenas citar',
        'Expliquei o argumento 2, diferente do primeiro',
        'Usei informação correta (lei, fato ou exemplo) a serviço do argumento, sem inventar nada',
      ],
    },
    {
      id: 'coesao',
      nome: 'Coesão referencial e sequencial, dentro e entre parágrafos, e coerência',
      pontos: 10,
      itens: [
        'Comecei os parágrafos 2, 3 e 4 ligados ao anterior',
        'Liguei os períodos com conectivos de sentido certo',
        'Variei os conectivos: nenhum aparece três vezes',
        'Retomei as ideias sem repetir palavras em excesso e sem pronome ambíguo',
        'Fiz as ideias avançarem sem contradição, e a conclusão decorre delas',
      ],
    },
    {
      id: 'estrutura',
      nome: 'Estrutura do texto dissertativo-argumentativo e dos parágrafos',
      pontos: 10,
      itens: [
        'Apresentei o assunto e a tese na introdução',
        'Fiz o desenvolvimento 1 com tópico frasal, explicação e fechamento',
        'Fiz o desenvolvimento 2 com tópico frasal, explicação e fechamento',
        'Retomei a tese na conclusão e fechei sem ideia nova',
        'Escrevi 4 parágrafos com recuo, sem linha em branco, entre 15 e 20 linhas',
      ],
    },
    {
      id: 'gramatica',
      nome: 'Gramática: pontuação, grafia (inclusive legibilidade), concordância, regência e colocação pronominal',
      pontos: 10,
      itens: [
        'Escrevi sem erro de ortografia, acentuação e crase',
        'Acertei a concordância e a regência',
        'Acertei a colocação pronominal e a pontuação',
        'Evitei marcas de fala, como "a gente", "pra" e "tipo"',
        'Escrevi com letra que não atrapalha a leitura',
      ],
    },
  ],

  estrutura: [
    {
      parte: 'Introdução',
      linhas: '4',
      fazer:
        'Antes, planeje em 5 minutos: sublinhe as palavras-chave do tema, monte a tese e anote causa, consequência, exemplo e solução para A e para B. ' +
        'Depois apresente o contexto em um período e a tese com A e B. Se o tema for uma pergunta, responda na tese. ' +
        'O texto todo fica com 17 a 19 linhas, sem título, em 3ª pessoa.',
      exemplo: '[Assunto] é um problema (ou é importante) por causa de A e de B.',
    },
    {
      parte: 'Desenvolvimento 1',
      linhas: '5 a 6',
      fazer:
        'Tópico frasal de A, explicação, exemplo ou lei e consequência. Abra com "Em primeiro lugar", "De início" ou "A princípio". ' +
        'Para causa, use "pois", "porque", "já que", "uma vez que" ou "devido a". Para consequência, "por isso", "com isso" ou "de modo que". Para oposição, "porém", "contudo", "entretanto" ou "embora".',
    },
    {
      parte: 'Desenvolvimento 2',
      linhas: '5 a 6',
      fazer: 'O mesmo para B: tópico frasal, explicação, exemplo ou lei e consequência. Abra com "Além disso", "Ademais" ou "Outro fator é".',
    },
    {
      parte: 'Conclusão',
      linhas: '3 a 4',
      fazer: 'Abra com "Portanto", "Logo", "Desse modo" ou "Diante disso". Retome a tese, pense em uma solução para A e outra para B e não traga ideia nova.',
      exemplo: '"Portanto" + quem + faz o quê + para quê',
    },
  ],

  erros: [
    // Zeram por descuido
    'Pular linha entre parágrafos: pode contar como espaçamento excessivo e zerar.',
    'Escrever sobre o assunto geral e esquecer o recorte do tema.',
    'Assinar o texto, escrever "fim", fazer marca ou desenho.',
    'Usar caneta errada: vale esferográfica transparente, de tinta azul ou preta.',
    'Fazer letra ilegível.',
    // Derrubam conteúdo e estrutura
    'Deixar a introdução sem tese.',
    'Apenas listar problemas no desenvolvimento, sem explicar.',
    'Ficar sem conclusão ou com ela cortada: o que passa da linha 20 não é considerado.',
    'Escrever menos de 15 linhas: fora do limite há perda de pontos, e o edital não informa quantos.',
    'Copiar os textos motivadores.',
    'Inventar dado, lei ou citação.',
    'Usar "eu acho" ou relato pessoal. Não conte nada sobre você (nome, profissão, idade, bairro).',
    'Trazer ideia nova na conclusão.',
    'Escrever período de quatro ou cinco linhas.',
    'Usar frases feitas, como "desde os primórdios" e "nos dias de hoje".',
    'Colocar título: o edital não pede, e ele gasta uma das 20 linhas.',
    // Gramática
    'Escreva "Existem muitos problemas", não "Existe muitos problemas".',
    'Escreva "Houve casos", não "Houveram casos".',
    'Escreva "Faz dez anos", não "Fazem dez anos".',
    'Escreva "Trata-se de desafios", não "Tratam-se de desafios".',
    'Escreva "Faltam políticas públicas", não "Falta políticas públicas".',
    'Escreva "Devido à falta de apoio", não "Devido a falta de apoio".',
    'Escreva "a partir de" e "a longo prazo", sem crase.',
    'Escreva "Implica gastos", não "Implica em gastos".',
    'Escreva "Visa ao bem comum", não "Visa o bem comum".',
    'Escreva "Obedecer às leis", não "Obedecer as leis".',
    'Escreva "Não se deve ignorar", não "Não deve-se ignorar".',
    'Não separe sujeito e verbo com vírgula: "A violência é um problema", não "A violência, é um problema".',
    'Isole o conectivo intercalado: "A lei, contudo, falha", não "A lei contudo falha".',
    'Escreva "Há dez anos", não "Há dez anos atrás".',
    'Para dizer que é a favor, escreva "vai ao encontro do que a população deseja", não "vai de encontro ao que a população deseja".',
    'Escreva "Uma situação em que há medo", não "Uma situação onde há medo".',
    'Escreva "No âmbito estadual", não "A nível de Estado".',
    'Escreva "Por meio de políticas", não "Através de políticas".',
    'Escreva "Ouvir a vítima e protegê-la", não "Ouvir a vítima e proteger a mesma".',
  ],

  temas: [
    // Segurança pública
    tema('r01', 'média', 'Desafios para fortalecer a confiança entre a polícia e a comunidade no Brasil', [
      'A segurança pública é dever do Estado e também direito e responsabilidade de todos.',
      'Há moradores que só veem a polícia na emergência e hesitam em procurá-la nos outros momentos.',
      'No policiamento comunitário, a mesma equipe conhece o território e planeja a prevenção com quem vive nele.',
    ], 'O modelo deste tema cita a Constituição (segurança pública como dever do Estado, direito e responsabilidade de todos). A pesquisa não reconferiu esse ponto.'),
    tema('r02', 'baixa', 'Obstáculos para impedir o aliciamento de jovens pelo crime organizado', [
      'Grupos criminosos oferecem a adolescentes dinheiro rápido e sensação de pertencimento.',
      'Os direitos da criança, do adolescente e do jovem devem ter prioridade absoluta.',
      'Onde faltam escola atraente, esporte e trabalho, a vaga de quem é preso logo é ocupada.',
    ], 'Antes de citar, reconfira: a Constituição dá prioridade absoluta aos direitos da criança, do adolescente e do jovem.'),
    tema('r03', 'baixa', 'A importância do cuidado com a saúde mental dos profissionais de segurança pública', [
      'Quem protege a população convive com risco de morte e cobrança permanente.',
      'A Lei 13.675/2018 prevê um programa de qualidade de vida para esses profissionais.',
      'O medo de parecer fraco afasta muitos do atendimento psicológico.',
    ]),
    tema('r04', 'baixa', 'Desafios para a adoção de câmeras corporais pelas polícias brasileiras', [
      'A câmera na farda registra a abordagem e pode servir de prova.',
      'A gravação tende a inibir excessos e a desmentir acusações falsas.',
      'O equipamento exige verba, armazenamento e regras de acesso às imagens.',
    ]),

    // Direitos
    tema('r05', 'alta', 'Desafios para o enfrentamento da violência contra a mulher no Brasil', [
      'A violência contra a mulher vai além da agressão física.',
      'Desde 2024, o feminicídio é crime autônomo, com pena de 20 a 40 anos.',
      'Medo e dependência financeira mantêm muitas vítimas em silêncio.',
    ], 'Antes de citar, reconfira: Lei Maria da Penha (11.340/2006), que reconhece violências além da física, e o telefone Ligue 180.'),
    tema('r06', 'média', 'Caminhos para combater o racismo no Brasil', [
      'O racismo é crime e fere a dignidade de quem o sofre.',
      'A Lei 14.532/2023 equiparou a injúria racial ao racismo.',
      'A desigualdade também aparece no emprego, na renda e nos cargos de chefia.',
    ], 'Antes de citar, reconfira: pela Constituição, o racismo é crime inafiançável e imprescritível.'),
    tema('r07', 'média', 'Obstáculos para a inclusão da pessoa com deficiência na sociedade brasileira', [
      'A pessoa com deficiência tem direito à igualdade e à acessibilidade.',
      'Calçadas quebradas, ônibus sem adaptação e sites inacessíveis limitam a autonomia.',
      'Há barreiras que não são de concreto: o preconceito enxerga a deficiência antes da pessoa.',
    ], 'Antes de citar, reconfira: Lei Brasileira de Inclusão (13.146/2015).'),
    tema('r08', 'baixa', 'Desafios para proteger crianças e adolescentes da violência sexual', [
      'O abuso e a exploração sexual de crianças e adolescentes exigem mobilização de toda a sociedade.',
      'Muitas vezes o agressor é alguém próximo, que explora a confiança e impõe silêncio.',
      'Denunciar é essencial, e a vítima precisa ser ouvida com proteção.',
    ], 'Antes de citar, reconfira: 18 de maio como dia de mobilização nacional, Disque 100 para denúncias e escuta protegida prevista em lei.'),

    // Pernambuco
    tema('r09', 'média', 'A importância de preservar a cultura popular pernambucana', [
      'O frevo é uma das marcas mais conhecidas da identidade pernambucana.',
      'Maracatus e cavalo-marinho guardam saberes passados de geração em geração.',
      'Fora do Carnaval, muitos grupos lutam para ensaiar e formar novos brincantes.',
    ], 'Antes de citar, reconfira: frevo como Patrimônio Cultural Imaterial da Humanidade pela Unesco desde 2012; maracatus e cavalo-marinho como patrimônios culturais do Brasil.'),
    tema('r10', 'alta', 'Desafios para reduzir os riscos das chuvas em áreas vulneráveis da Região Metropolitana do Recife', [
      'Em 2022, chuvas intensas na região deixaram mais de uma centena de mortos.',
      'Ocupação de encostas, lixo nos canais e drenagem insuficiente ampliam os danos.',
      'A prevenção deve ter prioridade na proteção e na defesa civil.',
    ], 'Antes de citar, reconfira: a Política Nacional de Proteção e Defesa Civil dá prioridade à prevenção.'),
    tema('r11', 'média', 'Desafios para a mobilidade urbana nas cidades brasileiras', [
      'O transporte é um direito que abre caminho para outros direitos.',
      'No Recife e em outras capitais, há quem passe horas por dia entre ônibus cheios e engarrafamentos.',
      'O transporte coletivo e os deslocamentos sem motor merecem prioridade no planejamento das cidades.',
    ], 'Antes de citar, reconfira: transporte como direito social na Constituição e Lei 12.587/2012 (prioridade ao coletivo e ao deslocamento sem motor).'),
    tema('r12', 'baixa', 'Caminhos para garantir o acesso à água no semiárido nordestino', [
      'Água potável e saneamento são condições para uma vida digna.',
      'A chuva irregular deixa famílias do Sertão dependentes de carros-pipa.',
      'Cisternas, adutoras e a transposição do São Francisco ajudam, mas exigem manutenção.',
    ], 'Antes de citar, reconfira: em 2010, a ONU reconheceu a água potável e o saneamento como direitos humanos.'),

    // Tecnologia
    tema('r13', 'alta', 'Os riscos da inteligência artificial para a circulação de informações no Brasil', [
      'Programas já criam vozes, fotos e vídeos falsos muito convincentes, os "deepfakes".',
      'A Justiça Eleitoral proibiu esse recurso na propaganda.',
      'Quem compartilha antes de checar ajuda a espalhar a mentira.',
    ]),
    tema('r14', 'alta', 'Desafios para proteger crianças e adolescentes no ambiente digital', [
      'O ECA Digital (Lei 15.211/2025) impõe deveres de proteção às plataformas.',
      'Aliciamento e cyberbullying chegam ao celular, muitas vezes sem que os adultos percebam.',
      'Proibir tudo isola o jovem, e liberar tudo o deixa sozinho.',
    ], 'O modelo deste tema cita a Constituição (proteção da infância pela família, sociedade e Estado). A pesquisa não reconferiu esse ponto.'),
    tema('r15', 'média', 'Obstáculos para o combate aos golpes virtuais no Brasil', [
      'A Lei 14.155/2021 agravou as penas da fraude eletrônica.',
      'Falsas centrais, links maliciosos e perfis clonados exploram a pressa e a confiança.',
      'Idosos são alvos frequentes, mas ninguém está imune.',
    ]),
    tema('r16', 'baixa', 'Reconhecimento facial e privacidade: como conciliar segurança e direitos?', [
      'A proteção dos dados pessoais é um direito que precisa ser respeitado.',
      'Câmeras inteligentes ajudam a localizar foragidos e desaparecidos.',
      'Um erro de identificação pode levar um inocente ao constrangimento.',
    ], 'Antes de citar, reconfira: a proteção de dados pessoais é direito fundamental na Constituição desde 2022.'),

    // Sociedade
    tema('r17', 'alta', 'Os impactos das apostas on-line na sociedade brasileira', [
      'Em setembro de 2026, a Medida Provisória 1.394 proibiu as apostas de quota fixa (bets) no país.',
      'O vício em jogo é um problema de saúde.',
      'A proibição não apaga dívidas nem o vício, e sites clandestinos podem surgir.',
    ], 'A MP 1.394/2026 ainda dependia do Congresso em 29/12/2026: confira a situação antes da prova. Reconfira também o reconhecimento do transtorno do jogo pela Organização Mundial da Saúde.'),
    tema('r18', 'alta', 'Desafios para promover a saúde mental entre os jovens brasileiros', [
      'Ansiedade e depressão afetam o estudo, o trabalho e os vínculos.',
      'Há atendimento público e serviços de escuta para quem precisa de ajuda.',
      'Comparação nas redes, pressão por desempenho e preconceito agravam o sofrimento.',
    ], 'Antes de citar, reconfira: atendimento do SUS nos Caps e escuta do CVV pelo telefone 188.'),
    tema('r19', 'alta', 'Desafios para conciliar trabalho e qualidade de vida no Brasil', [
      'A Emenda Constitucional 141, de 2026, encerra a escala 6x1 e reduz a jornada aos poucos para 40 horas.',
      'Descanso, família e estudo influenciam a saúde e o rendimento.',
      'Quem trabalha por conta própria ou sem registro pode ficar de fora da mudança.',
    ], 'A EC 141/2026 foi conferida apenas em fonte jornalística: confira o texto oficial e o cronograma antes da prova.'),
    tema('r20', 'média', 'Caminhos para combater o bullying nas escolas brasileiras', [
      'Desde 2024, o Código Penal pune a intimidação sistemática, inclusive a virtual.',
      'Apelidos humilhantes e exclusão, vistos como brincadeira, podem virar agressões graves.',
      'A escola que só age depois do fato chega tarde.',
    ]),
  ],

  modelos: [
    {
      tema: 'r14',
      linhas: [
        '     A internet tornou-se parte da rotina de crianças e',
        'adolescentes. Embora amplie o acesso ao conhecimento, a rede os',
        'expõe a riscos graves, devido à supervisão insuficiente das famílias',
        'e à lógica comercial das plataformas.',
        '     Em primeiro lugar, muitos pais não acompanham o que os filhos',
        'fazem nas telas. Com isso, o jovem acessa conteúdos impróprios e',
        'conversa com estranhos sem orientação, o que facilita o aliciamento',
        'e o cyberbullying, já previsto no Código Penal. Tal omissão',
        'contraria a Constituição, que atribui a proteção da infância à',
        'família, à sociedade e ao Estado.',
        '     Ademais, as plataformas lucram com o tempo de uso e, por isso,',
        'adotam recursos que prendem a atenção, como a reprodução automática',
        'de vídeos. Nesse cenário, o ECA Digital, de 2025, representa um',
        'avanço, pois impõe deveres às empresas. A norma, contudo, só',
        'produzirá efeito com fiscalização constante.',
        '     Portanto, proteger a infância conectada é tarefa compartilhada.',
        'Cabe às famílias dialogar e definir limites, às escolas ensinar o',
        'uso crítico da rede e ao poder público fiscalizar as empresas, para',
        'que a tecnologia eduque em vez de ameaçar.',
      ],
      comentario:
        'Tema: trata de proteção, de crianças e adolescentes e do ambiente digital. ' +
        'Argumentação: a tese anuncia supervisão e lógica comercial, e cada uma ganha um parágrafo. ' +
        'Coesão: "Com isso", "Tal omissão", "Ademais", "Nesse cenário", "contudo" e "Portanto". ' +
        'Estrutura: quatro parágrafos, e a conclusão dá tarefa a família, escola e Estado. ' +
        'As linhas simulam letra média, com 68 caracteres por linha. Se na sua linha couberem menos de 64, o texto passa de 20: meça sua letra e corte um período.',
    },
    {
      tema: 'r01',
      linhas: [
        '     A Constituição define a segurança pública como dever do Estado,',
        'direito e responsabilidade de todos. Para que isso se concretize, a',
        'população precisa confiar na polícia. Essa relação, porém, é',
        'prejudicada pela distância entre agentes e moradores e por abusos',
        'que afetam a imagem da corporação.',
        '     De início, a confiança depende de convivência. Quando o',
        'policial só aparece em emergências, o cidadão tende a vê-lo como um',
        'estranho e deixa de denunciar crimes por medo ou descrença. Já o',
        'policiamento comunitário mantém nos bairros equipes fixas, que ouvem',
        'os moradores e agem de forma preventiva.',
        '     Além disso, a transparência valoriza o bom policial. Episódios',
        'de violência injustificada alimentam a ideia de que toda a',
        'instituição age assim. Por isso, câmeras corporais, treinamento',
        'permanente e corregedorias atuantes protegem o cidadão contra',
        'excessos e resguardam o agente de falsas acusações.',
        '     Logo, aproximar polícia e sociedade exige ações contínuas. O',
        'governo estadual deve ampliar o policiamento de proximidade,',
        'enquanto a comunidade precisa participar dos conselhos de segurança.',
        'Desse modo, a desconfiança dará lugar à cooperação.',
      ],
      comentario:
        'Tema: trata de confiança, polícia e comunidade do começo ao fim. ' +
        'Argumentação: distância no primeiro desenvolvimento e abusos no segundo, como anunciado na tese. ' +
        'Informação: usa a Constituição e o policiamento comunitário a serviço da ideia. ' +
        'Estrutura: a conclusão responde aos dois problemas, sem assunto novo. ' +
        'As linhas simulam letra média, com 68 caracteres por linha. Se na sua linha couberem menos de 64, o texto passa de 20: meça sua letra e corte um período.',
    },
  ],
};

// Eixos de argumentação. Mostrar só depois de o texto ser enviado.
export const eixos = {
  r01: 'Distância e abusos; proximidade, formação e transparência.',
  r02: 'Evasão escolar e ausência do Estado; ensino integral, aprendizagem e investigação.',
  r03: 'Estresse e estigma; apoio contínuo com sigilo.',
  r04: 'Custo e privacidade; transparência que protege os dois lados.',
  r05: 'Machismo e dependência; rede de proteção, Ligue 180 e autonomia econômica.',
  r06: 'Herança escravista e impunidade; ensino da história afro-brasileira, punição e ações afirmativas.',
  r07: 'Barreiras físicas e de atitude; fiscalização, educação e emprego.',
  r08: 'Silêncio e proximidade; autoproteção ensinada, Conselho Tutelar e acolhimento.',
  r09: 'Identidade e renda; apoio o ano todo e presença nas escolas.',
  r10: 'Moradia precária e clima extremo; obras, habitação e alerta.',
  r11: 'Carros e motos demais e transporte coletivo ruim; integração, corredores e ciclovias.',
  r12: 'Clima e má gestão; obras, distribuição justa e uso consciente.',
  r13: 'Velocidade das redes e pouca educação midiática; checagem e responsabilização.',
  r14: 'Pouca supervisão e lógica comercial; família, escola e fiscalização.',
  r15: 'Pouca educação digital e rastreio difícil; campanhas, bancos e polícia especializada.',
  r16: 'Falhas e uso sem controle; regras claras, auditoria e revisão humana.',
  r17: 'Endividamento e dependência; atendimento no SUS, educação financeira e fiscalização.',
  r18: 'Redes sociais e estigma; escola, rede de atendimento e família.',
  r19: 'Adoecimento e informalidade; fiscalização, organização das escalas e qualificação.',
  r20: 'Naturalização e omissão; escuta, mediação e parceria com as famílias.',
};

export const avaliacao = {
  origem: 'Os 4 critérios e os 10 pontos de cada um são do edital. Os itens, os descontos e as faixas são orientação de treino, não da banca.',
  escalaItem: 'Nos critérios de tema, coesão e estrutura, cada item vale 2 (fez bem), 1 (pela metade) ou 0 (não fez).',
  gramatica:
    'Comece com 10. Tire 1 ponto por erro de ortografia, acentuação, crase, concordância, regência, colocação ou pontuação e 1 por marca de fala. Tire 2 se a letra atrapalhar a leitura. O mínimo é zero.',
  portoes: 'Antes de pontuar, confira cada causa de zero. Um "sim" já zera.',
  descontoPorLinhaFaltante: 2,
  linhasExcedentes: 'Risque da 21ª linha em diante e corrija só o que sobrou.',
  total: 'Soma dos 4 critérios menos o desconto de linhas.',
  faixas: [
    { de: 0, ate: 11, leitura: 'Eliminado' },
    { de: 12, ate: 23, leitura: 'Passa, mas perde muitas posições' },
    { de: 24, ate: 31, leitura: 'Regular' },
    { de: 32, ate: 40, leitura: 'Meta' },
  ],
  dica: 'Corrija no dia seguinte, lendo em voz alta. Para a gramática, leia do último período para o primeiro.',
};

export const treino = {
  tempo: '70 minutos: 5 para planejar, 35 para o rascunho, 10 para revisar e 20 para passar a limpo. Treine com cronômetro.',
  meta: 'Duas redações por semana até a prova (cerca de 15), escritas à mão e reescritas depois da correção.',
  caracteresPorLinha: 64,
  chance: 'A chance de cada tema é palpite de treino: ninguém sabe o que vai cair.',
  ordemDosErros: 'Os erros seguem o peso nos critérios. Não existe estatística publicada da banca.',
};

export const temasCobrados = {
  lista: [
    { ano: 2024, prova: 'PMPE, Soldado', banca: 'AOCP', tema: 'Desafios para a promoção do turismo sustentável no Brasil' },
    { ano: 2024, prova: 'PMPE, 2º Tenente', banca: 'AOCP', tema: 'Obstáculos para a inserção da pessoa idosa no mercado de trabalho brasileiro' },
    { ano: 2023, prova: 'PMDF, Soldado', banca: 'AOCP', tema: 'Desafios para promover a segurança no trânsito brasileiro' },
    { ano: 2022, prova: 'PMES, Soldado', banca: 'AOCP', tema: 'A importância da valorização da saúde mental no ambiente de trabalho' },
    { ano: 2022, prova: 'PMGO, Soldado (20 a 30 linhas)', banca: 'AOCP', tema: 'O tempo usado na internet é prejudicial ou é uma necessidade do mundo contemporâneo?' },
    { ano: 2018, prova: 'PMPE, Oficial (CFO), 20 a 30 linhas', banca: 'UPENET', tema: 'Pergunta: se a polícia brasileira é a que mais mata e mais morre, por que ainda vale a pena ser policial?' },
  ],
  padrao:
    'Nas cinco provas da AOCP, a formulação é "Desafios" ou "Obstáculos" (3), "A importância de" (1) ou pergunta (1). O assunto é social e atual, e nenhum é sobre o trabalho policial. ' +
    'A PMPE 2024 trouxe três textos de apoio. Treine temas sociais amplos, não só segurança.',
  observacao: 'Na PMPE 2018, a prova de Soldado não teve redação (60 questões objetivas). As provas de Soldado de 2016, 2009, 2006 e 2004 não foram verificadas.',
};

export const fontes = [
  { nome: 'Edital 001/2026 (Portaria Conjunta SAD/SDS nº 299)', url: 'https://arquivos-site.institutoaocp.org.br/publicacoes/2900b54e-fae0-462e-8a77-58784523dfa0.pdf' },
  { nome: '1º Termo de Retificação (nº 310)', url: 'https://arquivos-site.institutoaocp.org.br/publicacoes/9d200cc4-05df-4d87-9185-0df026e9d3fa.pdf' },
  { nome: 'PMPE 2024, Soldado (caderno)', url: 'https://arquivos.qconcursos.com/prova/arquivo_prova/155091/instituto-aocp-2024-pm-pe-soldado-da-policia-militar-prova.pdf' },
  { nome: 'PMPE 2024, 2º Tenente (caderno)', url: 'https://arquivos.qconcursos.com/prova/arquivo_prova/155090/instituto-aocp-2024-pm-pe-2-tenente-da-policia-militar-prova.pdf' },
  { nome: 'PMPE 2018, CFO (caderno)', url: 'https://www.upenet.com.br/concluido/2018/18_cfo/Provas_Gab/CFO%20PM%20CADERNO%20DE%20PROVA%20A%20INGLES.pdf' },
  { nome: 'PMPE 2018, Soldado (caderno)', url: 'https://arquivos.qconcursos.com/prova/arquivo_prova/58591/upenet-iaupe-2018-pm-pe-soldado-da-policia-militar-prova.pdf' },
  { nome: 'PMDF 2023 (caderno)', url: 'https://arquivos.qconcursos.com/prova/arquivo_prova/94076/instituto-aocp-2023-pm-df-soldado-policial-militar-da-policia-militar-do-distrito-federal-qppmc-prova.pdf' },
  { nome: 'PMES 2022 (caderno)', url: 'https://pm.es.gov.br/media/Concursos/CFSD2022_COMB/SOLDADO%20COMBATENTE%20(QPMP-C)(T872)%20agrupada.pdf' },
  { nome: 'PMGO 2022 (prova discursiva)', url: 'https://cdn.direcaoconcursos.com.br/uploads/2023/03/Prova-discursiva_PMGO.pdf' },
  { nome: 'Lista de provas da PMPE', url: 'https://www.pciconcursos.com.br/provas/policia-militar-pe' },
  { nome: 'MP 1.394/2026 (apostas)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/mpv/mpv1394.htm' },
  { nome: 'EC 141/2026 (fim da 6x1, fonte jornalística)', url: 'https://www.rotajuridica.com.br/congresso-nacional-promulga-emenda-do-fim-da-6x1-escala-5x2-comeca-em-60-dias/' },
  { nome: 'Lei 15.211/2025 (ECA Digital)', url: 'https://legis.senado.leg.br/norma/41465823' },
  { nome: 'Lei 14.994/2024 (feminicídio)', url: 'https://www.mprj.mp.br/documents/20184/8077987/l14994.pdf' },
  { nome: 'Lei 14.811/2024 (bullying)', url: 'https://legis.senado.leg.br/norma/38157392/publicacao/38158500' },
  { nome: 'Lei 14.532/2023 (injúria racial)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14532.htm' },
  { nome: 'Lei 14.155/2021 (fraude eletrônica)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14155.htm' },
  { nome: 'Lei 13.675/2018 (Pró-Vida)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13675.htm' },
  { nome: 'Resolução TSE 23.732/2024 (deepfakes)', url: 'https://tse.jus.br/legislacao/compilada/res/2024/resolucao-no-23-732-de-27-de-fevereiro-de-2024' },
  { nome: 'Chuvas de 2022 em Pernambuco', url: 'https://www.tnh1.com.br/noticia/nid/sobe-para-126-o-numero-de-mortes-apos-chuvas-em-pernambuco/' },
];
