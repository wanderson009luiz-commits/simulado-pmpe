// Ponta a ponta no navegador: fluxos de estudo no celular, telas estreitas e o modo offline.
// Uso: node tests/e2e/run.mjs [pasta-de-prints]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { acharChromium } from '../../scripts/chromium.mjs';
import { servir } from '../../scripts/servir.mjs';
import { montar } from '../../scripts/montar.mjs';

const prints = path.resolve(process.argv[2] || 'e2e-prints');
fs.mkdirSync(prints, { recursive: true });

let passou = 0;
let falhou = 0;
const check = (ok, msg) => {
  if (ok) passou += 1;
  else falhou += 1;
  console.log(`  ${ok ? '✓' : '✗'} ${msg}`);
};

const servidor = await servir(0);
const base = `http://127.0.0.1:${servidor.address().port}/`;
const navegador = await chromium.launch({ executablePath: acharChromium() });

async function abrir(viewport) {
  const contexto = await navegador.newContext({ viewport, locale: 'pt-BR' });
  const pagina = await contexto.newPage();
  const problemas = [];
  pagina.on('console', (m) => { if (m.type() === 'error') problemas.push(`console: ${m.text()}`); });
  pagina.on('pageerror', (e) => problemas.push(`erro: ${e.message}`));
  pagina.on('response', (r) => { if (r.status() >= 400) problemas.push(`${r.status()} ${r.url()}`); });
  return { contexto, pagina, problemas };
}

const botao = (pagina, nome) => pagina.getByRole('button', { name: nome, exact: true });
const titulo = (pagina) => pagina.locator('main h1').first().textContent();
const rota = (pagina) => pagina.evaluate(() => location.hash);
const salvo = (pagina) => pagina.evaluate(() => JSON.parse(localStorage.getItem('alvorada.v1')));
const semRolagemLateral = (pagina) => pagina.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const foto = (pagina, nome) => pagina.screenshot({ path: path.join(prints, `${nome}.png`) });
const semErro = (problemas, onde) => check(!problemas.length, `${onde}: sem erro no console ${problemas.slice(0, 3).join(' | ')}`);

async function ir(pagina, hash) {
  await pagina.goto(`${base}#/${hash}`);
  await pagina.waitForSelector('main h1', { timeout: 20000 });
}

console.log('Celular: diagnóstico, voltar e treino');
{
  const { contexto, pagina, problemas } = await abrir({ width: 390, height: 844 });
  await ir(pagina, 'hoje');
  check((await titulo(pagina)) === 'Hoje', 'abre em Hoje');
  check(await pagina.getByRole('heading', { name: 'Diagnóstico' }).isVisible(), 'a primeira missão é o diagnóstico');
  await foto(pagina, 'hoje-inicio');
  await botao(pagina, 'Começar').click();
  await pagina.locator('.bloco.destacado button').click();
  await pagina.waitForSelector('.prova .alternativas button');
  check((await rota(pagina)) === '#/prova', 'o diagnóstico abre a prova');
  check((await pagina.locator('.grade button').count()) === 60, 'a prova tem 60 questões');

  // Marcar uma resposta não pode mexer na rolagem. dispatchEvent não rola a página sozinho.
  const antes = await pagina.evaluate(() => { window.scrollTo(0, 220); return window.scrollY; });
  await pagina.locator('.prova .alternativas button').last().dispatchEvent('click');
  const depois = await pagina.evaluate(() => window.scrollY);
  check(antes > 0 && Math.abs(antes - depois) < 2, `marcar não pula a tela (${antes} e ${depois})`);
  await foto(pagina, 'prova');

  for (let i = 0; i < 35; i++) {
    await pagina.keyboard.press('ArrowRight');
    await pagina.keyboard.press('a');
  }
  await botao(pagina, 'Entregar').click();
  await botao(pagina, 'Sim, entregar').click();
  await pagina.waitForSelector('main .destaque');
  check((await titulo(pagina)) === 'Resultado', 'entrega e mostra o resultado');
  check((await pagina.locator('.disciplinas li').count()) === 6, 'resultado nas 6 disciplinas');
  await foto(pagina, 'resultado');

  await pagina.goBack();
  await pagina.waitForTimeout(300);
  check((await rota(pagina)) !== '#/prova' && !(await pagina.getByText('Em andamento').count()), 'voltar não reabre a prova entregue');

  await ir(pagina, 'hoje');
  check((await pagina.locator('.blocos li').count()) > 1, 'depois do diagnóstico a missão ganha blocos');
  await foto(pagina, 'hoje-depois');

  await ir(pagina, 'treinar');
  await botao(pagina, 'Misturado 20').click();
  await pagina.waitForSelector('.questao .alternativas button');
  await pagina.locator('.questao .alternativas button').first().click();
  await pagina.keyboard.press('Enter');
  check(await pagina.locator('.veredito').isVisible(), 'o treino corrige na hora');
  check((await pagina.locator('.alternativa.certa').count()) === 1, 'mostra uma alternativa certa');
  await foto(pagina, 'treino-corrigido');
  const respondidas = (await salvo(pagina)).respostas.length;
  await pagina.reload();
  await pagina.waitForSelector('.veredito');
  check((await salvo(pagina)).respostas.length === respondidas, 'recarregar não responde de novo');

  semErro(problemas, 'fluxo de estudo');
  await contexto.close();
}

