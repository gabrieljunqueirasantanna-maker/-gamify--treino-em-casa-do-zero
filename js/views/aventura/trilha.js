// Tela principal do modo Trilha Quest: mapa GIGANTE de 8 Unidades (~95 etapas sequenciais)
// cobrindo todos os 55 níveis reais de exercício, pausas, paradas de água, caminhadas,
// desafios e baús de tesouro. Desbloqueio ESTRITO: só avança concluindo a etapa anterior!

import { atualizar, lerLocal, obter } from '../../core/armazem.js';
import { hojeISO } from '../../core/datas.js';
import { faseTraduzida, idiomaDe, nomeTrilha, t } from '../../core/i18n.js';
import { coachPorId } from '../../data/aventura.js';
import { escolherFala } from '../../data/falas.js';
import { MAPA_TRILHA, UNIDADES } from '../../data/mapa.js';
import { nivelDe, rotuloFaixa, trilha } from '../../data/trilhas.js';
import {
  aguaDoDia,
  aplicarFreezesAutomaticos,
  escolherCoach,
  missoesDoDia,
  nivelJogador,
  registrarAgua,
  resgatarBauDiario,
  resgatarMissao,
  resgatarRecompensasPendentes,
  resumoMapa,
  streakAtual,
  xpTotal,
} from '../../logic/aventura.js';
import { faseDaSemana, planoDoDia } from '../../logic/plano.js';
import { avatarCoach, botaoOuvirCoach } from '../../ui/avatar.js';
import { abrirFolha, toast } from '../../ui/componentes.js';
import { h, num } from '../../ui/dom.js';
import { bauSvg, chamaSvg, confete, escudoGeloSvg, gemaSvg, gotaSvg } from '../../ui/efeitos.js';
import { figuraExercicio } from '../../ui/figura.js';
import { icone } from '../../ui/icones.js';
import { bipe, liberarSom, vibrar } from '../../ui/som.js';
import { falarCoach, pararFala } from '../../ui/voz.js';
import { verificarConquistas } from '../acoes.js';

// Offsets horizontais da trilha sinuosa criando o clássico zigue-zague fluido.
const CURVA = [0, 52, 82, 52, 0, -52, -82, -52];

function iconeDoNo(no, status) {
  if (status === 'bloqueado') {
    if (no.tipo === 'bau') return bauSvg(34, { travado: true });
    return icone('cadeado', { tamanho: 25 });
  }
  if (no.tipo === 'bau') return bauSvg(38, { aberto: status === 'feito' });
  if (status === 'feito') return icone('check', { tamanho: 28 });
  if (no.tipo === 'mobilidade') return icone(no.mobTipo === 'marcha' ? 'caminhada' : 'coracao', { tamanho: 26 });
  if (no.tipo === 'pausa') return icone('relogio', { tamanho: 26 });
  if (no.tipo === 'agua') return gotaSvg(28);
  if (no.tipo === 'caminhada') return icone('caminhada', { tamanho: 28 });
  if (no.tipo === 'desafio') return icone('trofeu', { tamanho: 28 });
  return icone('forca', { tamanho: 28 });
}

function classeCorNo(no, status) {
  if (status === 'bloqueado') return 'bloqueado';
  if (status === 'feito') return no.tipo === 'bau' ? 'feito bau' : 'feito';
  if (no.tipo === 'bau') return no.lendario ? 'ouro lendario bau pulso' : 'ouro bau pulso';
  if (no.tipo === 'desafio') return 'ouro pulso';
  if (no.tipo === 'mobilidade') return 'menta pulso';
  if (no.tipo === 'agua' || no.tipo === 'caminhada') return 'azul pulso';
  if (no.tipo === 'pausa') return 'roxo pulso';
  return 'ativo pulso';
}

