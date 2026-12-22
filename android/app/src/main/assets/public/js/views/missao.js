// Missão focada estilo Duolingo para um único nó da Trilha Quest (#/missao/<noId>).
// Reutiliza a animação ORIGINAL em boneco (figuraExercicio), respeita bloqueio estrito,
// dá dicas faladas pelo coach daquele exercício e desbloqueia o próximo nó ao concluir.

import { atualizar, obter } from '../core/armazem.js';
import { relogio } from '../core/datas.js';
import { idiomaDe, nomeTrilha, t } from '../core/i18n.js';
import { coachPorId } from '../data/aventura.js';
import { escolherFala } from '../data/falas.js';
import { noDoMapa, unidadePorNumero } from '../data/mapa.js';
import { nivelDe, rotuloFaixa, trilha } from '../data/trilhas.js';
import { TIPOS_CAMINHADA } from '../logic/plano.js';
import {
  aguaDoDia,
  concluirNoMapa,
  escolherCoach,
  estadoNoMapa,
  registrarAgua,
} from '../logic/aventura.js';
import { avatarCoach, botaoOuvirCoach } from '../ui/avatar.js';
import { toast } from '../ui/componentes.js';
import { h, limpar, num } from '../ui/dom.js';
import { bauSvg, confete, gemaSvg, gotaSvg } from '../ui/efeitos.js';
import { figuraExercicio } from '../ui/figura.js';
import { icone } from '../ui/icones.js';
import { bipe, liberarSom, liberarTela, manterTelaLigada, vibrar } from '../ui/som.js';
import { falarCoach, pararFala } from '../ui/voz.js';
import { folhaCaminhada, verificarConquistas } from './acoes.js';