console.log('Celular: redação, teste físico, provas e ajustes');
{
  const { contexto, pagina, problemas } = await abrir({ width: 390, height: 844 });
  await ir(pagina, 'redacao');
  await botao(pagina, 'Escrever').first().click();
  await pagina.locator('textarea').fill(Array.from({ length: 16 }, () => 'Frase de teste com tamanho parecido ao de uma linha da folha oficial.').join('\n'));
  await botao(pagina, 'Terminei: avaliar').click();
  for (const s of await pagina.locator('fieldset select').all()) await s.selectOption('2');
  await botao(pagina, 'Calcular e guardar a nota').click();
  check((await salvo(pagina)).redacoes.at(-1)?.total === 40, 'guarda a nota da redação (40 com tudo certo)');
  await foto(pagina, 'redacao');

  await ir(pagina, 'taf');
  await botao(pagina, 'Feminino').click();
  await pagina.locator('input[type=text]').first().fill('0');
  await botao(pagina, 'Salvar marcas').click();
  check((await pagina.locator('table tbody tr').first().textContent()).includes('parado'), 'zero segundo de barra é nível parado');
  await foto(pagina, 'taf');

  await ir(pagina, 'provas');
  await pagina.locator('.blocos a').first().click();
  await pagina.locator('.gabarito li').first().locator('button').first().click();
  await botao(pagina, 'Corrigir').click();
  check(/\d+ de \d+/.test(await pagina.locator('main .destaque').textContent()), 'corrige a prova antiga');

  await ir(pagina, 'ajustes');
  await pagina.locator('input[type=date]').fill('2027-03-07');
  await pagina.locator('input[type=date]').dispatchEvent('change');
  await ir(pagina, 'hoje');
  check((await pagina.getByText('07/03/2027').count()) > 0, 'a nova data da prova vale em Hoje');

  semErro(problemas, 'outras telas');
  await contexto.close();
}

console.log('Todas as telas, sem rolagem lateral');
for (const [largura, altura] of [[320, 640], [1366, 900]]) {
  const { contexto, pagina, problemas } = await abrir({ width: largura, height: altura });
  const largas = [];
  for (const r of ['hoje', 'treinar', 'simulado', 'painel', 'mais', 'ajustes', 'resumos', 'redacao', 'provas', 'taf', 'edital']) {
    await ir(pagina, r);
    if (!(await semRolagemLateral(pagina))) largas.push(r);
  }
  await foto(pagina, `edital-${largura}`);
  await ir(pagina, 'resumos');
  await pagina.locator('main a[href^="#/resumo/"]').first().click();
  await pagina.waitForSelector('main h1');
  if (!(await semRolagemLateral(pagina))) largas.push('resumo');
  check(!largas.length, `${largura} px: nada estoura a largura ${largas.join(', ')}`);
  semErro(problemas, `${largura} px`);
  await contexto.close();
}
servidor.close();
servidor.closeAllConnections();

