// Ponto de entrada: carrega os dados, escolhe a casca do modo (Clássico ou
// Trilha Quest), aplica idioma/tema e cuida das rotas.

import { atualizar, carregar, definirErroSalvar, falhaNaCarga, gravarLocal, lerLocal, obter } from './core/armazem.js';
import { idiomaDe, t } from './core/i18n.js';
import { aguaDoDia, boostAtivo, streakAtual } from './logic/aventura.js';
import { deveLembrar } from './logic/pausas.js';
import { bipe, manterTelaLigada } from './ui/som.js';
import { iniciarTatil } from './ui/tatil.js';
import { iniciarAquecimentoVoz, pararFala } from './ui/voz.js';
import { toast } from './ui/componentes.js';
import { h } from './ui/dom.js';
import { chamaSvg, gemaSvg, gotaSvg } from './ui/efeitos.js';
import { icone } from './ui/icones.js';
import { escutarInstalacao } from './ui/instalar.js';
import { aplicarTema, atualizarCorBarra, observarTemaDoSistema } from './ui/tema.js';
import telaAventuraAvatar from './views/aventura/avatar.js';
import telaAventuraLoja from './views/aventura/loja.js';
import telaAventuraMissoes from './views/aventura/missoes.js';
import telaAventuraPerfil from './views/aventura/perfil.js';
import telaAventuraTrilha from './views/aventura/trilha.js';
import telaBoasVindas from './views/boasvindas.js';
import telaCaminhada from './views/caminhada.js';
import telaConfig from './views/config.js';
import telaHoje from './views/hoje.js';
import telaMais from './views/mais.js';
import telaMissao from './views/missao.js';
import telaNutricao from './views/nutricao.js';
import telaPausa from './views/pausa.js';
import telaProgresso from './views/progresso.js';
import telaTestes from './views/testes.js';
import telaTreino from './views/treino.js';
import telaTrilha from './views/trilha.js';

const ROTAS_CLASSICO = {
  hoje: telaHoje,
  trilha: telaTrilha,
  treino: telaTreino,
  missao: telaMissao,
  caminhada: telaCaminhada,
  pausa: telaPausa,
  progresso: telaProgresso,
  nutricao: telaNutricao,
  mais: telaMais,
  conquistas: telaMais,
  historico: telaMais,
  biblioteca: telaMais,
  guia: telaMais,
  testes: telaTestes,
  teste: telaTestes,
  config: telaConfig,
  'boas-vindas': telaBoasVindas,
  missoes: telaAventuraMissoes,
  avatar: telaAventuraAvatar,
  loja: telaAventuraLoja,
  perfil: telaAventuraPerfil,
};

const ABAS_CLASSICO = [
  { id: 'hoje', chave: 'nav_hoje', icone: 'inicio' },
  { id: 'trilha', chave: 'nav_trilha', icone: 'trilha' },
  { id: 'progresso', chave: 'nav_progresso', icone: 'progresso' },
  { id: 'nutricao', chave: 'nav_nutricao', icone: 'nutricao' },
  { id: 'mais', chave: 'nav_mais', icone: 'mais' },
];

const ABAS_AVENTURA = [
  { id: 'trilha', href: '#/hoje', chave: 'nav_trilha', icone: 'trilha' },
  { id: 'missoes', href: '#/missoes', chave: 'nav_missoes', icone: 'alvo' },
  { id: 'avatar', href: '#/avatar', chave: 'nav_avatar', icone: 'coracao' },
  { id: 'loja', href: '#/loja', chave: 'nav_loja', icone: 'estrela' },
  { id: 'perfil', href: '#/perfil', chave: 'nav_perfil', icone: 'mais' },
];

const app = document.getElementById('app');
const barraTopo = h('header', { class: 'barra-topo', hidden: true });
const hudAventura = h('header', { class: 'tq-hud', hidden: true });
const principal = document.getElementById('conteudo');
const abas = h('nav', { class: 'abas', 'aria-label': 'Navegação principal' });
app.prepend(barraTopo, hudAventura);
app.append(abas);

let atual = null;

function lerRota() {
  const partes = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  return { rota: partes[0] || 'hoje', params: partes.slice(1) };
}

