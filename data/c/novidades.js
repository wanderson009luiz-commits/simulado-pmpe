// Cartões: mudanças de lei de 2023 a 2026 que caem no edital. Redação em vigor em 29/09/2026.
// Conferidos no texto oficial compilado e na lei alteradora (planalto.gov.br), com data de publicação e vigência.
// Os ids são fixos: cartão novo entra com o próximo número, sem renumerar os outros.
const CF = 'CF';
const ECA = 'Lei 8.069/1990';
const MP = 'Lei 11.340/2006';
const RAC = 'Lei 7.716/1989';
const HE = 'Lei 8.072/1990';
const DR = 'Lei 11.343/2006';
const AMB = 'Lei 9.605/1998';
const ID = 'Lei 10.741/2003';
const JUV = 'Lei 12.852/2013';

const c = (n, t, p, r, f, e) => ({ id: `c-nov-${n}`, t, p, r, ...(e ? { e } : {}), f });

export default [
  // Constituição Federal
  c('001', 'dco.nacionalidade', 'O brasileiro nato que adquire voluntariamente outra nacionalidade perde a brasileira?', 'Não. Ele só a perde se pedir expressamente à autoridade brasileira, ressalvada a apatridia.', `${CF}, art. 12, § 4º (EC 131/2023)`, 'A EC 131/2023 acabou com a perda por adquirir outra nacionalidade.'),
  c('002', 'dco.administracao', 'Que exigência a EC 138/2025 retirou do cargo acumulável com o de professor?', 'A de ser técnico ou científico: agora vale cargo de qualquer natureza.', `${CF}, art. 37, XVI, b (EC 138/2025)`, 'A compatibilidade de horários continua exigida.'),
  c('003', 'dco.administracao', 'Para ficar fora do teto remuneratório, a parcela indenizatória precisa estar prevista em qual tipo de lei?', 'Em lei ordinária de caráter nacional, aprovada pelo Congresso Nacional.', `${CF}, art. 37, § 11 (EC 135/2024)`, 'Até essa lei sair, a própria emenda manda excluir do teto as parcelas indenizatórias previstas na legislação.'),
  c('004', 'dco.legislativo', 'Os Tribunais de Contas são instituições ____ e ____ ao exercício do controle externo.', 'permanentes; essenciais', `${CF}, art. 75 (EC 139/2026)`, 'A emenda também vedou a extinção desses tribunais.'),

  // ECA
  c('005', 'leg.eca', 'Que pena tem produzir ou filmar conteúdo de violência sexual contra criança ou adolescente?', 'Reclusão de 4 a 10 anos e multa.', `${ECA}, art. 240 (Lei 15.487/2026)`, 'O máximo era de 8 anos. A lei trocou "cena de sexo explícito ou pornográfica" por "conteúdo de violência sexual".'),
  c('006', 'leg.eca', 'Vender pela internet registro com violência sexual contra criança ou adolescente: o que acontece com a pena?', 'A pena, de 4 a 10 anos de reclusão e multa, aumenta de um terço.', `${ECA}, art. 241, parágrafo único (Lei 15.487/2026)`),
  c('007', 'leg.eca', 'Que pena tem divulgar ou compartilhar registro com violência sexual contra criança ou adolescente?', 'Reclusão de 4 a 10 anos e multa.', `${ECA}, art. 241-A (Lei 15.487/2026)`, 'Antes a pena era de 3 a 6 anos.'),
  c('008', 'leg.eca', 'Publicar material de violência sexual contra criança em mais de uma plataforma ou rede social aumenta a pena em quanto?', 'Um terço.', `${ECA}, art. 241-A, § 3º (Lei 15.487/2026)`),
  c('009', 'leg.eca', 'Que pena tem adquirir, possuir, armazenar ou solicitar registro com violência sexual contra criança ou adolescente?', 'Reclusão de 3 a 6 anos e multa.', `${ECA}, art. 241-B (Lei 15.487/2026)`, 'Antes a pena era de 1 a 4 anos, e o verbo "solicitar" não aparecia.'),
  c('010', 'leg.eca', 'No art. 241-B, de quanto é a redução da pena quando a quantidade de material é pequena?', 'De um sexto a um terço.', `${ECA}, art. 241-B, § 1º (Lei 15.487/2026)`, 'Antes de 2026 a redução era maior, de até dois terços.'),
  c('011', 'leg.eca', 'Quem apenas acessa ou visualiza, por streaming ou internet, material de violência sexual contra criança comete crime?', 'Sim, com a pena do art. 241-B, se age para satisfazer a própria lascívia ou a de outra pessoa.', `${ECA}, art. 241-B, § 4º (Lei 15.487/2026)`),
  c('012', 'leg.eca', 'Simular, inclusive com inteligência artificial, a participação de criança em conteúdo de violência sexual tem que pena?', 'Reclusão de 3 a 5 anos e multa.', `${ECA}, art. 241-C (Lei 15.487/2026)`, 'Antes a pena era de 1 a 3 anos.'),
  c('013', 'leg.eca', 'Aliciar ou assediar para praticar ato libidinoso, no art. 241-D: a vítima é menor de que idade e qual a pena?', 'Menor de 14 anos; reclusão de 3 a 5 anos e multa, se o fato não for crime mais grave.', `${ECA}, art. 241-D (Lei 15.487/2026)`, 'Antes o texto falava em "criança" e a pena era de 1 a 3 anos.'),
  c('014', 'leg.eca', 'Imagem sexual de criança fictícia, gerada por inteligência artificial, entra no conceito de material de violência sexual do ECA?', 'Sim. O conceito abrange criança ou adolescente real ou fictício, inclusive em conteúdo gerado por inteligência artificial.', `${ECA}, art. 241-E (Lei 15.487/2026)`),
  c('015', 'leg.eca', 'A ronda virtual que coleta arquivos de violência sexual infantil em ambientes digitais públicos exige autorização judicial prévia?', 'Não. Dispensa autorização prévia e não é interceptação de comunicações nem infiltração policial.', `${ECA}, art. 190-F, § 4º (Lei 15.487/2026)`),
  c('016', 'leg.eca', 'Na ronda virtual, se a polícia requisitar dados sem ordem judicial por flagrante ou risco à criança, em quanto tempo comunica o juiz?', 'Em até 48 horas.', `${ECA}, art. 190-F, §§ 2º e 3º (Lei 15.487/2026)`, 'A requisição direta alcança registros de conexão e dados cadastrais.'),
  c('017', 'leg.eca', 'Nos crimes do ECA, usar proxy ou mascarar o endereço IP para dificultar a identificação aumenta a pena em quanto?', 'De um terço a dois terços.', `${ECA}, art. 226-A (Lei 15.487/2026)`, 'O uso lícito de ferramentas de privacidade não entra.'),
  c('018', 'leg.eca', 'Que documento as instituições que atendem crianças e recebem verba pública devem exigir dos colaboradores, e com que atualização?', 'Certidões de antecedentes criminais, atualizadas a cada 6 meses.', `${ECA}, art. 59-A (Lei 14.811/2024)`, 'Escolas, mesmo sem verba pública, também devem manter as certidões.'),
  c('019', 'leg.eca', 'Pai, mãe ou responsável que, de propósito, não comunica o desaparecimento da criança ou do adolescente responde a que pena?', 'Reclusão de 2 a 4 anos e multa.', `${ECA}, art. 244-C (Lei 14.811/2024)`),
  c('020', 'leg.eca', 'A notificação de desaparecimento de criança ou adolescente vai imediatamente para quais cadastros?', 'O de Pessoas Desaparecidas e o de Crianças e Adolescentes Desaparecidos, ambos nacionais.', `${ECA}, art. 208, § 3º (Lei 14.548/2023)`),
  c('021', 'leg.eca', 'Como o ECA trata o abandono afetivo?', 'Como conduta ilícita, sujeita a reparação de danos, sem prejuízo de outras sanções.', `${ECA}, art. 5º, parágrafo único (Lei 15.240/2025)`),
  c('022', 'leg.eca', 'Segundo o ECA, o que os pais devem prestar aos filhos por meio de convívio ou visitação periódica?', 'Assistência afetiva.', `${ECA}, art. 4º, §§ 2º e 3º (Lei 15.240/2025)`, 'Inclui orientação nas escolhas, apoio no sofrimento e presença quando pedida e possível.'),
  c('023', 'leg.eca', 'A negligência dos pais autoriza o juiz a afastar o agressor da moradia como medida cautelar?', 'Sim, assim como maus-tratos, opressão ou abuso sexual.', `${ECA}, art. 130 (Lei 15.240/2025)`, 'A negligência foi acrescentada em 2025.'),
  c('024', 'leg.eca', 'O ECA assegura acesso a programas de qual área da saúde, pelo SUS, para prevenir e tratar agravos?', 'Saúde mental.', `${ECA}, art. 11-A (Lei 15.413/2026)`),
  c('025', 'leg.eca', 'A criança tem direito de visitar a mãe ou o pai internados em instituição de saúde?', 'Sim, nos termos das normas regulamentadoras.', `${ECA}, art. 12, parágrafo único (Lei 14.950/2024)`),
  c('026', 'leg.eca', 'Que atendimento o poder público deve dar à criança e ao adolescente dependentes químicos?', 'Assistência integral e multiprofissional, além de campanhas de prevenção ao uso de drogas lícitas e ilícitas.', `${ECA}, art. 14-A (Lei 15.243/2025)`),
  c('027', 'leg.eca', 'Que direito a Lei 15.512/2026 acrescentou ao rol de prioridade absoluta do ECA?', 'O direito à natureza.', `${ECA}, art. 4º (Lei 15.512/2026)`),

  // Pessoa idosa e juventude
  c('028', 'leg.idoso', 'Que pena tem expor a perigo a saúde da pessoa idosa, submetendo-a a condições desumanas (art. 99, caput)?', 'Reclusão de 2 a 5 anos.', `${ID}, art. 99 (Lei 15.163/2025)`, 'Antes era detenção de 2 meses a 1 ano e multa.'),
  c('029', 'leg.idoso', 'No art. 99, se os maus-tratos à pessoa idosa resultam em lesão corporal grave, qual a pena?', 'Reclusão de 3 a 7 anos.', `${ID}, art. 99, § 1º (Lei 15.163/2025)`),
  c('052', 'leg.idoso', 'A Lei 9.099/1995 se aplica a um crime violento contra pessoa idosa previsto fora do Estatuto?', 'Não, qualquer que seja a pena prevista.', `${ID}, art. 94, parágrafo único (Lei 15.163/2025)`),
  c('030', 'leg.juventude', 'O que a Lei 15.178/2025 acrescentou às medidas de profissionalização do jovem?', 'Fomento a atividades do campo ligadas à cultura e ao turismo e formação de agentes culturais no campo.', `${JUV}, art. 15, VIII e IX (Lei 15.178/2025)`),

  // Maria da Penha
  c('031', 'leg.maria-penha', 'A partir de quê as medidas protetivas de urgência são concedidas em cognição sumária?', 'Do depoimento da ofendida à autoridade policial ou de suas alegações escritas.', `${MP}, art. 19, § 4º (Lei 14.550/2023)`, 'Podem ser negadas se a autoridade avaliar que não há risco.'),
  c('032', 'leg.maria-penha', 'A aplicação da Lei Maria da Penha depende da causa ou da motivação da violência?', 'Não. Vale para todas as situações do art. 5º, seja qual for a causa, a motivação ou a condição do ofensor ou da ofendida.', `${MP}, art. 40-A (Lei 14.550/2023)`),
  c('033', 'leg.maria-penha', 'Quando o juiz marca a audiência de retratação da representação?', 'Só se a vítima manifestar expressamente, por escrito ou oralmente, o desejo de se retratar, antes do recebimento da denúncia.', `${MP}, art. 16, parágrafo único (Lei 15.380/2026)`, 'A audiência confirma a retratação, não a representação.'),
  c('034', 'leg.maria-penha', 'Que riscos à mulher autorizam o afastamento imediato do agressor do lar?', 'Risco atual ou iminente à vida ou à integridade física, sexual, psicológica, moral ou patrimonial.', `${MP}, art. 12-C (Lei 15.411/2026)`, 'Sexual, moral e patrimonial foram acrescentados em 2026.'),
  c('035', 'leg.maria-penha', 'Que medida protetiva virou inciso do art. 22 em 2026, com alerta à vítima sobre a aproximação do agressor?', 'A monitoração eletrônica do agressor.', `${MP}, art. 22, VIII (Lei 15.383/2026)`),
  c('036', 'leg.maria-penha', 'Quando a monitoração eletrônica do agressor tem prioridade?', 'Quando houve descumprimento de medida protetiva anterior ou há risco iminente à integridade física ou psicológica da vítima.', `${MP}, art. 22, § 6º (Lei 15.383/2026)`),
  c('037', 'leg.maria-penha', 'Se o agressor monitorado rompe o perímetro de exclusão, quem recebe o alerta automático?', 'A vítima e a unidade policial mais próxima, ao mesmo tempo.', `${MP}, art. 22, § 8º (Lei 15.383/2026)`),
  c('038', 'leg.maria-penha', 'Violar a área de exclusão ou o dispositivo de monitoração aumenta a pena do descumprimento em quanto?', 'De um terço até a metade.', `${MP}, art. 24-A, § 4º (Lei 15.383/2026)`),
  c('039', 'leg.maria-penha', 'As medidas protetivas cíveis, como alimentos provisórios, exigem ação principal para serem executadas?', 'Não. Já são título executivo judicial.', `${MP}, art. 22, § 10 (Lei 15.412/2026)`),
  c('040', 'leg.maria-penha', 'A assistência à mulher em situação de violência doméstica é prioritária em quais dois sistemas?', 'No SUS e no Sistema Único de Segurança Pública (Susp).', `${MP}, art. 9º (Lei 14.887/2024)`),

  // Racismo
  c('041', 'leg.racismo', 'A injúria racial cometida por duas ou mais pessoas tem a pena aumentada em quanto?', 'De metade.', `${RAC}, art. 2º-A, parágrafo único (Lei 14.532/2023)`),
  c('042', 'leg.racismo', 'Na Lei de Racismo, que atitude o juiz deve considerar discriminatória contra pessoa ou grupo minoritário?', 'A que cause constrangimento, humilhação, vergonha, medo ou exposição indevida e que usualmente não se dispensaria a outros grupos em razão da cor, etnia, religião ou procedência.', `${RAC}, art. 20-C (Lei 14.532/2023)`),

  // Crimes hediondos
  c('043', 'leg.hediondos', 'Lesão corporal gravíssima contra policial, em razão da função, é crime hediondo? E contra a família do policial?', 'Sim. Vale também contra cônjuge, companheiro ou parente consanguíneo até o terceiro grau, em razão dessa condição.', `${HE}, art. 1º, I-A, a (Lei 15.159/2025)`, 'Vale para a lesão gravíssima e para a seguida de morte.'),
  c('044', 'leg.hediondos', 'Em que local a lesão gravíssima ou seguida de morte passou a ser hedionda em 2025?', 'Nas dependências de instituição de ensino.', `${HE}, art. 1º, I-A, c (Lei 15.159/2025)`),
  c('045', 'leg.hediondos', 'Possuir ou armazenar material de violência sexual contra criança (ECA, art. 241-B, caput) é crime hediondo?', 'Sim.', `${HE}, art. 1º, parágrafo único, VII (Lei 15.487/2026)`, 'Também há condutas dos arts. 240, 241, 241-A, 241-D e 244-A no rol.'),
  c('046', 'leg.hediondos', 'Simular criança em conteúdo sexual por montagem ou inteligência artificial (ECA, art. 241-C) está no rol dos hediondos?', 'Não. O art. 241-C ficou fora do rol.', `${HE}, art. 1º, parágrafo único, VII (Lei 15.487/2026)`),
  c('047', 'leg.hediondos', 'Crime do Código Penal Militar idêntico a um crime do art. 1º da Lei dos Crimes Hediondos também é hediondo?', 'Sim.', `${HE}, art. 1º, parágrafo único, VI (Lei 14.688/2023)`),

  // Drogas
  c('048', 'leg.drogas', 'No tráfico por organização criminosa ultraviolenta ou milícia, praticado com arma de fogo, que regra de concurso de crimes se aplica?', 'A do concurso material, ainda que a arma não esteja ligada diretamente ao comércio ilícito.', `${DR}, art. 40-A, parágrafo único (Lei 15.358/2026)`),
  c('049', 'leg.drogas', 'Na Lei de Drogas, para quais usuárias deve ser criada estratégia específica de assistência multiprofissional?', 'Mulheres usuárias e dependentes de álcool, em especial gestantes e puérperas.', `${DR}, art. 23, parágrafo único (Lei 15.281/2025)`),

  // Crimes ambientais
  c('050', 'leg.ambiental', 'Que pena tem fazer funcionar estabelecimento potencialmente poluidor sem licença ambiental?', 'Detenção de 6 meses a 2 anos, ou multa, ou ambas.', `${AMB}, art. 60 (Lei 15.190/2025)`, 'Antes era de 1 a 6 meses.'),
  c('051', 'leg.ambiental', 'O servidor que, por culpa, concede licença em desacordo com as normas ambientais comete o crime do art. 67?', 'Não. Hoje o art. 67 só tem a forma dolosa, com detenção de 1 a 3 anos e multa.', `${AMB}, art. 67 (Lei 15.190/2025)`, 'A Lei 15.190/2025 revogou a forma culposa.'),
];