function abrirPreviewNo(no, status, coach, ctx, lang) {
  const tituloNo = lang === 'en' ? no.tituloEn : no.tituloPt;
  const ehPratica = status === 'feito';
  const ehEx = no.tipo === 'exercicio' || no.tipo === 'desafio';
  const tr = ehEx && no.trilhaId ? trilha(no.trilhaId) : null;
  const nv = ehEx && no.trilhaId && no.nivelNum ? nivelDe(no.trilhaId, no.nivelNum) : null;
  const animCfg = nv?.anim || no.anim || null;
  const anim = animCfg ? figuraExercicio(animCfg, { rotulo: `${t('animacao_demo', null, lang)}: ${nv?.nome || tituloNo}`, compacta: true }) : null;
  const cat = no.tipo === 'agua' ? 'agua' : no.tipo === 'caminhada' || no.mobTipo === 'marcha' ? 'caminhada' : no.tipo === 'pausa' || no.mobTipo === 'alongar' ? 'pausa' : no.tipo === 'bau' ? 'subirNivel' : 'treino';
  const fala = escolherFala(coach.id, cat, { lang, trilhaId: no.trilhaId });
  const avatarNo = avatarCoach(coach, { tamanho: 54 });

  abrirFolha({
    titulo: `${t('unidade_n', { n: no.unidade }, lang)} · ${tr ? `${nomeTrilha(tr.id, tr.nome, lang)} ${t('nivel_abrev', null, lang)}${no.nivelNum}` : tituloNo}`,
    classe: 'tq-folha-no',
    aoFechar: () => pararFala(),
    corpo: (fechar) =>
      h(
        'div',
        { class: 'tq-no-modal' },
        h(
          'div',
          { class: 'tq-coach-fala' },
          avatarNo,
          h(
            'div',
            { class: 'tq-balao' },
            h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: fala, lang, alvoEl: avatarNo })),
            h('p', null, fala),
          ),
        ),
        anim ? h('div', { class: 'tq-demo-box' }, anim) : null,
        h(
          'div',
          { class: 'tq-no-info' },
          h('h3', null, tituloNo),
          no.equipamento === 'barra'
            ? h('span', { class: 'tq-equip-badge' }, lang === 'en' ? 'Pull-up bar (or backpack alt.)' : 'Requer barra (ou mochila)')
            : null,
          h(
            'p',
            { class: 'texto-2' },
            nv ? `${rotuloFaixa(nv)} · ` : '',
            ehPratica
              ? t('praticar_novamente', null, lang)
              : h('span', { style: 'display:inline-flex;align-items:center;gap:4px' }, `${t('recompensa', null, lang)}: +${no.xp} XP · +${no.cristais} `, gemaSvg(15)),
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            class: `tq-btn ${no.tipo === 'bau' || no.tipo === 'desafio' ? 'tq-btn-ouro' : no.tipo === 'agua' || no.tipo === 'caminhada' ? 'tq-btn-azul' : no.tipo === 'pausa' ? 'tq-btn-roxo' : 'tq-btn-verde'} tq-btn-bloco`,
            onClick: () => {
              fechar();
              ctx.navegar(`#/missao/${encodeURIComponent(no.id)}`);
            },
          },
          icone(ehPratica ? 'check' : 'play', { tamanho: 18 }),
          ` ${ehPratica ? t('praticar_novamente', null, lang) : no.tipo === 'bau' ? (lang === 'en' ? 'Open chest!' : 'Abrir baú!') : t('fazer_agora', null, lang)}`,
        ),
        tr
          ? h(
              'button',
              {
                type: 'button',
                class: 'tq-btn tq-btn-fantasma tq-btn-bloco',
                onClick: () => {
                  fechar();
                  ctx.navegar(`#/trilha/${tr.id}`);
                },
              },
              t('ver_detalhes', null, lang),
            )
          : null,
      ),
  });
  setTimeout(() => falarCoach(coach.id, fala, { lang, el: avatarNo }), 130);
}

