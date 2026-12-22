// Loja de cristais: Gelos de sequência (máx. 2), Poção 2x XP e guarda-roupa/brilho.

import { atualizar, obter } from '../../core/armazem.js';
import { idiomaDe, t } from '../../core/i18n.js';
import { LOJA_ITENS, RECOMPENSAS, nomeItem } from '../../data/aventura.js';
import { boostAtivo, comprarItem, equiparItem } from '../../logic/aventura.js';
import { renderAvatar } from '../../ui/avatar.js';
import { toast } from '../../ui/componentes.js';
import { h } from '../../ui/dom.js';
import { confete, escudoGeloSvg, gemaSvg } from '../../ui/efeitos.js';
import { icone } from '../../ui/icones.js';
import { bipe, liberarSom } from '../../ui/som.js';

const FILTROS = [
  { id: 'todos', label: 'filtro_todos' },
  { id: 'poder', label: 'filtro_poderes' },
  { id: 'roupa', label: 'filtro_roupa' },
  { id: 'chapeu', label: 'filtro_chapeu' },
  { id: 'acessorio', label: 'filtro_acessorio' },
  { id: 'aura', label: 'filtro_aura' },
];

export default function telaAventuraLoja(ctx) {
  let filtro = 'todos';
  const raiz = h('div', { class: 'tq-pagina' });

  function acaoCompra(item, lang) {
    liberarSom();
    let res;
    atualizar((st) => {
      res = comprarItem(st, item.id);
    });
    if (!res.ok) {
      bipe('erro');
      if (res.motivo === 'saldo') toast(t('loja_sem_cristais', { n: item.preco - obter().aventura.cristais }, lang), { tipo: 'erro' });
      else if (res.motivo === 'limite') toast(t('loja_limite', { n: obter().aventura.freezes, max: RECOMPENSAS.maxFreezes }, lang));
      return;
    }
    bipe('compra');
    confete();
    toast(t('loja_comprou', { nome: nomeItem(item, lang) }, lang), { tipo: 'sucesso' });
    desenhar();
  }

  function desenhar() {
    const e = obter();
    const lang = idiomaDe(e);
    const av = e.aventura;
    const itensSet = new Set(av.itens);
    const boost = boostAtivo(e);

    const poderes = LOJA_ITENS.filter((i) => i.tipo === 'poder');
    const visuais = LOJA_ITENS.filter((i) => !i.tipo && !i.gratis && (filtro === 'todos' || i.slot === filtro));

    const mostrarPoderes = filtro === 'todos' || filtro === 'poder';
    const mostrarVisuais = filtro !== 'poder';

    raiz.replaceChildren(
      h(
        'header',
        { class: 'tq-header-pagina tq-loja-topo' },
        h('div', null, h('h1', null, t('loja_titulo', null, lang)), h('p', null, t('loja_sub', null, lang))),
        h('div', { class: 'tq-saldo-card' }, gemaSvg(26), h('strong', { class: 'tq-mono' }, String(av.cristais))),
      ),
      h(
        'div',
        { class: 'tq-tabs' },
        FILTROS.map((f) =>
          h(
            'button',
            {
              type: 'button',
              class: `tq-tab ${filtro === f.id ? 'ativo' : ''}`.trim(),
              onClick: () => {
                filtro = f.id;
                desenhar();
              },
            },
            t(f.label, null, lang),
          ),
        ),
      ),
      mostrarPoderes
        ? h(
            'section',
            { class: 'tq-secao' },
            h('h2', null, t('loja_powerups', null, lang)),
            h(
              'div',
              { class: 'tq-grid-2' },
              poderes.map((item) => {
                const ehFreeze = item.id === 'streak_freeze';
                const cheio = ehFreeze ? av.freezes >= RECOMPENSAS.maxFreezes : boost;
                const pode = !cheio && av.cristais >= item.preco;
                return h(
                  'article',
                  { class: 'tq-card tq-poder-card' },
                  h('span', { class: `tq-poder-ico ${ehFreeze ? 'gelo' : 'roxo'}` }, ehFreeze ? escudoGeloSvg(38) : icone('estrela', { tamanho: 34 })),
                  h(
                    'div',
                    { class: 'tq-poder-corpo' },
                    h('h3', null, nomeItem(item, lang)),
                    h('p', null, lang === 'en' ? item.descEn : item.descPt),
                    ehFreeze ? h('small', { class: 'tq-mono' }, t('congelada_qtd', { n: av.freezes }, lang)) : boost ? h('small', { class: 'tq-boost-tag' }, t('loja_boost_ativo', null, lang)) : null,
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      class: `tq-btn ${cheio ? 'tq-btn-claro' : pode ? 'tq-btn-azul' : 'tq-btn-claro'}`.trim(),
                      disabled: cheio || !pode,
                      onClick: () => acaoCompra(item, lang),
                    },
                    cheio
                      ? ehFreeze
                        ? t('loja_limite', { n: av.freezes, max: RECOMPENSAS.maxFreezes }, lang)
                        : t('loja_boost_ativo', null, lang)
                      : h('span', { class: 'tq-btn-preco' }, gemaSvg(15), ` ${item.preco}`),
                  ),
                );
              }),
            ),
          )
        : null,
      mostrarVisuais
        ? h(
            'section',
            { class: 'tq-secao' },
            h('h2', null, t('loja_guarda_roupa', null, lang)),
            h(
              'div',
              { class: 'tq-loja-grade' },
              visuais.map((item) => {
                const possui = itensSet.has(item.id);
                const equipado = av.avatar[item.slot] === item.id;
                const pode = av.cristais >= item.preco;
                const previewCfg = { ...av.avatar, [item.slot]: item.id };
                return h(
                  'article',
                  { class: `tq-card tq-item-card ${equipado ? 'equipado' : ''}`.trim() },
                  renderAvatar(previewCfg, { tamanho: 96 }),
                  h('h3', null, nomeItem(item, lang)),
                  equipado
                    ? h('span', { class: 'tq-tag-ok' }, icone('check', { tamanho: 14 }), ' ', t('equipado', null, lang))
                    : possui
                      ? h(
                          'button',
                          {
                            type: 'button',
                            class: 'tq-btn tq-btn-claro tq-btn-bloco',
                            onClick: () => {
                              liberarSom();
                              atualizar((st) => equiparItem(st, item.slot, item.id));
                              bipe('check');
                              toast(t('avatar_salvo', null, lang));
                              desenhar();
                            },
                          },
                          t('loja_equipar_agora', null, lang),
                        )
                      : h(
                          'button',
                          {
                            type: 'button',
                            class: `tq-btn ${pode ? 'tq-btn-verde' : 'tq-btn-claro'} tq-btn-bloco`.trim(),
                            disabled: !pode,
                            onClick: () => acaoCompra(item, lang),
                          },
                          gemaSvg(15),
                          ` ${item.preco}`,
                        ),
                );
              }),
            ),
          )
        : null,
    );
  }

  desenhar();
  return {
    titulo: t('nav_loja', null, 'pt'),
    aba: 'loja',
    conteudo: raiz,
  };
}