function telaErro(erro) {
  console.error(erro);
  return {
    titulo: 'Erro',
    conteudo: h(
      'div',
      { class: 'pilha' },
      h('h1', null, 'Algo deu errado nesta tela'),
      h('p', { class: 'texto-2' }, 'Seus dados continuam salvos. Tente voltar para o início.'),
      h('pre', { class: 'erro-detalhe' }, String(erro?.message || erro)),
      h('a', { href: '#/hoje', class: 'btn btn-primario' }, 'Ir para o início'),
    ),
  };
}

function navegar(href) {
  if (location.hash === href) mostrar();
  else location.hash = href;
}

function renderNav(e, abaAtiva, telaCheia) {
  const lang = idiomaDe(e);
  const aventura = e.config.modo === 'aventura';
  abas.hidden = Boolean(telaCheia);
  if (telaCheia) return;

  const lista = aventura ? ABAS_AVENTURA : ABAS_CLASSICO;
  const itens = lista.map((a) =>
    h(
      'a',
      {
        href: a.href || `#/${a.id}`,
        class: 'aba',
        dataset: { aba: a.id },
        'aria-current': a.id === abaAtiva ? 'page' : null,
      },
      h('span', { class: 'aba-icone' }, icone(a.icone, { tamanho: 22 })),
      h('span', null, t(a.chave, null, lang)),
    ),
  );
  const marca = aventura ? h('a', { href: '#/hoje', class: 'tq-rail-marca' }, gemaSvg(26), h('span', null, 'Trilha Quest')) : null;
  abas.replaceChildren(h('div', { class: 'abas-lista' }, marca, ...itens));
}

function renderHudAventura(e, telaCheia) {
  const aventura = e.config.modo === 'aventura';
  hudAventura.hidden = !aventura || Boolean(telaCheia);
  if (hudAventura.hidden) return;
  const seq = streakAtual(e);
  const ag = aguaDoDia(e);
  const boost = boostAtivo(e);
  const lang = idiomaDe(e);
  const vozLigada = e.config.vozCoaches !== false;
  const btnVoz = h(
    'button',
    {
      type: 'button',
      class: `tq-voz-hud-btn ${vozLigada ? '' : 'mudo'}`.trim(),
      'aria-label': t(vozLigada ? 'voz_silenciar' : 'voz_ligar', null, lang),
      title: t(vozLigada ? 'voz_silenciar' : 'voz_ligar', null, lang),
      dataset: { som: vozLigada ? 'toggleOff' : 'toggleOn' },
      onClick: () => {
        const novo = !vozLigada;
        atualizar((st) => {
          st.config.vozCoaches = novo;
        });
        if (!novo) pararFala();
        renderHudAventura(obter(), telaCheia);
      },
    },
    icone(vozLigada ? 'som' : 'somOff', { tamanho: 18 }),
  );
  hudAventura.replaceChildren(
    h('a', { href: '#/hoje', class: 'tq-hud-marca' }, 'Trilha'),
    h(
      'div',
      { class: 'tq-hud-stats' },
      h('a', { href: '#/missoes', class: `tq-hud-item chama ${seq.dias === 0 ? 'apagada' : ''}`.trim() }, chamaSvg(20, { apagada: seq.dias === 0, gelo: seq.protegidoHoje }), h('span', { class: 'tq-mono' }, String(seq.dias))),
      h('a', { href: '#/missoes', class: 'tq-hud-item agua' }, gotaSvg(19), h('span', { class: 'tq-mono' }, `${Math.round(ag.fracao * 100)}%`)),
      h('a', { href: '#/loja', class: 'tq-hud-item gema' }, gemaSvg(19), h('span', { class: 'tq-mono' }, String(e.aventura.cristais))),
      boost ? h('span', { class: 'tq-hud-boost' }, '2×') : null,
      btnVoz,
    ),
  );
}