function widgetAguaRapido(e, ctx, lang) {
  const ag = aguaDoDia(e);
  const faltam = Math.max(0, ag.meta - ag.ml);
  return h(
    'section',
    { class: 'tq-card tq-agua-card' },
    h(
      'div',
      { class: 'tq-card-topo' },
      h('span', { class: 'tq-card-titulo' }, gotaSvg(22), ' ', t('agua_titulo', null, lang)),
      h('strong', { class: 'tq-mono' }, `${num(ag.ml)}/${num(ag.meta)} ml`),
    ),
    h('div', { class: 'tq-barra tq-barra-azul', role: 'progressbar', 'aria-valuenow': String(Math.round(ag.fracao * 100)), 'aria-valuemin': '0', 'aria-valuemax': '100' }, h('span', { style: `transform: scaleX(${ag.fracao})` })),
    h('p', { class: 'tq-sub' }, ag.batida ? t('agua_meta_batida', null, lang) : t('agua_faltam', { ml: num(faltam) }, lang)),
    h(
      'div',
      { class: 'tq-acoes-linha' },
      h(
        'button',
        {
          type: 'button',
          class: 'tq-btn tq-btn-azul tq-btn-bloco',
          onClick: () => {
            liberarSom();
            let res;
            atualizar((st) => {
              res = registrarAgua(st, ag.copoMl);
            });
            if (res.bateuMetaAgora) {
              bipe('comemorar');
              confete();
              toast(t('hidratacao_bonus_toast', { c: res.cristaisGanhos, xp: res.xpGanho }, lang), { tipo: 'sucesso', duracao: 4500 });
            } else {
              bipe('agua');
              if (res.xpGanho) toast(`+${ag.copoMl} ml · +${res.xpGanho} XP`);
            }
            verificarConquistas();
            ctx.redesenhar();
          },
        },
        gotaSvg(17),
        ` ${t('agua_beber', { ml: ag.copoMl }, lang)}`,
      ),
      ag.ml > 0
        ? h(
            'button',
            {
              type: 'button',
              class: 'tq-btn tq-btn-claro',
              'aria-label': t('agua_desfazer', null, lang),
              onClick: () => {
                atualizar((st) => {
                  registrarAgua(st, -ag.copoMl);
                });
                ctx.redesenhar();
              },
            },
            '−',
          )
        : null,
    ),
  );
}

function widgetMissoesLateral(e, ctx, lang) {
  const { missoes, bau } = missoesDoDia(e);
  return h(
    'section',
    { class: 'tq-card' },
    h(
      'div',
      { class: 'tq-card-topo' },
      h('span', { class: 'tq-card-titulo' }, t('missoes_titulo', null, lang)),
      h('a', { href: '#/missoes', class: 'tq-link' }, lang === 'en' ? 'See all' : 'Ver tudo'),
    ),
    h(
      'ul',
      { class: 'tq-missoes-mini' },
      missoes.map((m) =>
        h(
          'li',
          { class: m.concluida ? 'ok' : '' },
          h('div', { class: 'tq-missao-linha' }, h('span', null, lang === 'en' ? m.tituloEn : m.tituloPt), h('strong', { class: 'tq-mono' }, `${m.atual}/${m.alvo}`)),
          h('div', { class: 'tq-barra tq-barra-amarela' }, h('span', { style: `transform: scaleX(${m.progresso})` })),
          m.concluida && !m.resgatada
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'tq-btn tq-btn-ouro tq-btn-p',
                  onClick: () => {
                    liberarSom();
                    let r;
                    atualizar((st) => {
                      r = resgatarMissao(st, m.id);
                    });
                    if (r) {
                      bipe('gema');
                      toast(`+${r.cristais} 💎 · +${r.xp} XP`, { tipo: 'sucesso' });
                    }
                    ctx.redesenhar();
                  },
                },
                t('resgatar', { c: m.cristais }, lang),
              )
            : null,
        ),
      ),
    ),
    bau.liberado && !bau.aberto
      ? h(
          'button',
          {
            type: 'button',
            class: 'tq-btn tq-btn-verde tq-btn-bloco',
            onClick: () => {
              liberarSom();
              let r;
              atualizar((st) => {
                r = resgatarBauDiario(st);
              });
              if (r) {
                bipe('bau');
                confete();
                toast(`+${r.cristais} 💎 · +${r.xp} XP`, { tipo: 'sucesso' });
              }
              ctx.redesenhar();
            },
          },
          bauSvg(24),
          ` ${t('bau_abrir', { c: bau.cristais }, lang)}`,
        )
      : null,
  );
}

