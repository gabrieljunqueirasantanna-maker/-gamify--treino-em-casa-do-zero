// Perfil no modo Trilha Quest: avatar, nível/XP, galeria dos 6 coaches
// (rodízio ou favorito), idioma PT/EN, troca para Clássico e atalhos originais.

import { atualizar, obter } from '../../core/armazem.js';
import { idiomaDe, t } from '../../core/i18n.js';
import { COACHES } from '../../data/aventura.js';
import { escolherFala } from '../../data/falas.js';
import { alternarModo, nivelJogador, resumoConversao, streakAtual, xpTotal } from '../../logic/aventura.js';
import { avatarCoach, renderAvatar } from '../../ui/avatar.js';
import { toast } from '../../ui/componentes.js';
import { h } from '../../ui/dom.js';
import { chamaSvg, escudoGeloSvg, gemaSvg } from '../../ui/efeitos.js';
import { icone } from '../../ui/icones.js';
import { bipe, liberarSom } from '../../ui/som.js';
import { atualizarCorBarra } from '../../ui/tema.js';
import {
  baixarFalasOffline,
  cancelarDownloadVozes,
  checarStatusTts,
  coachEmDownload,
  diagnosticoVozes,
  estaBaixandoVozes,
  estatisticasCachePorCoach,
  falarCoach,
  pararFala,
} from '../../ui/voz.js';