export default function telaMissao(ctx) {
  const noId = ctx.params?.[0] || '';
  const no = noDoMapa(noId);
  const raiz = h('div', { class: 'tq-missao-view' });

  let tick = null;
  let descansoAte = 0;
  let holdAte = 0;
  let holdResta = 0;
  let seriesFeitas = 0;
  let concluido = null; // resultado de concluirNoMapa

  const pararTimers = () => {
    clearInterval(tick);
    tick = null;
  };

  const eInicial = obter();
  const lang = idiomaDe(eInicial);

  if (!no) {
    raiz.append(
      h(
        'section',
        { class: 'tq-card tq-missao-centro' },
        h('h1', null, lang === 'en' ? 'Quest not found' : 'Missão não encontrada'),
        h('a', { href: '#/hoje', class: 'tq-btn tq-btn-verde' }, t('voltar', null, lang)),
      ),
    );
    return { titulo: t('nav_trilha', null, lang), telaCheia: true, conteudo: raiz };
  }

  const mapaSt = estadoNoMapa(eInicial);
  const statusInicial = mapaSt.mapaStatus.get(no.id);
  const un = unidadePorNumero(no.unidade);
  const coachCfg = eInicial.aventura?.coach || { modo: 'rodizio', id: 'leo' };
  const coach = coachCfg.modo === 'unico' ? coachPorId(coachCfg.id) : coachPorId(no.coachPadraoId) || escolherCoach(eInicial, no.id);
  const ehPratica = statusInicial === 'feito';
  const tituloNo = lang === 'en' ? no.tituloEn : no.tituloPt;

  // Bloqueio estrito: se o nó estiver trancado, impede execução mesmo via URL direta.
  if (statusInicial === 'bloqueado') {
    const avatarBloq = avatarCoach(coach, { tamanho: 78 });
    const falaBloq = lang === 'en'
      ? `Hold on! Finish the previous step first to unlock "${tituloNo}".`
      : `Calma lá! Complete a etapa anterior para desbloquear "${tituloNo}".`;
    raiz.append(
      h(
        'div',
        { class: 'tq-missao-shell' },
        h(
          'div',
          { class: 'tq-missao-topo' },
          h('button', { type: 'button', class: 'tq-btn tq-btn-fantasma', 'aria-label': t('voltar', null, lang), onClick: () => ctx.navegar('#/hoje') }, icone('x', { tamanho: 22 })),
          h('span', { class: 'tq-missao-badge' }, `${lang === 'en' ? 'Unit' : 'Unidade'} ${un.numero}`),
          h('span', { style: 'width:40px' }),
        ),
        h(
          'section',
          { class: 'tq-card tq-missao-centro tq-missao-locked' },
          h('div', { class: 'tq-locked-icon' }, icone('cadeado', { tamanho: 42 })),
          h('h1', null, t('missao_bloqueada_titulo', null, lang)),
          h('p', { class: 'tq-sub' }, t('missao_bloqueada_desc', null, lang)),
          h('div', { class: 'tq-coach-fala' }, avatarBloq, h('div', { class: 'tq-balao' }, h('strong', null, coach.nome), h('p', null, falaBloq))),
          h('button', { type: 'button', class: 'tq-btn tq-btn-verde tq-btn-bloco', onClick: () => ctx.navegar('#/hoje') }, t('ir_para_atual', null, lang)),
        ),
      ),
    );
    setTimeout(() => {
      liberarSom();
      bipe('erro');
      falarCoach(coach.id, escolherFala(coach.id, 'descanso', { lang }), { lang, el: avatarBloq });
    }, 120);
    return { titulo: tituloNo, telaCheia: true, conteudo: raiz, aoSair: pararFala };
  }

  // Finaliza e salva o nó, disparando fanfarra + confete + fala comemorativa.
  function finalizarMissao() {
    pararTimers();
    liberarTela();
    liberarSom();
    let res;
    atualizar((st) => {
      res = concluirNoMapa(st, no.id, { pratica: ehPratica });
    });
    concluido = res;
    verificarConquistas();
    if (no.tipo === 'bau') bipe('bau');
    else bipe('comemorar');
    vibrar([120, 60, 160]);
    confete();
    const cat = no.tipo === 'caminhada' ? 'caminhada' : no.tipo === 'pausa' ? 'pausa' : no.tipo === 'agua' ? 'agua' : 'parabens';
    const falaFim = escolherFala(coach.id, cat, { lang, trilhaId: no.trilhaId });
    desenhar();
    setTimeout(() => falarCoach(coach.id, falaFim, { lang }), 180);
  }

  function iniciarDescanso(seg = 35) {
    pararTimers();
    descansoAte = Date.now() + seg * 1000;
    const falaDesc = escolherFala(coach.id, 'descanso', { lang });
    falarCoach(coach.id, falaDesc, { lang });
    desenhar();
    tick = setInterval(() => {
      const resta = Math.max(0, Math.ceil((descansoAte - Date.now()) / 1000));
      const visor = raiz.querySelector('.tq-rest-seg');
      if (visor) visor.textContent = relogio(resta);
      if (resta <= 0) {
        pararTimers();
        descansoAte = 0;
        bipe('aviso');
        vibrar([80, 40, 80]);
        desenhar();
      }
    }, 250);
  }

  function iniciarHold(seg) {
    pararTimers();
    holdAte = Date.now() + seg * 1000;
    holdResta = seg;
    desenhar();
    tick = setInterval(() => {
      holdResta = Math.max(0, Math.ceil((holdAte - Date.now()) / 1000));
      const visor = raiz.querySelector('.tq-hold-seg');
      if (visor) visor.textContent = relogio(holdResta);
      if (holdResta <= 0) {
        pararTimers();
        holdAte = 0;
        completarSerie();
      }
    }, 200);
  }

  const infoTrilha = no.trilhaId ? trilha(no.trilhaId) : null;
  const infoNivel = no.trilhaId && no.nivelNum ? nivelDe(no.trilhaId, no.nivelNum) : null;
  const totalSeries = no.tipo === 'desafio' ? 2 : Math.max(1, infoNivel?.series || 2);

  function completarSerie() {
    liberarSom();
    seriesFeitas += 1;
    bipe('serie');
    vibrar([45]);
    if (seriesFeitas >= totalSeries) {
      finalizarMissao();
      return;
    }
    const falaSerie = escolherFala(coach.id, 'serie', { lang });
    toast(`${coach.nome}: "${falaSerie}"`);
    iniciarDescanso(no.tipo === 'desafio' ? 30 : 40);
  }

  function renderTopo(progresso = 0) {
    return h(
      'div',
      { class: 'tq-missao-topo' },
      h(
        'button',
        {
          type: 'button',
          class: 'tq-btn tq-btn-fantasma',
          'aria-label': t('voltar', null, lang),
          onClick: () => {
            pararTimers();
            liberarTela();
            pararFala();
            ctx.navegar('#/hoje');
          },
        },
        icone('x', { tamanho: 22 }),
      ),
      h('div', { class: 'tq-barra tq-barra-g tq-barra-verde', style: 'flex:1' }, h('span', { style: `transform: scaleX(${Math.max(0.06, Math.min(1, progresso))})` })),
      h('span', { class: 'tq-missao-badge', style: `background:${un.cor}` }, `${lang === 'en' ? 'U' : 'Un.'}${un.numero}`),
    );
  }

  function renderSucesso() {
    const res = concluido;
    const avatarFim = avatarCoach(coach, { tamanho: 76 });
    const prox = res?.proximoNo;
    const tituloProx = prox ? (lang === 'en' ? prox.tituloEn : prox.tituloPt) : null;
    const cat = no.tipo === 'bau' ? 'subirNivel' : 'parabens';
    const fala = escolherFala(coach.id, cat, { lang });
    return h(
      'div',
      { class: 'tq-missao-shell' },
      renderTopo(1),
      h(
        'section',
        { class: `tq-card tq-missao-centro tq-missao-sucesso ${no.lendario ? 'lendario' : ''}`.trim() },
        no.tipo === 'bau' ? bauSvg(96, { aberto: true }) : h('div', { class: 'tq-sucesso-badge' }, icone('trofeu', { tamanho: 46 })),
        h('h1', null, res?.pratica ? t('pratica_concluida', null, lang) : no.lendario ? (lang === 'en' ? 'Legendary Chest Opened!' : 'Baú Lendário Aberto!') : t('etapa_concluida', null, lang)),
        h('p', { class: 'tq-sub' }, tituloNo),
        h(
          'div',
          { class: 'tq-recompensas-row' },
          h('span', { class: 'tq-pill-reward xp' }, `+${res?.xp || 0} XP`),
          res?.cristais > 0 ? h('span', { class: 'tq-pill-reward gema' }, gemaSvg(18), ` +${res.cristais}`) : null,
        ),
        prox && !res?.pratica
          ? h('div', { class: 'tq-proximo-chip' }, icone('check', { tamanho: 16 }), ` ${lang === 'en' ? 'Unlocked:' : 'Desbloqueou:'} `, h('strong', null, tituloProx))
          : null,
        h('div', { class: 'tq-coach-fala' }, avatarFim, h('div', { class: 'tq-balao' }, h('strong', null, coach.nome), h('p', null, fala))),
        h(
          'button',
          {
            type: 'button',
            class: 'tq-btn tq-btn-verde tq-btn-bloco',
            onClick: () => {
              pararFala();
              ctx.navegar('#/hoje');
            },
          },
          t('continuar_trilha', null, lang),
        ),
      ),
    );
  }

  function desenhar() {
    limpar(raiz);
    if (concluido) {
      raiz.append(renderSucesso());
      return;
    }

    const e = obter();

    // --- BAÚ DE TESOURO ---
    if (no.tipo === 'bau') {
      const avatarB = avatarCoach(coach, { tamanho: 68 });
      raiz.append(
        h(
          'div',
          { class: 'tq-missao-shell' },
          renderTopo(0.8),
          h(
            'section',
            { class: `tq-card tq-missao-centro ${no.lendario ? 'tq-bau-lendario' : ''}`.trim() },
            bauSvg(112, { aberto: false }),
            h('h1', null, tituloNo),
            h('p', { class: 'tq-sub' }, lang === 'en' ? 'You reached the treasure chest! Tap to claim your rewards.' : 'Você chegou ao baú! Toque para abrir e pegar suas recompensas.'),
            h('div', { class: 'tq-recompensas-row' }, h('span', { class: 'tq-pill-reward xp' }, `+${no.xp} XP`), h('span', { class: 'tq-pill-reward gema' }, gemaSvg(18), ` +${no.cristais}`)),
            h('div', { class: 'tq-coach-fala' }, avatarB, h('div', { class: 'tq-balao' }, h('strong', null, coach.nome), h('p', null, escolherFala(coach.id, 'subirNivel', { lang })))),
            h('button', { type: 'button', class: `tq-btn ${no.lendario ? 'tq-btn-ouro' : 'tq-btn-verde'} tq-btn-bloco`, onClick: finalizarMissao }, bauSvg(22), ` ${lang === 'en' ? 'Open chest!' : 'Abrir baú!'}`),
          ),
        ),
      );
      return;
    }

    // --- PARADA DA ÁGUA ---
    if (no.tipo === 'agua') {
      const ag = aguaDoDia(e);
      const avatarA = avatarCoach(coach, { tamanho: 64 });
      const falaA = escolherFala(coach.id, 'agua', { lang });
      raiz.append(
        h(
          'div',
          { class: 'tq-missao-shell' },
          renderTopo(0.5),
          h(
            'section',
            { class: 'tq-card tq-missao-centro' },
            gotaSvg(64),
            h('h1', null, tituloNo),
            h('p', { class: 'tq-sub' }, `${num(ag.ml)} / ${num(ag.meta)} ml`),
            h('div', { class: 'tq-barra tq-barra-g tq-barra-azul', style: 'width:100%' }, h('span', { style: `transform: scaleX(${ag.fracao})` })),
            h('div', { class: 'tq-coach-fala', style: 'width:100%' }, avatarA, h('div', { class: 'tq-balao' }, h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: falaA, lang, alvoEl: avatarA })), h('p', null, falaA))),
            h(
              'button',
              {
                type: 'button',
                class: 'tq-btn tq-btn-azul tq-btn-bloco',
                onClick: () => {
                  liberarSom();
                  atualizar((st) => registrarAgua(st, ag.copoMl));
                  bipe('agua');
                  finalizarMissao();
                },
              },
              gotaSvg(18),
              ` ${lang === 'en' ? `Drink ${ag.copoMl} ml & complete` : `Beber ${ag.copoMl} ml e concluir`}`,
            ),
          ),
        ),
      );
      return;
    }

    // --- MOBILIDADE / AQUECIMENTO (marcha ou alongar da pausa ativa) ---
    if (no.tipo === 'mobilidade') {
      const animMob = no.anim ? figuraExercicio(no.anim, { rotulo: tituloNo, compacta: true }) : null;
      const avatarM = avatarCoach(coach, { tamanho: 60 });
      const falaM = no.mobTipo === 'marcha' ? escolherFala(coach.id, 'caminhada', { lang }) : escolherFala(coach.id, 'pausa', { lang });
      const emHoldMob = holdAte > Date.now();
      raiz.append(
        h(
          'div',
          { class: 'tq-missao-shell' },
          renderTopo(emHoldMob ? 0.6 : 0.25),
          h(
            'section',
            { class: 'tq-card tq-missao-centro' },
            h('span', { class: 'tq-kicker' }, lang === 'en' ? 'Warm-up & Mobility' : 'Aquecimento & Mobilidade'),
            h('h1', null, tituloNo),
            h('p', { class: 'tq-sub' }, lang === 'en' ? no.descEn : no.descPt),
            h(
              'div',
              { class: 'tq-coach-fala', style: 'width:100%' },
              avatarM,
              h('div', { class: 'tq-balao' }, h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: falaM, lang, alvoEl: avatarM })), h('p', null, falaM)),
            ),
            animMob ? h('div', { class: 'tq-demo-box', style: 'width:100%' }, animMob) : null,
            emHoldMob
              ? h(
                  'div',
                  { class: 'tq-rest-box ativo', style: 'width:100%' },
                  h('small', null, lang === 'en' ? 'Keep moving smoothly' : 'Mantenha o ritmo leve'),
                  h('strong', { class: 'tq-mono tq-hold-seg' }, relogio(holdResta)),
                  h('button', { type: 'button', class: 'tq-btn tq-btn-verde tq-btn-p', onClick: () => { pararTimers(); holdAte = 0; finalizarMissao(); } }, lang === 'en' ? 'Finish now' : 'Concluir agora'),
                )
              : h(
                  'div',
                  { class: 'tq-missao-acoes', style: 'width:100%' },
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'tq-btn tq-btn-verde tq-btn-bloco',
                      onClick: () => {
                        liberarSom();
                        manterTelaLigada();
                        seriesFeitas = totalSeries - 1;
                        iniciarHold(no.segundos || 45);
                      },
                    },
                    icone('play', { tamanho: 18 }),
                    ` ${lang === 'en' ? `Start ${no.segundos || 45}s` : `Iniciar (${no.segundos || 45} s)`}`,
                  ),
                  h(
                    'button',
                    { type: 'button', class: 'tq-btn tq-btn-claro tq-btn-bloco', onClick: finalizarMissao },
                    icone('check', { tamanho: 18 }),
                    ` ${lang === 'en' ? 'Already done!' : 'Já fiz!'}`,
                  ),
                ),
          ),
        ),
      );
      return;
    }

    // --- PAUSA ATIVA ---
    if (no.tipo === 'pausa') {
      const avatarP = avatarCoach(coach, { tamanho: 64 });
      const falaP = escolherFala(coach.id, 'pausa', { lang });
      raiz.append(
        h(
          'div',
          { class: 'tq-missao-shell' },
          renderTopo(0.3),
          h(
            'section',
            { class: 'tq-card tq-missao-centro' },
            h('div', { class: 'tq-missao-hero-ico roxo' }, icone('relogio', { tamanho: 44 })),
            h('h1', null, tituloNo),
            h('p', { class: 'tq-sub' }, lang === 'en' ? 'Two gentle minutes to wake up your body and keep your trail rolling.' : 'Dois minutinhos leves para soltar o corpo e destravar a próxima etapa.'),
            h('div', { class: 'tq-coach-fala', style: 'width:100%' }, avatarP, h('div', { class: 'tq-balao' }, h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: falaP, lang, alvoEl: avatarP })), h('p', null, falaP))),
            h('button', { type: 'button', class: 'tq-btn tq-btn-roxo tq-btn-bloco', onClick: () => ctx.navegar('#/pausa') }, icone('play', { tamanho: 18 }), ` ${lang === 'en' ? 'Start guided break' : 'Fazer pausa guiada'}`),
            h('button', { type: 'button', class: 'tq-btn tq-btn-claro tq-btn-bloco', onClick: finalizarMissao }, icone('check', { tamanho: 18 }), ` ${lang === 'en' ? 'I already stretched!' : 'Já me alonguei!'}`),
          ),
        ),
      );
      return;
    }

    // --- CAMINHADA ---
    if (no.tipo === 'caminhada') {
      const avatarC = avatarCoach(coach, { tamanho: 64 });
      const falaC = escolherFala(coach.id, 'caminhada', { lang });
      const modInfo = TIPOS_CAMINHADA[no.tipoCaminhada] || TIPOS_CAMINHADA.continua;
      raiz.append(
        h(
          'div',
          { class: 'tq-missao-shell' },
          renderTopo(0.3),
          h(
            'section',
            { class: 'tq-card tq-missao-centro' },
            h('div', { class: 'tq-missao-hero-ico azul' }, icone('caminhada', { tamanho: 44 })),
            h('span', { class: 'tq-kicker' }, modInfo.nome),
            h('h1', null, tituloNo),
            h('p', { class: 'tq-sub' }, modInfo.descricao),
            h('div', { class: 'tq-coach-fala', style: 'width:100%' }, avatarC, h('div', { class: 'tq-balao' }, h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: falaC, lang, alvoEl: avatarC })), h('p', null, falaC))),
            h('button', { type: 'button', class: 'tq-btn tq-btn-azul tq-btn-bloco', onClick: () => ctx.navegar('#/caminhada') }, icone('play', { tamanho: 18 }), ` ${lang === 'en' ? 'Start timer' : 'Iniciar cronômetro'}`),
            h(
              'button',
              {
                type: 'button',
                class: 'tq-btn tq-btn-claro tq-btn-bloco',
                onClick: () =>
                  folhaCaminhada({
                    minutos: no.minutos,
                    tipo: no.tipoCaminhada || 'continua',
                    aoSalvar: () => {
                      const jaFeitoAgora = estadoNoMapa(obter()).feitosSet.has(no.id);
                      if (jaFeitoAgora && !ehPratica) {
                        pararTimers();
                        liberarTela();
                        const depois = estadoNoMapa(obter());
                        concluido = { ok: true, pratica: false, no, xp: no.xp, cristais: no.cristais, proximoNo: depois.atualNo };
                        bipe('comemorar');
                        confete();
                        const falaFim = escolherFala(coach.id, 'caminhada', { lang });
                        desenhar();
                        setTimeout(() => falarCoach(coach.id, falaFim, { lang }), 180);
                      } else {
                        finalizarMissao();
                      }
                    },
                  }),
              },
              icone('check', { tamanho: 18 }),
              ` ${lang === 'en' ? 'Log completed walk' : 'Já caminhei (registrar)'}`,
            ),
          ),
        ),
      );
      return;
    }

    // --- EXERCÍCIO REAL ou DESAFIO DA UNIDADE ---
    const nv = infoNivel;
    const anim = nv?.anim ? figuraExercicio(nv.anim, { rotulo: `${t('animacao_demo', null, lang)}: ${nv.nome}`, compacta: true }) : null;
    const avatarEx = avatarCoach(coach, { tamanho: 58 });
    const falaEx = escolherFala(coach.id, 'treino', { lang, trilhaId: no.trilhaId });
    const emDescanso = descansoAte > Date.now();
    const emHold = holdAte > Date.now();
    const porTempo = nv?.metrica === 'segundos';
    const metaLabel = no.tipo === 'desafio'
      ? `${totalSeries} × ${nv?.max || 12}${porTempo ? ' s' : ''} (${lang === 'en' ? 'Challenge!' : 'Desafio!'})`
      : rotuloFaixa(nv);

    raiz.append(
      h(
        'div',
        { class: 'tq-missao-shell' },
        renderTopo(seriesFeitas / totalSeries),
        h(
          'section',
          { class: `tq-card tq-missao-ex ${no.tipo === 'desafio' ? 'desafio' : ''}`.trim() },
          h(
            'div',
            { class: 'tq-missao-ex-topo' },
            h('span', { class: 'tq-kicker' }, `${no.tipo === 'desafio' ? '🔥 ' : ''}${nomeTrilha(infoTrilha?.id, infoTrilha?.nome || '', lang)} · ${t('nivel_abrev', null, lang)} ${no.nivelNum}`),
            h('span', { class: 'tq-mono tq-series-badge' }, `${Math.min(seriesFeitas + 1, totalSeries)}/${totalSeries}`),
          ),
          h('h1', null, nv?.nome || tituloNo),
          h('p', { class: 'tq-sub' }, `${metaLabel} · +${ehPratica ? 5 : no.xp} XP${!ehPratica ? ` · +${no.cristais} ` : ''}`, !ehPratica ? gemaSvg(14) : null),
          h(
            'div',
            { class: 'tq-coach-fala' },
            avatarEx,
            h(
              'div',
              { class: 'tq-balao' },
              h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: falaEx, lang, alvoEl: avatarEx })),
              h('p', null, falaEx),
            ),
          ),
          anim ? h('div', { class: 'tq-demo-box' }, anim) : null,
          emDescanso
            ? h(
                'div',
                { class: 'tq-rest-box' },
                h('small', null, lang === 'en' ? 'Rest & breathe' : 'Descanso e respiração'),
                h('strong', { class: 'tq-mono tq-rest-seg' }, relogio(Math.ceil((descansoAte - Date.now()) / 1000))),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'tq-btn tq-btn-claro tq-btn-p',
                    onClick: () => {
                      pararTimers();
                      descansoAte = 0;
                      desenhar();
                    },
                  },
                  lang === 'en' ? 'Skip rest' : 'Pular descanso',
                ),
              )
            : emHold
              ? h(
                  'div',
                  { class: 'tq-rest-box ativo' },
                  h('small', null, lang === 'en' ? 'Hold strong!' : 'Segura firme!'),
                  h('strong', { class: 'tq-mono tq-hold-seg' }, relogio(holdResta)),
                  h('button', { type: 'button', class: 'tq-btn tq-btn-verde tq-btn-p', onClick: () => { pararTimers(); holdAte = 0; completarSerie(); } }, lang === 'en' ? 'Done early' : 'Concluir série'),
                )
              : h(
                  'div',
                  { class: 'tq-missao-acoes' },
                  porTempo
                    ? h(
                        'button',
                        {
                          type: 'button',
                          class: 'tq-btn tq-btn-azul tq-btn-bloco',
                          onClick: () => {
                            liberarSom();
                            manterTelaLigada();
                            iniciarHold(nv.min || 20);
                          },
                        },
                        icone('relogio', { tamanho: 18 }),
                        ` ${lang === 'en' ? `Start ${nv.min || 20}s timer` : `Cronometrar ${nv.min || 20} s`}`,
                      )
                    : null,
                  h(
                    'button',
                    {
                      type: 'button',
                      class: `tq-btn ${no.tipo === 'desafio' ? 'tq-btn-ouro' : 'tq-btn-verde'} tq-btn-bloco`,
                      onClick: () => {
                        manterTelaLigada();
                        completarSerie();
                      },
                    },
                    icone('check', { tamanho: 20 }),
                    ` ${seriesFeitas + 1 >= totalSeries ? (lang === 'en' ? 'Finish quest!' : 'Concluir etapa!') : (lang === 'en' ? `Complete set ${seriesFeitas + 1}` : `Feito! Série ${seriesFeitas + 1}`)}`,
                  ),
                ),
          nv?.dicas?.length
            ? h('ul', { class: 'tq-dicas-lista' }, nv.dicas.map((d) => h('li', null, d)))
            : null,
          no.equipamento === 'barra'
            ? h(
                'p',
                { class: 'tq-nota-clinica barra' },
                icone('alerta', { tamanho: 16 }),
                ` ${lang === 'en' ? 'Bar needed. No bar? Do backpack rows with a 2-sec pause at the top.' : 'Requer barra fixa. Sem barra? Faça remada com mochila mais pesada e pausa de 2 s no topo.'}`,
              )
            : null,
          h(
            'p',
            { class: 'tq-nota-clinica' },
            icone('escudo', { tamanho: 15 }),
            ` ${lang === 'en' ? 'Stop 1–2 reps before failure. Sharp joint pain? Stop and step down one level.' : 'Pare 1–2 reps antes do limite. Pontada na articulação? Pare e volte um nível.'}`,
          ),
        ),
      ),
    );
  }

  desenhar();

  // Fala inicial automática da dica do exercício!
  if ((no.tipo === 'exercicio' || no.tipo === 'desafio') && statusInicial !== 'bloqueado') {
    const falaIni = escolherFala(coach.id, 'treino', { lang, trilhaId: no.trilhaId });
    setTimeout(() => falarCoach(coach.id, falaIni, { lang }), 220);
  }

  return {
    titulo: tituloNo,
    telaCheia: true,
    conteudo: raiz,
    aoSair: () => {
      pararTimers();
      liberarTela();
      pararFala();
    },
    telaAtiva: () => holdAte > 0 || descansoAte > 0,
  };
}