export default function telaAventuraTrilha(ctx) {
  let e = obter();
  const lang = idiomaDe(e);

  let salvos = [];
  let pendentes = { cristais: 0 };
  atualizar((st) => {
    salvos = aplicarFreezesAutomaticos(st);
    pendentes = resgatarRecompensasPendentes(st);
  });
  if (salvos.length) {
    toast(t('freeze_salvou', { d: salvos.join(', ') }, lang), { duracao: 6000 });
  } else if (pendentes.cristais > 0) {
    toast(`+${pendentes.cristais} 💎`, { tipo: 'sucesso' });
  }
  e = obter();

  const plano = planoDoDia(e);
  const faseRaw = faseDaSemana(plano.semana);
  const fase = faseTraduzida(faseRaw.numero, faseRaw, lang);
  const seq = streakAtual(e);
  const xp = xpTotal(e);
  const lvl = nivelJogador(xp);
  const mapa = resumoMapa(e);
  const coachCfg = e.aventura?.coach || { modo: 'rodizio', id: 'leo' };
  const coachHoje = escolherCoach(e, 'banner-hoje');
  const rascunho = lerLocal('rascunho');

  const obterCoachNo = (no) => (coachCfg.modo === 'unico' ? coachPorId(coachCfg.id) : coachPorId(no.coachPadraoId) || escolherCoach(e, no.id));

  // Barra de salto rápido entre as 8 unidades
  const jumpStrip = h(
    'div',
    { class: 'tq-unidades-strip', role: 'navigation', 'aria-label': lang === 'en' ? 'Units' : 'Unidades' },
    mapa.porUnidade.map((uInfo) => {
      const un = UNIDADES.find((x) => x.numero === uInfo.numero);
      return h(
        'button',
        {
          type: 'button',
          class: `tq-un-pill ${uInfo.atual ? 'atual' : uInfo.completa ? 'ok' : uInfo.desbloqueada ? 'aberta' : 'travada'}`.trim(),
          style: `--un-cor:${un.cor}`,
          dataset: { som: 'tapSuave' },
          onClick: () => {
            const alvo = document.getElementById(`tq-unidade-${un.numero}`);
            alvo?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        },
        uInfo.completa ? icone('check', { tamanho: 13 }) : !uInfo.desbloqueada ? icone('cadeado', { tamanho: 12 }) : null,
        ` ${un.numero}`,
      );
    }),
  );

  // Renderiza TODAS as 8 Unidades e TODOS os ~95 nós em sequência!
  let indiceGlobal = 0;
  let elNoAtual = null;

  const secoesUnidades = UNIDADES.map((un) => {
    const infoUn = mapa.porUnidade.find((x) => x.numero === un.numero);
    const nosDaUnidade = MAPA_TRILHA.filter((n) => n.unidade === un.numero);
    const fracUn = infoUn.total ? infoUn.feitos / infoUn.total : 0;

    const cabecalho = h(
      'header',
      {
        id: `tq-unidade-${un.numero}`,
        class: `tq-unidade-banner ${!infoUn.desbloqueada ? 'travada' : ''}`.trim(),
        style: `--un-cor:${un.cor};--un-lip:${un.corLip};--un-bg:${un.fundo}`,
      },
      h(
        'div',
        { class: 'tq-unidade-topo' },
        h(
          'div',
          { class: 'tq-unidade-tit' },
          h('span', { class: 'tq-unidade-kicker' }, `${t('unidade_n', { n: un.numero }, lang)} · ${infoUn.feitos}/${infoUn.total}`),
          h('h2', null, lang === 'en' ? un.tituloEn : un.tituloPt),
          h('p', null, lang === 'en' ? un.subEn : un.subPt),
          un.focoPt ? h('span', { class: 'tq-un-foco' }, lang === 'en' ? un.focoEn : un.focoPt) : null,
        ),
        h('div', { class: 'tq-unidade-ico' }, icone(un.icone, { tamanho: 26 })),
      ),
      h('div', { class: 'tq-unidade-prog' }, h('span', { style: `transform: scaleX(${fracUn})` })),
    );

    const itensNos = nosDaUnidade.map((no, localIdx) => {
      const i = indiceGlobal;
      indiceGlobal += 1;
      const status = mapa.mapaStatus.get(no.id) || 'bloqueado';
      const dx = CURVA[i % CURVA.length];
      const coachNo = obterCoachNo(no);
      const ladoCoach = dx >= 0 ? 'esquerda' : 'direita';
      const mostrarCoach = status === 'atual' || (localIdx === 2 && un.numero <= 8) || localIdx === nosDaUnidade.length - 2;
      const tituloNo = lang === 'en' ? no.tituloEn : no.tituloPt;

      const btn = h(
        'button',
        {
          type: 'button',
          id: status === 'atual' ? 'tq-no-atual' : undefined,
          class: `tq-no ${classeCorNo(no, status)}`.trim(),
          dataset: { noId: no.id, status, som: status === 'bloqueado' ? 'erro' : 'no', indice: i % 7 },
          'aria-label': `${tituloNo}${status === 'bloqueado' ? ` (${t('bloqueada', null, lang)})` : ''}`,
          'aria-disabled': status === 'bloqueado' ? 'true' : null,
          onClick: (ev) => {
            liberarSom();
            if (status === 'bloqueado') {
              const alvo = ev.currentTarget;
              alvo.classList.remove('tq-shake');
              void alvo.offsetWidth;
              alvo.classList.add('tq-shake');
              bipe('erro');
              vibrar([40, 30, 40]);
              toast(t('etapa_bloqueada_toast', null, lang));
              return;
            }
            bipe('no', { indice: i % 7 });
            abrirPreviewNo(no, status, coachNo, ctx, lang);
          },
        },
        iconeDoNo(no, status),
        no.tipo === 'exercicio' && status !== 'bloqueado' ? h('span', { class: 'tq-no-lvl' }, String(no.nivelNum)) : null,
      );

      if (status === 'atual') elNoAtual = btn;

      return h(
        'div',
        { class: `tq-no-linha ${status === 'bloqueado' ? 'linha-bloqueada' : ''}`.trim(), style: `--dx:${dx}px;--un-cor:${un.cor}` },
        mostrarCoach
          ? h(
              'div',
              { class: `tq-no-coach ${ladoCoach} ${status === 'bloqueado' ? 'coach-apagado' : ''}`.trim() },
              avatarCoach(coachNo, { tamanho: 54 }),
            )
          : null,
        h(
          'div',
          { class: 'tq-no-wrap' },
          status === 'atual' ? h('span', { class: 'tq-no-seta' }, lang === 'en' ? 'START' : 'AQUI') : null,
          btn,
          h('span', { class: 'tq-no-rotulo' }, tituloNo),
        ),
      );
    });

    return h('section', { class: 'tq-unidade-secao' }, cabecalho, h('div', { class: 'tq-caminho' }, itensNos));
  });

  // Banner principal com coach do dia + progresso total do mapa
  const catBanner = seq.usouFreeze ? 'freeze' : plano.feitoForca ? 'parabens' : 'ola';
  const falaBanner = escolherFala(coachHoje.id, catBanner, { lang, semente: `${hojeISO()}-${catBanner}` });
  const avatarBanner = avatarCoach(coachHoje, { tamanho: 68, classe: 'tq-banner-coach' });
  const banner = h(
    'section',
    { class: 'tq-banner', style: `--banner-cor:${coachHoje.cor};--banner-bg:${coachHoje.fundo}` },
    h(
      'div',
      { class: 'tq-banner-topo' },
      avatarBanner,
      h(
        'div',
        { class: 'tq-banner-texto' },
        h('span', { class: 'tq-kicker' }, `${t('semana_n', { n: plano.semana }, lang)} · ${fase.nome} · ${t('mapa_progresso', { f: mapa.concluidos, t: mapa.total }, lang)}`),
        h('h1', null, e.perfil.nome ? `${coachHoje.nome} → ${e.perfil.nome}` : coachHoje.nome),
        h('p', null, falaBanner),
        h('div', { style: 'margin-top:8px' }, botaoOuvirCoach({ coachId: coachHoje.id, texto: falaBanner, lang, alvoEl: avatarBanner, rotulo: t('voz_ouvir', null, lang) })),
      ),
    ),
    h('div', { class: 'tq-barra tq-barra-roxa', style: 'background:rgba(255,255,255,0.65);border-color:rgba(15,23,42,0.12)' }, h('span', { style: `transform: scaleX(${mapa.progresso})` })),
    h(
      'div',
      { class: 'tq-banner-acoes' },
      mapa.atualNo
        ? h(
            'button',
            {
              type: 'button',
              class: 'tq-btn tq-btn-verde',
              onClick: () => ctx.navegar(`#/missao/${encodeURIComponent(mapa.atualNo.id)}`),
            },
            icone('play', { tamanho: 18 }),
            ` ${lang === 'en' ? mapa.atualNo.tituloEn : mapa.atualNo.tituloPt}`,
          )
        : null,
      h(
        'button',
        {
          type: 'button',
          class: 'tq-btn tq-btn-claro',
          onClick: () => ctx.navegar('#/treino'),
        },
        icone('forca', { tamanho: 18 }),
        ` ${rascunho ? t('continuar_treino', null, lang) : t('treino_de_forca', null, lang)}`,
      ),
    ),
  );

  // Painel lateral direito no desktop (sequência + água + missões)
  const lateral = h(
    'aside',
    { class: 'tq-lateral' },
    h(
      'div',
      { class: 'tq-card tq-seq-card' },
      h('div', { class: 'tq-seq-num' }, chamaSvg(34, { apagada: seq.dias === 0, gelo: seq.protegidoHoje }), h('div', null, h('strong', { class: 'tq-mono' }, `${seq.dias} ${seq.dias === 1 ? t('dia', null, lang) : t('dias', null, lang)}`), h('small', null, t('sequencia', null, lang)))),
      h('div', { class: 'tq-freeze-row' }, escudoGeloSvg(22), h('span', null, t('congelada_qtd', { n: e.aventura.freezes }, lang)), h('a', { href: '#/loja', class: 'tq-link' }, t('nav_loja', null, lang))),
      h(
        'div',
        { class: 'tq-xp-mini' },
        h('span', null, `${t('nivel_abrev', null, lang)} ${lvl.nivel}`),
        h('div', { class: 'tq-barra tq-barra-roxa' }, h('span', { style: `transform: scaleX(${lvl.progresso})` })),
        h('span', { class: 'tq-mono' }, `${lvl.xpNoNivel}/${lvl.precisa}`),
      ),
    ),
    widgetAguaRapido(e, ctx, lang),
    widgetMissoesLateral(e, ctx, lang),
  );

  // Botão flutuante para voltar rapidamente à etapa atual neste mapa gigantesco
  const fabAtual = mapa.atualNo
    ? h(
        'button',
        {
          type: 'button',
          class: 'tq-fab-atual tq-btn tq-btn-verde',
          onClick: () => {
            const target = document.getElementById('tq-no-atual') || elNoAtual;
            target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          },
        },
        icone('alvo', { tamanho: 18 }),
        ` ${t('ir_para_atual', null, lang)}`,
      )
    : null;

  const centro = h(
    'div',
    { class: 'tq-trilha-coluna' },
    banner,
    h('div', { class: 'tq-agua-mobile' }, widgetAguaRapido(e, ctx, lang)),
    jumpStrip,
    h('div', { class: 'tq-mapa-gigante', role: 'list', 'aria-label': t('nav_trilha', null, lang) }, secoesUnidades),
    fabAtual,
  );

  // Quando o usuário já passou da Unidade 1, rola suavemente até o nó atual ao abrir a trilha.
  if (mapa.atualIdx > 4) {
    setTimeout(() => {
      const target = document.getElementById('tq-no-atual');
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 180);
  }

  return {
    titulo: t('nav_trilha', null, lang),
    aba: 'trilha',
    conteudo: h('div', { class: 'tq-grid-principal' }, centro, lateral),
  };
}