export default function telaAventuraPerfil(ctx) {
  const e = obter();
  const lang = idiomaDe(e);
  const xp = xpTotal(e);
  const lvl = nivelJogador(xp);
  const seq = streakAtual(e);
  const conv = resumoConversao(e);
  const coachCfg = e.aventura.coach;

  const heroi = h(
    'section',
    { class: 'tq-card tq-perfil-heroi' },
    renderAvatar(e.aventura.avatar, { tamanho: 108 }),
    h(
      'div',
      { class: 'tq-perfil-info' },
      h('h1', null, e.perfil.nome || (lang === 'en' ? 'Trail Hero' : 'Aventureiro(a)')),
      h('p', { class: 'tq-sub' }, `${t('nivel_abrev', null, lang)} ${lvl.nivel} · ${xp} ${t('xp_label', null, lang)}`),
      h('div', { class: 'tq-barra tq-barra-roxa' }, h('span', { style: `transform: scaleX(${lvl.progresso})` })),
      h(
        'div',
        { class: 'tq-perfil-stats' },
        h('span', { class: 'tq-stat-inline' }, chamaSvg(18), ' ', h('strong', { class: 'tq-mono' }, String(seq.dias))),
        h('span', { class: 'tq-stat-inline' }, gemaSvg(18), ' ', h('strong', { class: 'tq-mono' }, String(e.aventura.cristais))),
        h('span', { class: 'tq-stat-inline' }, escudoGeloSvg(18), ' ', h('strong', { class: 'tq-mono' }, `${e.aventura.freezes}/2`)),
      ),
    ),
    h('a', { href: '#/avatar', class: 'tq-btn tq-btn-claro' }, icone('editar', { tamanho: 16 }), ` ${t('nav_avatar', null, lang)}`),
  );

  // Galeria dos 6 coaches + escolha Rodízio vs Único
  const coachesCard = h(
    'section',
    { class: 'tq-card' },
    h('h2', null, t('coaches_titulo', null, lang)),
    h('p', { class: 'tq-sub' }, t('coaches_sub', null, lang)),
    h(
      'div',
      { class: 'tq-modo-coach' },
      h(
        'button',
        {
          type: 'button',
          class: `tq-opcao-card ${coachCfg.modo === 'rodizio' ? 'ativo' : ''}`.trim(),
          onClick: () => {
            liberarSom();
            atualizar((st) => {
              st.aventura.coach.modo = 'rodizio';
            });
            bipe('curto');
            ctx.redesenhar();
          },
        },
        h('strong', null, t('coach_rodizio', null, lang)),
        h('small', null, t('coach_rodizio_desc', null, lang)),
      ),
      h(
        'button',
        {
          type: 'button',
          class: `tq-opcao-card ${coachCfg.modo === 'unico' ? 'ativo' : ''}`.trim(),
          onClick: () => {
            liberarSom();
            atualizar((st) => {
              st.aventura.coach.modo = 'unico';
            });
            bipe('curto');
            ctx.redesenhar();
          },
        },
        h('strong', null, t('coach_unico', null, lang)),
        h('small', null, t('coach_unico_desc', null, lang)),
      ),
    ),
    h(
      'div',
      { class: 'tq-coaches-grade' },
      COACHES.map((c) => {
        const selecionado = coachCfg.modo === 'unico' && coachCfg.id === c.id;
        return h(
          'button',
          {
            type: 'button',
            class: `tq-coach-card ${selecionado ? 'ativo' : ''}`.trim(),
            style: `--coach-cor:${c.cor};--coach-bg:${c.fundo}`,
              onClick: () => {
                liberarSom();
                atualizar((st) => {
                  st.aventura.coach = { modo: 'unico', id: c.id };
                });
                const frase = escolherFala(c.id, 'ola', { lang });
                bipe('check');
                falarCoach(c.id, frase, { lang });
                toast(`${c.nome}: "${frase}"`, { duracao: 4000 });
                ctx.redesenhar();
              },
          },
          avatarCoach(c, { tamanho: 72 }),
          h('strong', null, c.nome),
          h('span', { class: 'tq-coach-vibe' }, c.vibe[lang]),
          h('small', null, c.bio[lang]),
          selecionado ? h('span', { class: 'tq-tag-ok' }, icone('check', { tamanho: 13 }), ' ', t('coach_ativo_label', null, lang)) : null,
        );
      }),
    ),
  );

  // Áudio, barulhinhos de dopamina e cache offline de voz
  const criarSwitch = (checked, aoMudar) =>
    h(
      'label',
      { class: 'tq-switch' },
      h('input', {
        type: 'checkbox',
        checked,
        onChange: (ev) => aoMudar(Boolean(ev.target.checked)),
      }),
      h('span', { class: 'tq-switch-trilho', 'aria-hidden': 'true' }, h('span', { class: 'tq-switch-bolinha' })),
    );

  const textoCache = h('p', { class: 'tq-sub tq-mono' }, '…');
  const barraCache = h('span', { style: 'transform: scaleX(0)' });
  let cachePorCoach = {};
  let totalGlobal = 0;
  let emCacheGlobal = 0;

  const btnBaixar = h(
    'button',
    {
      type: 'button',
      class: 'tq-btn tq-btn-azul tq-btn-p',
      onClick: async () => {
        if (estaBaixandoVozes()) {
          cancelarDownloadVozes();
          return;
        }
        liberarSom();
        const r = await baixarFalasOffline({
          lang,
          aoProgresso: ({ prontos, total, baixando, atual }) => {
            const pct = total ? prontos / total : 0;
            barraCache.style.transform = `scaleX(${pct})`;
            textoCache.textContent = baixando
              ? t('voz_baixando', { p: prontos, t: total }, lang)
              : prontos >= total
                ? t('voz_status_completo', { t: total }, lang)
                : t('voz_status_cache', { p: prontos, t: total }, lang);
            btnBaixar.textContent = baixando ? t('voz_cancelar', null, lang) : t('voz_baixar', null, lang);
            btnBaixar.hidden = !baixando && prontos >= total;
            if (atual && cachePorCoach[atual] && !baixando) {
              atualizarStatsCache();
            } else {
              renderEstudio();
            }
          },
        });
        await atualizarStatsCache();
        if (r.ok) {
          bipe('gema');
          toast(t('voz_status_completo', { t: r.total }, lang), { tipo: 'sucesso' });
        }
      },
    },
    t('voz_baixar', null, lang),
  );

  const audioCard = h(
    'section',
    { class: 'tq-card' },
    h('h2', null, t('voz_titulo', null, lang)),
    h('p', { class: 'tq-sub' }, t('voz_sub', null, lang)),
    h(
      'div',
      { class: 'tq-toggle-linha' },
      h('div', null, h('strong', null, t('voz_ativar', null, lang)), h('p', { class: 'tq-sub' }, t('voz_ativar_desc', null, lang))),
      criarSwitch(e.config.vozCoaches !== false, (v) => {
        atualizar((st) => {
          st.config.vozCoaches = v;
        });
        if (!v) pararFala();
      }),
    ),
    h(
      'div',
      { class: 'tq-toggle-linha' },
      h('div', null, h('strong', null, t('sfx_botoes', null, lang)), h('p', { class: 'tq-sub' }, t('sfx_botoes_desc', null, lang))),
      criarSwitch(e.config.sfxBotoes !== false, (v) => {
        atualizar((st) => {
          st.config.sfxBotoes = v;
        });
      }),
    ),
    h(
      'div',
      { class: 'tq-toggle-linha' },
      h('div', null, h('strong', null, t('sons_gerais', null, lang))),
      criarSwitch(e.config.som !== false, (v) => {
        atualizar((st) => {
          st.config.som = v;
        });
      }),
    ),
    h(
      'div',
      { class: 'tq-cache-card' },
      h('div', { class: 'tq-cache-topo' }, h('strong', null, lang === 'en' ? 'Offline voice cache' : 'Cache offline de falas'), btnBaixar),
      h('div', { class: 'tq-barra tq-barra-azul' }, barraCache),
      textoCache,
    ),
  );

  // Estúdio de Vozes dos Coaches (preview sob demanda + geração e cache individual por coach)
  const estudioCorpo = h('div', { class: 'tq-estudio-lista' });
  const estudioNota = h('p', { class: 'tq-voz-nota' }, '');

  const progressoLocalCoach = {}; // coachId -> { prontos, total }

  function atualizarBarraGlobal() {
    const pct = totalGlobal ? emCacheGlobal / totalGlobal : 0;
    barraCache.style.transform = `scaleX(${pct})`;
    const rodando = estaBaixandoVozes() && coachEmDownload() === 'all';
    if (rodando) {
      btnBaixar.textContent = t('voz_cancelar', null, lang);
      btnBaixar.hidden = false;
      return;
    }
    if (totalGlobal > 0 && emCacheGlobal >= totalGlobal) {
      textoCache.textContent = t('voz_status_completo', { t: totalGlobal }, lang);
      btnBaixar.hidden = true;
    } else {
      textoCache.textContent = t('voz_status_cache', { p: emCacheGlobal, t: totalGlobal }, lang);
      btnBaixar.textContent = t('voz_baixar', null, lang);
      btnBaixar.disabled = estaBaixandoVozes();
      btnBaixar.hidden = false;
    }
  }

  function renderEstudio() {
    const diag = diagnosticoVozes(lang);
    const ativoJob = coachEmDownload();
    const baixandoAlgum = estaBaixandoVozes();

    estudioCorpo.replaceChildren(
      ...COACHES.map((c) => {
        const info = diag.porCoach.find((x) => x.coachId === c.id);
        const st = cachePorCoach[c.id] || { emCache: 0, noServidor: 0, total: 55 };
        const prog = progressoLocalCoach[c.id];
        const prontos = prog ? prog.prontos : Math.max(st.emCache, st.noServidor);
        const total = prog ? prog.total : st.total;
        const pct = total ? prontos / total : 0;
        const completoNavegador = st.total > 0 && st.emCache >= st.total;
        const gerandoEste = baixandoAlgum && ativoJob === c.id;
        const genKey = info?.generoEsperado === 'm' ? 'voz_genero_m' : info?.generoEsperado === 'f' ? 'voz_genero_f' : 'voz_genero_nb';
        const av = avatarCoach(c, { tamanho: 42 });

        const txtStatus = gerandoEste
          ? t('voz_baixando', { p: prontos, t: total }, lang)
          : completoNavegador
            ? t('voz_cache_ok', null, lang)
            : t('voz_cache_coach', { p: prontos, t: total }, lang);

        return h(
          'div',
          { class: 'tq-voz-row', style: `--coach-cor:${c.cor}` },
          av,
          h(
            'div',
            { class: 'tq-voz-meta' },
            h(
              'div',
              { class: 'tq-voz-nome-linha' },
              h('strong', null, c.nome),
              h('span', { class: `tq-voz-gen gen-${info?.generoEsperado || 'nb'}` }, t(genKey, null, lang)),
            ),
            h('small', { class: 'tq-sub' }, info?.perfil || info?.engine || 'Piper VITS pt_BR + Kokoro-82M en-US (FOSS)'),
            h(
              'div',
              { class: 'tq-voz-cache-meta' },
              h('div', { class: 'tq-barra tq-barra-azul tq-voz-prog' }, h('span', { style: `transform: scaleX(${pct})` })),
              h('span', { class: `tq-voz-cache-txt tq-mono ${completoNavegador ? 'ok' : ''}`.trim() }, txtStatus),
            ),
          ),
          h(
            'div',
            { class: 'tq-voz-acoes' },
            h(
              'button',
              {
                type: 'button',
                class: 'tq-btn tq-btn-claro tq-btn-p',
                onClick: async () => {
                  liberarSom();
                  const frase = escolherFala(c.id, 'ola', { lang });
                  await falarCoach(c.id, frase, { lang, el: av, forcar: true });
                  atualizarStatsCache();
                },
              },
              icone('som', { tamanho: 15 }),
              ` ${t('voz_testar', null, lang)}`,
            ),
            h(
              'button',
              {
                type: 'button',
                class: `tq-btn ${gerandoEste ? 'tq-btn-claro' : 'tq-btn-azul'} tq-btn-p`,
                disabled: baixandoAlgum && !gerandoEste,
                hidden: completoNavegador && !gerandoEste,
                onClick: async () => {
                  if (gerandoEste) {
                    cancelarDownloadVozes();
                    return;
                  }
                  liberarSom();
                  progressoLocalCoach[c.id] = { prontos: st.emCache, total: st.total };
                  renderEstudio();
                  const r = await baixarFalasOffline({
                    coachId: c.id,
                    lang,
                    aoProgresso: ({ prontos: p, total: tot, baixando }) => {
                      if (baixando) {
                        progressoLocalCoach[c.id] = { prontos: p, total: tot };
                      } else {
                        delete progressoLocalCoach[c.id];
                      }
                      atualizarBarraGlobal();
                      renderEstudio();
                    },
                  });
                  delete progressoLocalCoach[c.id];
                  await atualizarStatsCache();
                  if (r.ok) {
                    bipe('gema');
                    toast(t('voz_cache_gerado', { t: r.total, nome: c.nome }, lang), { tipo: 'sucesso' });
                  }
                },
              },
              gerandoEste ? t('voz_cancelar', null, lang) : t('voz_baixar_coach', null, lang),
            ),
          ),
        );
      }),
    );
  }

  async function atualizarStatsCache() {
    const info = await estatisticasCachePorCoach(lang);
    cachePorCoach = info.porCoach;
    totalGlobal = info.total;
    emCacheGlobal = info.emCache;
    atualizarBarraGlobal();
    renderEstudio();
  }

  checarStatusTts().then((st) => {
    estudioNota.hidden = false;
    estudioNota.classList.remove('ok', 'erro');
    if (!st.ok) {
      estudioNota.textContent = t('voz_motor_offline', null, lang);
    } else if (st.estado === 'erro') {
      estudioNota.textContent = t('voz_motor_erro', { erro: st.erro || '' }, lang);
      estudioNota.classList.add('erro');
    } else if (st.estado === 'baixando') {
      estudioNota.textContent = t('voz_motor_baixando', null, lang);
    } else if (st.estado === 'carregando') {
      estudioNota.textContent = t('voz_motor_carregando', null, lang);
    } else {
      estudioNota.textContent = t('voz_aviso_gemini', null, lang);
      estudioNota.classList.add('ok');
    }
  });

  renderEstudio();
  atualizarStatsCache();

  const estudioCard = h(
    'section',
    { class: 'tq-card' },
    h('h2', null, t('vozes_estudio_titulo', null, lang)),
    h('p', { class: 'tq-sub' }, t('vozes_estudio_sub', null, lang)),
    estudioNota,
    estudioCorpo,
  );

  // Idioma & Troca de Modo
  const prefsCard = h(
    'section',
    { class: 'tq-card' },
    h('h2', null, `${t('idioma_label', null, lang)} & ${t('modo_label', null, lang)}`),
    h(
      'div',
      { class: 'tq-prefs-linha' },
      h('span', null, t('idioma_label', null, lang)),
      h(
        'div',
        { class: 'tq-seg' },
        ['pt', 'en'].map((code) =>
          h(
            'button',
            {
              type: 'button',
              class: `tq-seg-btn ${lang === code ? 'ativo' : ''}`.trim(),
              onClick: () => {
                atualizar((st) => {
                  st.config.idioma = code;
                });
                document.documentElement.lang = code === 'en' ? 'en' : 'pt-BR';
                ctx.redesenhar();
              },
            },
            code === 'pt' ? 'Português' : 'English',
          ),
        ),
      ),
    ),
    h(
      'div',
      { class: 'tq-conversao-box' },
      h('strong', null, t('resumo_conversao_titulo', null, lang)),
      h('p', { class: 'tq-sub' }, t('conversao_info', null, lang)),
      h(
        'div',
        { class: 'tq-stats-mini' },
        h('div', null, h('strong', { class: 'tq-mono' }, String(conv.treinos)), h('small', null, t('resumo_treinos', null, lang))),
        h('div', null, h('strong', { class: 'tq-mono' }, String(conv.caminhadas)), h('small', null, t('resumo_caminhadas', null, lang))),
        h('div', null, h('strong', { class: 'tq-mono' }, String(conv.niveis)), h('small', null, t('resumo_niveis', null, lang))),
        h('div', null, h('strong', { class: 'tq-mono' }, String(conv.xp)), h('small', null, t('resumo_xp', null, lang))),
      ),
      h(
        'button',
        {
          type: 'button',
          class: 'tq-btn tq-btn-claro tq-btn-bloco',
          onClick: () => {
            atualizar((st) => alternarModo(st, 'classico'));
            document.documentElement.dataset.mode = 'classico';
            atualizarCorBarra();
            toast(t('modo_trocado', { modo: t('modo_classico', null, lang) }, lang));
            ctx.navegar('#/hoje');
          },
        },
        t('trocar_para_classico', null, lang),
      ),
    ),
  );

  // Atalhos para ferramentas originais do app
  const atalhos = [
    ['#/progresso', 'progresso', t('atalho_progresso', null, lang)],
    ['#/nutricao', 'nutricao', t('atalho_nutricao', null, lang)],
    ['#/conquistas', 'trofeu', t('atalho_conquistas', null, lang)],
    ['#/historico', 'historico', t('atalho_historico', null, lang)],
    ['#/biblioteca', 'livro', t('atalho_biblioteca', null, lang)],
    ['#/testes', 'alvo', t('atalho_testes', null, lang)],
    ['#/config', 'ajustes', t('atalho_ajustes', null, lang)],
  ];

  const ferramentas = h(
    'section',
    { class: 'tq-card' },
    h('h2', null, t('atalhos_originais', null, lang)),
    h(
      'nav',
      { class: 'tq-atalhos' },
      atalhos.map(([href, ico, nome]) => h('a', { href, class: 'tq-atalho' }, icone(ico, { tamanho: 20 }), h('span', null, nome), icone('direita', { tamanho: 18 }))),
    ),
  );

  return {
    titulo: t('nav_perfil', null, lang),
    aba: 'perfil',
    conteudo: h('div', { class: 'tq-pagina' }, heroi, audioCard, estudioCard, coachesCard, prefsCard, ferramentas),
  };
}