function mostrar({ manterRolagem = false } = {}) {
  const e = obter();
  const modo = e.config.modo === 'aventura' ? 'aventura' : 'classico';
  const lang = idiomaDe(e);
  document.documentElement.dataset.mode = modo;
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  atualizarCorBarra();

  const { rota, params } = lerRota();
  if (!e.onboardingFeito && rota !== 'boas-vindas') {
    location.replace('#/boas-vindas');
    return;
  }
  if (e.onboardingFeito && rota === 'boas-vindas') {
    location.replace('#/hoje');
    return;
  }

  const rolagem = manterRolagem ? window.scrollY : 0;
  const mesmaRota = atual?.rota === rota && atual?.chave === location.hash;
  try {
    atual?.tela?.aoSair?.();
  } catch (err) {
    console.error(err);
  }
  if (!mesmaRota) pararFala();

  const ctx = { rota, params, navegar, redesenhar: () => mostrar({ manterRolagem: true }) };
  let handler = ROTAS_CLASSICO[rota] || telaHoje;
  if (modo === 'aventura' && (rota === 'hoje' || (rota === 'trilha' && params.length === 0))) {
    handler = telaAventuraTrilha;
  }

  let tela;
  try {
    tela = handler(ctx);
  } catch (err) {
    tela = telaErro(err);
  }
  atual = { rota, chave: location.hash, tela };

  document.title = `${tela.titulo} · Trilha`;
  app.classList.toggle('tela-cheia', Boolean(tela.telaCheia));

  renderHudAventura(e, tela.telaCheia);
  renderNav(e, tela.aba, tela.telaCheia);

  barraTopo.replaceChildren();
  barraTopo.hidden = !tela.voltar;
  if (tela.voltar) {
    barraTopo.append(h('a', { href: tela.voltar, class: 'btn btn-fantasma voltar' }, icone('esquerda', { tamanho: 20 }), h('span', null, t('voltar', null, lang))));
  }

  principal.replaceChildren(tela.conteudo);
  window.scrollTo(0, rolagem);
  if (!manterRolagem && !mesmaRota) principal.focus({ preventScroll: true });
}

function registrarServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:' || window.Capacitor?.isNativePlatform?.()) return;
  const emPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.hostname.endsWith('.run.app');
  if (emPreview) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .then(() => ('caches' in window ? caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('trilha-')).map((k) => caches.delete(k)))) : null))
      .catch(() => {});
    return;
  }
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      reg.update?.().catch(() => {});
      reg.addEventListener('updatefound', () => {
        const novo = reg.installing;
        novo?.addEventListener('statechange', () => {
          if (novo.state === 'installed' && navigator.serviceWorker.controller) {
            toast('Nova versão disponível.', { duracao: 15000, acao: { rotulo: 'Atualizar', fn: () => novo.postMessage({ tipo: 'pular-espera' }) } });
          }
        });
      });
    })
    .catch((err) => console.warn('Service worker não registrado:', err));
  let recarregando = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (recarregando) return;
    recarregando = true;
    location.reload();
  });
}

// Lembrete de pausa ativa: só funciona com o app aberto (aba ou app instalado).
function lembretePausas() {
  if (!lerLocal('ultimaPausa')) gravarLocal('ultimaPausa', Date.now());
  setInterval(() => {
    const cfg = obter().config.pausas;
    const agora = Date.now();
    if (atual?.tela?.telaCheia) return;
    if (!deveLembrar({ agora, referencia: lerLocal('ultimaPausa'), intervaloMin: cfg.intervalo, ativo: cfg.lembrete })) return;
    gravarLocal('ultimaPausa', agora);
    bipe('aviso');
    toast('Hora de levantar um pouco: pausa ativa de 2 minutos?', { duracao: 20000, acao: { rotulo: 'Fazer agora', fn: () => navegar('#/pausa') } });
    if (document.visibilityState === 'hidden' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification('Trilha: hora de uma pausa ativa', { body: '2 minutos de movimento leve. Toque para começar.', icon: 'icons/icon-192.png', tag: 'pausa' });
        n.onclick = () => {
          window.focus();
          navegar('#/pausa');
          n.close();
        };
      } catch {
        /* alguns navegadores só aceitam notificação pelo service worker */
      }
    }
  }, 30000);
}

function iniciar() {
  carregar();
  aplicarTema(obter().config.tema);
  observarTemaDoSistema();
  escutarInstalacao();
  definirErroSalvar(() => toast('Não foi possível salvar: o armazenamento do navegador está cheio ou bloqueado. Faça um backup.', { tipo: 'erro', duracao: 8000 }));
  if (falhaNaCarga()) toast('Os dados salvos estavam corrompidos. Guardamos uma cópia e começamos do zero; restaure um backup em Ajustes.', { tipo: 'erro', duracao: 10000 });

  window.addEventListener('hashchange', () => mostrar());
  window.addEventListener('storage', (ev) => {
    if (ev.key !== 'trilha:estado') return;
    carregar();
    if (!atual?.tela?.telaCheia) mostrar({ manterRolagem: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && atual?.tela?.telaAtiva?.()) manterTelaLigada();
  });

  mostrar();
  iniciarTatil();
  iniciarAquecimentoVoz();
  registrarServiceWorker();
  lembretePausas();
}

iniciar();
