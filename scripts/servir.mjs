// Servidor local para testar o app: node scripts/servir.mjs [porta] [pasta]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png',
};

export function servir(porta = 8737, raiz = RAIZ) {
  const servidor = http.createServer((pedido, resposta) => {
    const caminho = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
    let arquivo = path.join(raiz, path.normalize(caminho));
    if (!arquivo.startsWith(raiz)) return resposta.writeHead(403).end();
    if (caminho.endsWith('/')) arquivo = path.join(arquivo, 'index.html');
    fs.readFile(arquivo, (erro, dados) => {
      if (erro) return resposta.writeHead(404).end('não encontrado');
      resposta.writeHead(200, { 'content-type': `${TIPOS[path.extname(arquivo)] || 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' });
      return resposta.end(dados);
    });
  });
  return new Promise((ok) => servidor.listen(porta, '127.0.0.1', () => ok(servidor)));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const porta = Number(process.argv[2]) || Number(process.env.PORT) || 8737;
  await servir(porta, process.argv[3] ? path.resolve(process.argv[3]) : RAIZ);
  console.log(`http://127.0.0.1:${porta}/`);
}
