// Monta o site publicável: só o que a página usa, com a versão carimbada e a lista do modo offline.
// Uso: node scripts/montar.mjs [pasta-de-destino]
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENTRADAS = ['index.html', 'manifest.webmanifest', 'icon.svg', 'icons', 'css', 'js', 'data'];
const TEXTO = new Set(['.html', '.js', '.css']);
const VERSIONADO = new Set(['.js', '.css']);

const listar = (rel) => (statSync(join(RAIZ, rel)).isDirectory()
  ? readdirSync(join(RAIZ, rel)).sort().flatMap((n) => listar(`${rel}/${n}`))
  : [rel]);

export function montar(destino = join(RAIZ, '_site')) {
  // O índice do conteúdo é refeito antes, para nenhum arquivo novo ficar de fora.
  execFileSync(process.execPath, [join(RAIZ, 'scripts', 'gerar-indice.mjs')], { stdio: 'ignore' });
  const arquivos = ENTRADAS.flatMap(listar);
  const sw = readFileSync(join(RAIZ, 'sw.js'), 'utf8');
  const soma = createHash('sha256').update(sw);
  for (const a of arquivos) soma.update(a).update(readFileSync(join(RAIZ, a)));
  const versao = soma.digest('hex').slice(0, 10);

  rmSync(destino, { recursive: true, force: true });
  for (const a of arquivos) {
    const alvo = join(destino, a);
    mkdirSync(dirname(alvo), { recursive: true });
    let dados = readFileSync(join(RAIZ, a));
    if (TEXTO.has(extname(a))) dados = dados.toString('utf8').replaceAll('?v=dev', `?v=${versao}`);
    writeFileSync(alvo, dados);
  }
  const guardar = arquivos.map((a) => (a === 'index.html' ? './' : VERSIONADO.has(extname(a)) ? `${a}?v=${versao}` : a));
  writeFileSync(join(destino, 'sw.js'), `self.ALVORADA = ${JSON.stringify({ versao, arquivos: guardar })};\n${sw}`);
  return { versao, arquivos: guardar, destino };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = montar(process.argv[2] ? resolve(process.argv[2]) : undefined);
  console.log(`versão ${r.versao}: ${r.arquivos.length} arquivos em ${r.destino}`);
}
