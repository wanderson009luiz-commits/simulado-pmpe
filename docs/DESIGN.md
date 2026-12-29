# Alvorada: simulado para soldado da PM-PE (desenho)

Data: 29/12/2026. Nome provisório. App não oficial, sem vínculo com a PMPE nem com a banca.

## Intenção

Um app que funcione como treinador: decide o que estudar hoje, cobra, corrige, faz voltar no que foi esquecido e mostra, sem enfeite, o quanto falta para a nota de aprovação. A pessoa tem pouco tempo até a prova.

**Objetivos:** maximizar a nota na prova objetiva e na redação; preparar o teste físico e as demais fases; funcionar no celular, sem internet, sem conta e sem custo.

**Fora do escopo:** servidor, login, sincronização entre aparelhos, correção automática da redação.

**Seria um fracasso:** gabarito errado; questão copiada de banca; número de "prontidão" que engane; app que trave com milhares de questões; perder o histórico.

## Restrições

- Questões originais no estilo da banca. Provas reais entram só como link para o PDF oficial mais o gabarito (letras), para corrigir o cartão-resposta.
- Repositório próprio. A origem `github.io` é dividida com outros apps: chaves `alvorada.*`, caches `alvorada-*`, service worker no escopo `/simulado-pmpe/`.
- JavaScript puro, sem etapa de build, CSP estrita (mesmo padrão do Torque).
- Nenhum dado pessoal no repositório.

## Caminhos considerados

| Caminho | Ganha | Perde |
|---|---|---|
| Crescer o Torque e virar "multi-concurso" | reaproveita tudo | arrisca quebrar o app que já está em uso; mistura dois públicos |
| **App novo, reaproveitando peças do Torque** (escolhido) | arquitetura feita para milhares de questões e plano diário | mais código novo |
| App com servidor (sincronização, correção por IA) | sincroniza e corrige redação | exige conta, chave e custo; mais pontos de falha; semanas a mais |

## Peças

1. **Configuração do concurso** (`data/concurso.js`): disciplinas, número de questões, valor, mínimos, data, duração, redação, TAF. Trocar de edital é trocar este arquivo.
2. **Banco** (`data/q/*.js`), carregado por disciplina: formato em `docs/FORMATO.md`.
3. **Geradores** de Raciocínio Lógico e Matemática: enunciado e resposta calculados, sem erro de gabarito.
4. **Memória** (FSRS): cada questão e cartão tem estabilidade, dificuldade e data de volta. A marcação "certeza / dúvida / chute" vira a nota da revisão. Nada é agendado para depois da prova.
5. **Missão do dia:** revisões vencidas, depois assunto novo nos pontos de maior ganho esperado (peso no edital × chance de errar na data da prova), depois treino misturado e caderno de erros. Redação e simulado entram por semana.
6. **Diagnóstico** inicial proporcional ao edital.
7. **Simulado oficial:** mesma estrutura e tempo da prova, sem correção até o fim, com regra de eliminação.
8. **Prova real:** link do PDF oficial + cartão-resposta no app + correção por disciplina.
9. **Lei seca** em cartões com lacuna; **resumos** curtos com perguntas; **ouvir** (voz do próprio aparelho).
10. **Redação:** temas, cronômetro, roteiro, autocorreção pela rubrica e pedido de correção para copiar e colar num assistente.
11. **TAF:** plano por nível, registro de treino e comparação com o índice exigido.
12. **Painel:** nota prevista por disciplina, calibração (certeza × acerto), sequência de dias, pontos fracos.
13. **Cópia de segurança:** exportar e importar o progresso; agenda `.ics` com os blocos de estudo.

## Marcos (cada um utilizável)

- **M1:** diagnóstico, missão do dia, treino, revisões, simulado, caderno de erros, primeira leva do banco.
- **M2:** banco completo revisado às cegas, lei seca, resumos com áudio, redação, TAF.
- **M3:** provas reais, calibração, prontidão, acabamento.

## Qualidade

- Testes de formato e de distribuição do banco (posição e tamanho da alternativa certa, comentário em toda errada, cobertura por assunto).
- Revisão às cegas: outro agente resolve sem ver o gabarito; toda divergência é analisada.
- Questão de lei cita o artigo, conferido no texto oficial.
- Testes de navegador nos fluxos, console limpo, funcionamento sem internet.

## Em aberto

- A pessoa está inscrita no edital vigente? Muda a data alvo, não o conteúdo.
- Publicação em repositório público novo: pedir autorização antes.
