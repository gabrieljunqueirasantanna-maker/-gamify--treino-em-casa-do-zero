// Missões diárias, bônus de hidratação completo, baú diário e calendário da sequência.

import { atualizar, obter } from '../../core/armazem.js';
import { NOMES_DIAS, diaSemana } from '../../core/datas.js';
import { idiomaDe, t } from '../../core/i18n.js';
import { RECOMPENSAS } from '../../data/aventura.js';
import { escolherFala } from '../../data/falas.js';
import {
  aguaDoDia,
  calendarioSequencia,
  definirCopoAgua,
  escolherCoach,
  missoesDoDia,
  registrarAgua,
  resgatarBauDiario,
  resgatarMissao,
  streakAtual,
} from '../../logic/aventura.js';
import { avatarCoach, botaoOuvirCoach } from '../../ui/avatar.js';
import { toast } from '../../ui/componentes.js';
import { h, num } from '../../ui/dom.js';
import { bauSvg, chamaSvg, confete, escudoGeloSvg, gemaSvg, gotaSvg } from '../../ui/efeitos.js';
import { icone } from '../../ui/icones.js';
import { bipe, liberarSom } from '../../ui/som.js';
import { falarCoach } from '../../ui/voz.js';
import { verificarConquistas } from '../acoes.js';