console.log('Site montado: sem rede e atualização pela metade');
{
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'alvorada-site-'));
  const { versao, arquivos } = montar(pasta);
  let site = await servir(0, pasta);
  const porta = site.address().port;
  const endereco = `http://127.0.0.1:${porta}/`;
  const desligar = () => new Promise((ok) => { site.close(ok); site.closeAllConnections(); });
  const ligar = async () => { site = await servir(porta, pasta); };
  const { contexto, pagina } = await abrir({ width: 390, height: 844 });
  const atualizar = () => pagina.evaluate(async () => {
    const registro = await navigator.serviceWorker.getRegistration();
    await registro.update();
    const novo = registro.installing || registro.waiting;
    if (!novo) return 'nada';
    if (novo.state !== 'installing') return novo.state;
    return new Promise((ok) => novo.addEventListener('statechange', () => ok(novo.state), { once: true }));
  });
  const trocarSw = (v, lista) => {
    const corpo = fs.readFileSync(path.join(pasta, 'sw.js'), 'utf8').replace(/^self\.ALVORADA = .*\n/, '');
    fs.writeFileSync(path.join(pasta, 'sw.js'), `self.ALVORADA = ${JSON.stringify({ versao: v, arquivos: lista })};\n${corpo}`);
  };
  const guardados = (p, nome) => p.evaluate(async (n) => (await (await caches.open(n)).keys()).length, nome);

  await pagina.goto(endereco);
  await pagina.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 30000 });
  await pagina.evaluate(() => caches.open('torque-teste')); // cache de outro app na mesma origem
  check((await guardados(pagina, `alvorada-${versao}`)) === arquivos.length, `guardou os ${arquivos.length} arquivos`);

  await desligar();
  await pagina.reload();
  await pagina.waitForSelector('main h1', { timeout: 15000 });
  check((await titulo(pagina)) === 'Hoje', 'abre sem rede');
  await pagina.goto(`${endereco}#/resumos`);
  await pagina.waitForSelector('main h1');
  check((await pagina.locator('main a[href^="#/resumo/"]').count()) > 0, 'o conteúdo vem sem rede');

  await ligar();
  trocarSw('quebrada', [...arquivos, 'js/nao-existe.js']);
  check((await atualizar()) === 'redundant', 'versão com arquivo faltando é recusada');
  check((await guardados(pagina, `alvorada-${versao}`)) === arquivos.length, 'a versão anterior continua inteira');
  await desligar();
  await pagina.reload();
  await pagina.waitForSelector('main h1', { timeout: 15000 });
  check((await titulo(pagina)) === 'Resumos', 'continua abrindo sem rede depois da falha');

  await ligar();
  trocarSw('boa', arquivos);
  check(['installed', 'activated'].includes(await atualizar()), 'versão boa instala');
  await pagina.close();
  const nova = await contexto.newPage();
  await nova.goto(endereco);
  await nova.waitForFunction(async () => !(await caches.keys()).some((k) => k.startsWith('alvorada-') && k !== 'alvorada-boa'), null, { timeout: 15000 });
  const sobraram = await nova.evaluate(() => caches.keys().then((k) => k.sort()));
  check(sobraram.join() === 'alvorada-boa,torque-teste', `apaga só o cache antigo dele (${sobraram.join(', ')})`);
  await contexto.close();
  await desligar();
  fs.rmSync(pasta, { recursive: true, force: true });
}

await navegador.close();
console.log(`\n${passou} passaram, ${falhou} falharam`);
process.exit(falhou ? 1 : 0);
