// Escreve data/provas.js com os links e gabaritos das provas antigas (sem copiar as questões,
// que são da banca). Fonte: pesquisa/03-gabaritos.json, fora do repositório.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origem = path.join(RAIZ, 'pesquisa', '03-gabaritos.json');

const provas = JSON.parse(fs.readFileSync(origem, 'utf8')).map((p) => {
  const questoes = p.questoes || [];
  return {
    id: p.id,
    ano: p.ano,
    banca: p.banca,
    cargo: p.cargo,
    aplicacao: p.aplicacao || null,
    definitivo: !!p.definitivo,
    observacao: p.observacao || '',
    prova_url: p.prova_url || null,
    gabarito_url: p.gabarito_url || null,
    fonte_oficial_url: p.fonte_oficial_url || null,
    gabarito: questoes.map((q) => (q.anulada ? null : q.gabarito)),
    // Disciplina de hoje a que a questão corresponde (null: fora do edital de 2026).
    disciplinas: questoes.map((q) => String(q.edital_2026 || '').split('.')[0] || null).map((d) => (d === 'null' ? null : d)),
    alertas: Object.fromEntries(questoes.filter((q) => q.alerta).map((q) => [q.n, q.alerta])),
  };
});

fs.writeFileSync(path.join(RAIZ, 'data', 'provas.js'),
  `// Gerado por scripts/gerar-provas.mjs. Não editar à mão.\nexport default ${JSON.stringify(provas, null, 1)};\n`);
console.log(provas.map((p) => `${p.ano}: ${p.gabarito.length} questões`).join(', '));
