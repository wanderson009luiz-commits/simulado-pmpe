# Formato do banco (para quem redige ou revisa)

Cada arquivo de `data/q/` é um módulo ES com uma lista:

```js
export default [
  {
    id: 'dco-fundamentais-001',   // disciplina-assunto-número, único e estável
    t: 'dco.fundamentais',        // chave do assunto em data/topicos.js
    d: 2,                         // 1 fácil, 2 média, 3 difícil
    c: 'Texto de apoio ou situação (opcional, original).',
    q: 'Comando da questão.\nI. ...\nII. ...',
    o: ['certa', 'errada 1', 'errada 2', 'errada 3', 'errada 4'],
    w: ['por que a errada 1 está errada', 'errada 2', 'errada 3', 'errada 4'],
    e: 'Por que a certa está certa, com um jeito de lembrar.',
    f: 'CF, art. 5º, XI',          // fonte conferida (obrigatória em Direito e legislação)
  },
];
```

- `o[0]` é sempre a correta. O app embaralha na hora de mostrar.
- `w` acompanha `o[1..]` na mesma ordem. Toda errada tem comentário.
- Quebra de linha em `q` e `c` aparece na tela. Sem HTML.

## Arquivos

- Questões: `data/q/<código>-1.js`, `-2.js`, ... com no máximo 35 questões cada.
- Cartões: `data/c/<código>.js`. Resumos: `data/r/<código>.js`.
- Texto de apoio usado em várias questões: declare `const T1 = \`...\`;` no topo do arquivo e use `c: T1`.

## Cartões (memorização: lei seca, datas, atalhos, conceitos)

```js
export default [
  {
    id: 'c-leg-abuso-001',        // começa com "c-"
    t: 'leg.abuso',
    p: 'Pergunta curta ou frase com lacuna: a divergência na interpretação de lei ____ abuso de autoridade.',
    r: 'não configura',
    e: 'Contexto ou pegadinha (opcional).',
    f: 'Lei 13.869/2019, art. 1º, § 2º', // obrigatória em Direito e legislação
  },
];
```

## Resumos (um por assunto)

```js
export default {
  'leg.abuso': {
    titulo: 'Abuso de autoridade',
    ideias: ['O que precisa saber, uma ideia por frase.', '...'], // 4 a 12
    pegadinhas: ['O que a banca troca.'],
    memoria: 'Mnemônico ou imagem (opcional).',
    fontes: ['Lei 13.869/2019'],
  },
};
```

## Conferência automática

```
node scripts/conferir.mjs data/q/<código>-1.js data/c/<código>.js data/r/<código>.js
```

Só está pronto quando sair "sem problemas".

## Legislação

Vale a redação em vigor em **29/09/2026** (item 1.4.2 do edital). Mudança posterior não entra.

## Regras de qualidade

1. Questão original. Nunca copiar nem parafrasear de perto questão de banca, curso ou apostila.
2. Uma, e só uma, alternativa defensável. Se um candidato bom puder discutir o gabarito, reescrever.
3. Fato conferido em fonte primária. Direito e legislação: texto oficial em vigor em 29/09/2026 (planalto.gov.br, legis.alepe.pe.gov.br); o compilado de hoje já traz mudanças posteriores, que não entram. Nada de memória para artigo, prazo, pena ou quórum.
4. Distratores plausíveis, feitos de erros reais (trocar competência, prazo, exceção pela regra, "sempre/nunca").
5. A certa não pode se denunciar pelo tamanho: em um arquivo, ela deve ser a mais longa em no máximo 30% das questões e a mais curta em pelo menos 10%.
6. Proibido "todas as anteriores", "nenhuma das anteriores" e referência a letra (A, B...), porque a ordem muda. Itens I, II, III podem.
7. Comando negativo só quando o estilo da banca pede, com a palavra em maiúsculas (INCORRETA, NÃO).
8. Comentários curtos e úteis: dizem o erro, não repetem a alternativa.
9. Dificuldade do arquivo: perto de 25% fáceis, 55% médias, 20% difíceis.
10. Português do Brasil, sem gíria, sem travessão no meio de frase.