export default function telaAventuraMissoes(ctx) {
  const e = obter();
  const lang = idiomaDe(e);
  const ag = aguaDoDia(e);
  const { missoes, bau } = missoesDoDia(e);
  const seq = streakAtual(e);
  const cal = calendarioSequencia(e, undefined, 14);
  const coach = escolherCoach(e, 'missoes');

  const coposTotal = Math.min(14, ag.coposMeta);
  const coposDesenho = Array.from({ length: coposTotal }, (_, i) => {
    const cheio = i < ag.copos;
    return h(
      'span',
      { class: `tq-copo ${cheio ? 'cheio' : ''}`.trim(), 'aria-hidden': 'true' },
      gotaSvg(20),
    );
  });

  const falaAgua = escolherFala(coach.id, 'agua', { lang });
  const avatarAgua = avatarCoach(coach, { tamanho: 56 });
  const aguaCard = h(
    'section',
    { class: 'tq-card tq-agua-destaque' },
    h(
      'div',
      { class: 'tq-coach-fala' },
      avatarAgua,
      h(
        'div',
        { class: 'tq-balao' },
        h('div', { class: 'tq-balao-topo' }, h('strong', null, coach.nome), botaoOuvirCoach({ coachId: coach.id, texto: falaAgua, lang, alvoEl: avatarAgua })),
        h('p', null, falaAgua),
      ),
    ),
    h(
      'div',
      { class: 'tq-card-topo' },
      h('h2', null, t('agua_titulo', null, lang)),
      h('strong', { class: 'tq-mono tq-agua-valor' }, `${num(ag.ml)} / ${num(ag.meta)} ml`),
    ),
    h('div', { class: 'tq-barra tq-barra-azul tq-barra-g' }, h('span', { style: `transform: scaleX(${ag.fracao})` })),
    h('div', { class: 'tq-copos-grade' }, coposDesenho),
    h('p', { class: 'tq-sub' }, t('agua_sub', { c: RECOMPENSAS.metaAgua.cristais, xp: RECOMPENSAS.metaAgua.xp }, lang)),
    h(
      'div',
      { class: 'tq-copo-seletor' },
      h('span', null, `${t('agua_copo', null, lang)}:`),
      [200, 250, 350, 500].map((v) =>
        h(
          'button',
          {
            type: 'button',
            class: `tq-chip-btn ${ag.copoMl === v ? 'ativo' : ''}`.trim(),
            onClick: () => {
              atualizar((st) => definirCopoAgua(st, v));
              ctx.redesenhar();
            },
          },
          `${v} ml`,
        ),
      ),
    ),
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
              falarCoach(coach.id, escolherFala(coach.id, 'parabens', { lang }), { lang });
              toast(t('hidratacao_bonus_toast', { c: res.cristaisGanhos, xp: res.xpGanho }, lang), { tipo: 'sucesso', duracao: 5000 });
            } else {
              bipe('agua');
              if (res.xpGanho) toast(`+${ag.copoMl} ml · +${res.xpGanho} XP`);
            }
            verificarConquistas();
            ctx.redesenhar();
          },
        },
        gotaSvg(18),
        ` ${t('agua_beber', { ml: ag.copoMl }, lang)}`,
      ),
      ag.ml > 0
        ? h(
            'button',
            {
              type: 'button',
              class: 'tq-btn tq-btn-claro',
              onClick: () => {
                atualizar((st) => registrarAgua(st, -ag.copoMl));
                ctx.redesenhar();
              },
            },
            t('agua_desfazer', null, lang),
          )
        : null,
    ),
  );

  const missoesCard = h(
    'section',
    { class: 'tq-card' },
    h('h2', null, t('missoes_titulo', null, lang)),
    h('p', { class: 'tq-sub' }, t('missoes_sub', null, lang)),
    h(
      'ul',
      { class: 'tq-missoes-lista' },
      missoes.map((m) =>
        h(
          'li',
          { class: `tq-missao-item ${m.concluida ? 'ok' : ''}`.trim() },
          h('span', { class: 'tq-missao-ico' }, m.icone === 'agua' ? gotaSvg(22) : icone(m.icone, { tamanho: 22 })),
          h(
            'div',
            { class: 'tq-missao-corpo' },
            h('strong', null, lang === 'en' ? m.tituloEn : m.tituloPt),
            h('div', { class: 'tq-barra tq-barra-amarela' }, h('span', { style: `transform: scaleX(${m.progresso})` })),
            h('span', { class: 'tq-missao-meta tq-mono' }, `${num(m.atual)}/${num(m.alvo)}${m.unidade ? ` ${m.unidade}` : ''} · +${m.cristais} `, gemaSvg(13), ` · +${m.xp} XP`),
          ),
          m.resgatada
            ? h('span', { class: 'tq-selo-ok' }, icone('check', { tamanho: 18 }), ' ', t('resgatado', null, lang))
            : m.concluida
              ? h(
                  'button',
                  {
                    type: 'button',
                    class: 'tq-btn tq-btn-ouro',
                    onClick: () => {
                      liberarSom();
                      let r;
                      atualizar((st) => {
                        r = resgatarMissao(st, m.id);
                      });
                      if (r) {
                        bipe('gema');
                        confete();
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
    h(
      'div',
      { class: `tq-bau-card ${bau.aberto ? 'aberto' : bau.liberado ? 'pronto' : ''}`.trim() },
      bauSvg(48, { aberto: bau.aberto, travado: !bau.liberado && !bau.aberto }),
      h(
        'div',
        { class: 'tq-bau-texto' },
        h('strong', null, t('bau_diario', null, lang)),
        h('p', null, bau.aberto ? t('bau_aberto', null, lang) : bau.liberado ? `+${bau.cristais} ${t('cristais', null, lang)} · +${bau.xp} XP` : t('bau_travado', { n: bau.concluidas }, lang)),
      ),
      bau.liberado && !bau.aberto
        ? h(
            'button',
            {
              type: 'button',
              class: 'tq-btn tq-btn-verde',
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
            t('bau_abrir', { c: bau.cristais }, lang),
          )
        : null,
    ),
  );

  const seqCard = h(
    'section',
    { class: 'tq-card' },
    h(
      'div',
      { class: 'tq-card-topo' },
      h('span', { class: 'tq-card-titulo' }, chamaSvg(26, { apagada: seq.dias === 0 }), ' ', `${t('calendario_sequencia', null, lang)}: ${seq.dias} ${seq.dias === 1 ? t('dia', null, lang) : t('dias', null, lang)}`),
      h('span', { class: 'tq-freeze-tag' }, escudoGeloSvg(18), ' ', t('congelada_qtd', { n: e.aventura.freezes }, lang)),
    ),
    h(
      'ol',
      { class: 'tq-cal-14' },
      cal.map((d) =>
        h(
          'li',
          { class: `${d.ativo ? 'ativo' : ''} ${d.congelado ? 'gelo' : ''} ${d.hoje ? 'hoje' : ''}`.trim() },
          h('span', { class: 'tq-cal-dia' }, NOMES_DIAS[diaSemana(d.data)][0]),
          h('span', { class: 'tq-cal-bolha' }, d.congelado ? escudoGeloSvg(15) : d.ativo ? icone('check', { tamanho: 14 }) : d.data.slice(-2)),
        ),
      ),
    ),
  );

  return {
    titulo: t('nav_missoes', null, lang),
    aba: 'missoes',
    conteudo: h(
      'div',
      { class: 'tq-pagina' },
      h('header', { class: 'tq-header-pagina' }, h('h1', null, t('missoes_titulo', null, lang)), h('p', null, t('missoes_sub', null, lang))),
      h('div', { class: 'tq-grid-2' }, aguaCard, missoesCard),
      seqCard,
    ),
  };
}
