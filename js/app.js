// Liga tudo: carrega o banco e o progresso, e troca de tela conforme o endereço (#/rota/argumento).
import { carregarBanco } from './banco.js?v=dev';
import { carregar, salvar as gravar } from './estado.js?v=dev';
import { h } from './ui.js?v=dev';
import { telaHoje } from './telas/hoje.js?v=dev';
import { telaTreinar } from './telas/treinar.js?v=dev';
import { telaSessao } from './telas/sessao.js?v=dev';
import { telaSimulado, telaProva, telaResultado, corrigirVencidos } from './telas/simulado.js?v=dev';
import { telaPainel } from './telas/painel.js?v=dev';
import { telaMais, telaAjustes } from './telas/mais.js?v=dev';
import { telaResumos, telaResumo } from './telas/resumo.js?v=dev';
import { telaRedacao } from './telas/redacao.js?v=dev';
import { telaTaf } from './telas/taf.js?v=dev';
import { telaProvas } from './telas/provas.js?v=dev';
import { telaEdital } from './telas/edital.js?v=dev';

const ROTAS = {
  hoje: telaHoje,
  treinar: telaTreinar,
  sessao: telaSessao,
  simulado: telaSimulado,
  prova: telaProva,
  resultado: telaResultado,
  painel: telaPainel,
  mais: telaMais,
  ajustes: telaAjustes,
  resumos: telaResumos,
  resumo: telaResumo,
  redacao: telaRedacao,
  taf: telaTaf,
  provas: telaProvas,
  edital: telaEdital,
};
// Telas que não têm item próprio no menu acendem o "pai".
const MENU = {
  sessao: 'treinar', prova: 'simulado', resultado: 'simulado', ajustes: 'mais', resumos: 'mais', resumo: 'mais',
  redacao: 'mais', taf: 'mais', provas: 'mais', edital: 'mais',
};

const main = document.getElementById('tela');
const aviso = document.getElementById('aviso');
let atual = null;

function avisar(texto) {
  aviso.textContent = texto;
  aviso.hidden = !texto;
}

const estado = carregar();

const ctx = {
  estado,
  banco: null,
  salvar() {
    if (!gravar(estado)) avisar('O aparelho não deixou salvar o progresso. Libere espaço ou saia do modo anônimo.');
  },
  ir(rota) {
    if (location.hash === `#/${rota}`) mostrar();
    else location.hash = `#/${rota}`;
  },
  // Redirecionamento não entra no histórico, para o botão voltar não ficar preso.
  trocar(rota) {
    location.replace(`#/${rota}`);
  },
  redesenhar: () => mostrar({ manterRolagem: true }),
  avisar,
  aplicarTema() {
    document.documentElement.dataset.tema = estado.perfil.tema || '';
  },
  iniciarSessao({ titulo, ids, modo = 't', voltar = 'hoje' }) {
    if (!ids.length) return avisar('Ainda não há questões para isto.');
    estado.sessao = { sid: Math.random().toString(36).slice(2, 8), titulo, ids, pos: 0, respostas: {}, modo, voltar };
    this.salvar();
    this.ir('sessao');
  },
};

function mostrar({ manterRolagem = false } = {}) {
  const [rota = 'hoje', ...resto] = location.hash.replace(/^#\/?/, '').split('/');
  const tela = ROTAS[rota];
  if (!tela) return ctx.trocar('hoje');
  atual?.sair?.();
  atual = null;
  const rolagem = window.scrollY;
  const nova = tela(ctx, decodeURIComponent(resto.join('/')));
  if (!nova) return; // a própria tela redirecionou
  atual = nova;
  main.replaceChildren(nova.no);
  for (const a of document.querySelectorAll('[data-rota]')) {
    if (a.dataset.rota === (MENU[rota] || rota)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (manterRolagem) window.scrollTo(0, rolagem);
  else {
    window.scrollTo(0, 0);
    main.querySelector('h1')?.focus({ preventScroll: true });
  }
}

document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest?.('input, textarea, select')) return;
  atual?.teclas?.(e);
});

window.addEventListener('hashchange', () => {
  avisar('');
  mostrar();
});

async function iniciar() {
  ctx.aplicarTema();
  ctx.banco = await carregarBanco();
  corrigirVencidos(ctx);
  if (ctx.banco.falhas.length) avisar(`${ctx.banco.falhas.length} arquivo(s) de conteúdo não carregaram.`);
  mostrar();
  if ('serviceWorker' in navigator && !import.meta.url.includes('v=dev')) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  }
}

iniciar().catch((erro) => {
  main.replaceChildren(h('p', { class: 'vazio' }, `Não consegui abrir o app: ${erro.message}`));
});
