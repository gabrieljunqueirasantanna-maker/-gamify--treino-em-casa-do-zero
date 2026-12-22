// Estúdio de Avatar modular em SVG: traços grátis + guarda-roupa comprável com cristais.

import { atualizar, obter } from '../../core/armazem.js';
import { idiomaDe, t } from '../../core/i18n.js';
import { AVATAR_OPCOES, LOJA_ITENS, nomeItem } from '../../data/aventura.js';
import { equiparItem } from '../../logic/aventura.js';
import { renderAvatar } from '../../ui/avatar.js';
import { toast } from '../../ui/componentes.js';
import { h } from '../../ui/dom.js';
import { gemaSvg } from '../../ui/efeitos.js';
import { icone } from '../../ui/icones.js';
import { bipe, liberarSom } from '../../ui/som.js';

const ABAS_STUDIO = [
  { id: 'pele', label: 'tab_pele', tipo: 'base' },
  { id: 'cabelo', label: 'tab_cabelo', tipo: 'base' },
  { id: 'corCabelo', label: 'tab_cor_cabelo', tipo: 'base' },
  { id: 'olhos', label: 'tab_olhos', tipo: 'base' },
  { id: 'detalhe', label: 'tab_detalhe', tipo: 'base' },
  { id: 'fundo', label: 'tab_fundo', tipo: 'base' },
  { id: 'roupa', label: 'tab_roupa', tipo: 'loja' },
  { id: 'chapeu', label: 'tab_chapeu', tipo: 'loja' },
  { id: 'acessorio', label: 'tab_acessorio', tipo: 'loja' },
  { id: 'aura', label: 'tab_aura', tipo: 'loja' },
];

export default function telaAventuraAvatar(ctx) {
  let aba = 'roupa';
  const raiz = h('div', { class: 'tq-pagina' });

  function desenhar(animar = false) {
    const e = obter();
    const lang = idiomaDe(e);
    const av = e.aventura.avatar;
    const itens = new Set(e.aventura.itens);
    const infoAba = ABAS_STUDIO.find((a) => a.id === aba);

    let painel;
    if (infoAba.tipo === 'base') {
      if (aba === 'pele') {
        painel = h(
          'div',
          { class: 'tq-swatches' },
          AVATAR_OPCOES.peles.map((p) =>
            h('button', {
              type: 'button',
              class: `tq-swatch ${av.pele === p.id ? 'ativo' : ''}`.trim(),
              style: `background:${p.cor}`,
              'aria-label': p.id,
              onClick: () => {
                atualizar((st) => {
                  st.aventura.avatar.pele = p.id;
                });
                desenhar(true);
              },
            }),
          ),
        );
      } else if (aba === 'corCabelo') {
        painel = h(
          'div',
          { class: 'tq-swatches' },
          AVATAR_OPCOES.coresCabelo.map((c) =>
            h('button', {
              type: 'button',
              class: `tq-swatch ${av.corCabelo === c.id ? 'ativo' : ''}`.trim(),
              style: `background:${c.cor}`,
              'aria-label': c.id,
              onClick: () => {
                atualizar((st) => {
                  st.aventura.avatar.corCabelo = c.id;
                });
                desenhar(true);
              },
            }),
          ),
        );
      } else if (aba === 'fundo') {
        painel = h(
          'div',
          { class: 'tq-swatches' },
          AVATAR_OPCOES.fundos.map((f) =>
            h('button', {
              type: 'button',
              class: `tq-swatch ${av.fundo === f.id ? 'ativo' : ''}`.trim(),
              style: `background:${f.cor}`,
              'aria-label': f.id,
              onClick: () => {
                atualizar((st) => {
                  st.aventura.avatar.fundo = f.id;
                });
                desenhar(true);
              },
            }),
          ),
        );
      } else {
        const lista = AVATAR_OPCOES[aba] || [];
        painel = h(
          'div',
          { class: 'tq-pecas-grade' },
          lista.map((op) => {
            const ativo = av[aba] === op.id;
            const previewCfg = { ...av, [aba]: op.id };
            return h(
              'button',
              {
                type: 'button',
                class: `tq-peca-card ${ativo ? 'ativo' : ''}`.trim(),
                onClick: () => {
                  atualizar((st) => {
                    st.aventura.avatar[aba] = op.id;
                  });
                  desenhar(true);
                },
              },
              renderAvatar(previewCfg, { tamanho: 68 }),
              h('strong', null, lang === 'en' ? op.en : op.pt),
            );
          }),
        );
      }
    } else {
      const lista = LOJA_ITENS.filter((i) => i.slot === aba);
      painel = h(
        'div',
        { class: 'tq-pecas-grade' },
        lista.map((item) => {
          const possui = item.gratis || itens.has(item.id);
          const equipado = av[aba] === item.id;
          const previewCfg = { ...av, [aba]: item.id };
          return h(
            'button',
            {
              type: 'button',
              class: `tq-peca-card ${equipado ? 'ativo' : ''} ${!possui ? 'travado' : ''}`.trim(),
              onClick: () => {
                if (possui) {
                  liberarSom();
                  atualizar((st) => equiparItem(st, aba, item.id));
                  bipe('curto');
                  toast(t('avatar_salvo', null, lang));
                  desenhar(true);
                } else {
                  ctx.navegar('#/loja');
                }
              },
            },
            renderAvatar(previewCfg, { tamanho: 72 }),
            h('strong', null, nomeItem(item, lang)),
            equipado
              ? h('span', { class: 'tq-tag-ok' }, icone('check', { tamanho: 13 }), ' ', t('equipado', null, lang))
              : possui
                ? h('span', { class: 'tq-tag-neutro' }, item.gratis ? t('gratis', null, lang) : t('equipar', null, lang))
                : h('span', { class: 'tq-tag-preco' }, gemaSvg(13), ' ', String(item.preco)),
          );
        }),
      );
    }

    raiz.replaceChildren(
      h('header', { class: 'tq-header-pagina' }, h('h1', null, t('avatar_titulo', null, lang)), h('p', null, t('avatar_sub', null, lang))),
      h(
        'div',
        { class: 'tq-studio-grid' },
        h(
          'div',
          { class: 'tq-card tq-studio-palco' },
          renderAvatar(av, { tamanho: 196, animar }),
          h('p', { class: 'tq-studio-nome' }, e.perfil.nome || (lang === 'en' ? 'Trail Hero' : 'Aventureiro(a)')),
          h('a', { href: '#/loja', class: 'tq-btn tq-btn-roxo tq-btn-bloco' }, gemaSvg(18), ' ', t('ir_loja', null, lang)),
        ),
        h(
          'div',
          { class: 'tq-card tq-studio-painel' },
          h(
            'div',
            { class: 'tq-tabs' },
            ABAS_STUDIO.map((a) =>
              h(
                'button',
                {
                  type: 'button',
                  class: `tq-tab ${aba === a.id ? 'ativo' : ''}`.trim(),
                  onClick: () => {
                    aba = a.id;
                    desenhar(false);
                  },
                },
                t(a.label, null, lang),
              ),
            ),
          ),
          painel,
        ),
      ),
    );
  }

  desenhar(false);
  return {
    titulo: t('nav_avatar', null, 'pt'),
    aba: 'avatar',
    conteudo: raiz,
  };
}
