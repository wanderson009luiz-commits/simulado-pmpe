// Gera os PNG do ícone a partir de icon.svg: node scripts/icones.mjs
import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { acharChromium } from './chromium.mjs';

const raiz = new URL('../', import.meta.url);
const svg = readFileSync(new URL('icon.svg', raiz), 'utf8');
// [arquivo, lado em px, fração ocupada pelo desenho]. O "maskable" deixa margem para o recorte do Android.
const alvos = [['icon-192.png', 192, 1], ['icon-512.png', 512, 1], ['icon-180.png', 180, 1], ['icon-maskable-512.png', 512, 0.8]];

mkdirSync(new URL('icons/', raiz), { recursive: true });
const navegador = await chromium.launch({ executablePath: acharChromium() });
try {
  for (const [arquivo, lado, fracao] of alvos) {
    const pagina = await navegador.newPage({ viewport: { width: lado, height: lado }, deviceScaleFactor: 1 });
    const desenho = Math.round(lado * fracao);
    await pagina.setContent(`<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#0F1B2D}body{display:grid;place-items:center;height:${lado}px}svg{display:block;width:${desenho}px;height:${desenho}px}</style>${svg}`);
    writeFileSync(new URL(`icons/${arquivo}`, raiz), await pagina.screenshot({ type: 'png' }));
    await pagina.close();
    console.log(`icons/${arquivo} ${lado}x${lado}`);
  }
} finally {
  await navegador.close();
}
