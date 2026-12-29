// Escreve data/indice.js com os arquivos de conteúdo que existem. Rodar depois de mexer em data/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const listar = (pasta) => {
  const dir = path.join(RAIZ, 'data', pasta);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort() : [];
};
const EXTRAS = ['redacao', 'taf', 'edital', 'novidades', 'provas'];

export function indice() {
  const extras = EXTRAS.filter((x) => fs.existsSync(path.join(RAIZ, 'data', `${x}.js`)));
  const lista = (nome, itens) => `export const ${nome} = ${JSON.stringify(itens)};\n`;
  return '// Gerado por scripts/gerar-indice.mjs. Não editar à mão.\n'
    + lista('QUESTOES', listar('q')) + lista('CARTOES', listar('c')) + lista('RESUMOS', listar('r')) + lista('EXTRAS', extras);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(RAIZ, 'data', 'indice.js'), indice());
  console.log(indice());
}
