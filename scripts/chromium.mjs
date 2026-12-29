// Acha o navegador para testes e ícones: PW_CHROMIUM, ou o headless shell mais novo do Playwright
// (neste PC o chrome.exe completo não inicia, o headless shell funciona). Sem nenhum, o Playwright decide.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function acharChromium() {
  if (process.env.PW_CHROMIUM) return process.env.PW_CHROMIUM;
  const base = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'ms-playwright') : null;
  if (base && existsSync(base)) {
    const pastas = readdirSync(base)
      .filter((nome) => /^chromium_headless_shell-\d+$/.test(nome))
      .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const pasta of pastas) {
      const exe = join(base, pasta, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
      if (existsSync(exe)) return exe;
    }
  }
  return undefined;
}
