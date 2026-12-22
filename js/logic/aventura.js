// Lógica do modo Trilha Quest: XP, nível, cristais, conversão entre modos,
// sequência com Gelo automático, bônus de água, missões diárias e loja.

import { addDias, hojeISO } from '../core/datas.js';
import { COACHES, LOJA_ITENS, RECOMPENSAS, coachPorId, itemLoja } from '../data/aventura.js';
import { MAPA_TRILHA, UNIDADES, noDoMapa } from '../data/mapa.js';
import { pesoAtual, pesoInicial } from './estatisticas.js';
import { metaAgua } from './nutricao.js';
import { pausasDoDia } from './pausas.js';
import { niveisConquistados } from './progressao.js';

export function multiplicadorXp(estado, agora = Date.now()) {
  const ate = estado?.aventura?.boostAte;
  if (!ate) return 1;
  return Date.parse(ate) > agora ? 2 : 1;
}

export function boostAtivo(estado, agora = Date.now()) {
  return multiplicadorXp(estado, agora) > 1;
}

export function metaAguaMl(estado) {
  const peso = pesoAtual(estado) ?? pesoInicial(estado);
  const litros = metaAgua(peso);
  if (!litros) return 2000;
  return Math.max(1500, Math.min(4500, Math.round((litros * 1000) / 250) * 250));
}

export function aguaDoDia(estado, hoje = hojeISO()) {
  const reg = estado?.aventura?.agua?.[hoje] || {};
  const meta = metaAguaMl(estado);
  const ml = Math.max(0, Number(reg.ml) || 0);
  const copoMl = Math.max(100, Math.min(750, Number(reg.copoMl) || 250));
  const fracao = meta > 0 ? Math.min(1, ml / meta) : 0;
  const coposMeta = Math.max(1, Math.ceil(meta / copoMl));
  const copos = Math.floor(ml / copoMl);
  return { ml, meta, copoMl, fracao, copos, coposMeta, batida: ml >= meta, bonusPago: Boolean(reg.bonusPago) };
}

export function registrarAgua(estado, deltaMl, hoje = hojeISO(), agora = Date.now()) {
  const av = estado.aventura;
  if (!av.agua || typeof av.agua !== 'object') av.agua = {};
  const atual = aguaDoDia(estado, hoje);
  const novoMl = Math.max(0, Math.min(10000, atual.ml + deltaMl));
  const antesCopos = Math.floor(Math.min(atual.ml, atual.meta) / atual.copoMl);
  const depoisCopos = Math.floor(Math.min(novoMl, atual.meta) / atual.copoMl);
  let xpGanho = 0;
  let cristaisGanhos = 0;
  let bateuMetaAgora = false;

  const mult = multiplicadorXp(estado, agora);
  if (depoisCopos > antesCopos) {
    xpGanho += (depoisCopos - antesCopos) * RECOMPENSAS.copoAguaXp * mult;
    av.xpExtra += xpGanho;
  }

  let bonusPago = atual.bonusPago;
  if (novoMl >= atual.meta && !bonusPago) {
    bonusPago = true;
    bateuMetaAgora = true;
    const bonusXp = RECOMPENSAS.metaAgua.xp * mult;
    xpGanho += bonusXp;
    cristaisGanhos += RECOMPENSAS.metaAgua.cristais;
    av.xpExtra += bonusXp;
    av.cristais += RECOMPENSAS.metaAgua.cristais;
    const chave = `agua-meta:${hoje}`;
    if (!av.resgates.includes(chave)) av.resgates.push(chave);
  }

  av.agua[hoje] = { ml: novoMl, copoMl: atual.copoMl, bonusPago };

  // Sincroniza com o hábito "agua" do modo Clássico ao bater a meta.
  if (novoMl >= atual.meta) {
    const lista = new Set(estado.habitos[hoje] || []);
    lista.add('agua');
    estado.habitos[hoje] = [...lista];
  }

  return { ml: novoMl, meta: atual.meta, xpGanho, cristaisGanhos, bateuMetaAgora };
}

export function definirCopoAgua(estado, copoMl, hoje = hojeISO()) {
  const av = estado.aventura;
  if (!av.agua || typeof av.agua !== 'object') av.agua = {};
  const atual = aguaDoDia(estado, hoje);
  av.agua[hoje] = { ml: atual.ml, copoMl: Math.max(100, Math.min(750, Math.round(copoMl))), bonusPago: atual.bonusPago };
}

export function xpTotal(estado) {
  const treinos = (estado.treinos || []).length * RECOMPENSAS.treino.xp;
  const caminhadas = (estado.caminhadas || []).length * RECOMPENSAS.caminhada.xp;
  let totalPausas = 0;
  for (const v of Object.values(estado.pausas || {})) totalPausas += Number(v) || 0;
  const pausasXp = totalPausas * RECOMPENSAS.pausa.xp;
  const niveisXp = niveisConquistados(estado) * RECOMPENSAS.subirNivel.xp;
  const extra = Number(estado?.aventura?.xpExtra) || 0;
  return treinos + caminhadas + pausasXp + niveisXp + extra;
}

// Curva gentil de níveis: 1→2 = 100 XP, 2→3 = 140 XP, 3→4 = 180 XP...
export function nivelJogador(xp) {
  let nivel = 1;
  let resto = Math.max(0, Math.round(xp));
  let precisa = 100;
  while (resto >= precisa) {
    resto -= precisa;
    nivel += 1;
    precisa = 100 + (nivel - 1) * 40;
  }
  return { nivel, xpNoNivel: resto, precisa, progresso: precisa ? resto / precisa : 0 };
}

function diasAtivos(estado) {
  const set = new Set();
  for (const t of estado.treinos || []) if (t?.data) set.add(t.data);
  for (const c of estado.caminhadas || []) if (c?.data) set.add(c.data);
  for (const [d, qtd] of Object.entries(estado.pausas || {})) if (Number(qtd) > 0) set.add(d);
  for (const [d, lista] of Object.entries(estado.habitos || {})) if (Array.isArray(lista) && lista.length > 0) set.add(d);
  for (const [d, reg] of Object.entries(estado?.aventura?.agua || {})) if (reg && reg.ml >= 250) set.add(d);
  return set;
}

// Aplica automaticamente Gelos de Sequência para dias perdidos recentes (até 7 dias atrás).
export function aplicarFreezesAutomaticos(estado, hoje = hojeISO()) {
  const ativos = diasAtivos(estado);
  const av = estado.aventura;
  const congelados = new Set(av.diasCongelados || []);
  const salvos = [];

  // Só protege se houver atividade anterior e o usuário tiver Gelo equipado.
  if (ativos.size === 0 || av.freezes <= 0) return salvos;

  // Encontra o último dia ativo antes de hoje (olhando até 4 dias para trás).
  for (let delta = 1; delta <= 4; delta += 1) {
    const d = addDias(hoje, -delta);
    if (ativos.has(d) || congelados.has(d)) break;
    // Existe algum dia ativo imediatamente antes dessa lacuna?
    const existeAntes = [1, 2, 3].some((k) => {
      const ant = addDias(d, -k);
      return ativos.has(ant) || congelados.has(ant);
    });
    if (existeAntes && av.freezes > 0) {
      av.freezes -= 1;
      congelados.add(d);
      salvos.push(d);
    }
  }
  av.diasCongelados = [...congelados].sort();
  return salvos;
}

export function streakAtual(estado, hoje = hojeISO()) {
  const ativos = diasAtivos(estado);
  const congelados = new Set(estado?.aventura?.diasCongelados || []);
  let dia = ativos.has(hoje) ? hoje : addDias(hoje, -1);
  let total = 0;
  let usouFreeze = false;
  let guarda = 0;
  while (guarda < 4000) {
    if (ativos.has(dia)) {
      total += 1;
      dia = addDias(dia, -1);
    } else if (congelados.has(dia)) {
      usouFreeze = true;
      dia = addDias(dia, -1);
    } else {
      break;
    }
    guarda += 1;
  }
  return { dias: total, ativoHoje: ativos.has(hoje), protegidoHoje: congelados.has(addDias(hoje, -1)), usouFreeze };
}

export function calendarioSequencia(estado, hoje = hojeISO(), quantidade = 14) {
  const ativos = diasAtivos(estado);
  const congelados = new Set(estado?.aventura?.diasCongelados || []);
  return Array.from({ length: quantidade }, (_, i) => {
    const data = addDias(hoje, -(quantidade - 1 - i));
    return {
      data,
      ativo: ativos.has(data),
      congelado: congelados.has(data),
      hoje: data === hoje,
    };
  });
}

// Conversão única e justa do histórico Clássico -> Trilha Quest (sem duplicar).
export function converterEstatisticasRetroativas(estado) {
  const av = estado.aventura;
  if (av.conversaoRetroativaFeita) return { convertido: false, cristais: 0, xp: 0 };

  const treinos = (estado.treinos || []).length;
  const caminhadas = (estado.caminhadas || []).length;
  const niveis = niveisConquistados(estado);
  const conquistas = Object.keys(estado.conquistas || {}).length;
  let totalPausas = 0;
  for (const v of Object.values(estado.pausas || {})) totalPausas += Number(v) || 0;

  const bonusCristais =
    treinos * RECOMPENSAS.treino.cristais +
    caminhadas * RECOMPENSAS.caminhada.cristais +
    Math.min(200, totalPausas * RECOMPENSAS.pausa.cristais) +
    niveis * RECOMPENSAS.subirNivel.cristais +
    conquistas * RECOMPENSAS.conquista.cristais;

  if (bonusCristais > 0) {
    av.cristais += bonusCristais;
    // Marca itens históricos como já resgatados para nunca pagar duas vezes.
    for (const t of estado.treinos || []) if (t?.id) av.resgates.push(`treino:${t.id}`);
    for (const c of estado.caminhadas || []) if (c?.id) av.resgates.push(`caminhada:${c.id}`);
    for (const id of Object.keys(estado.conquistas || {})) av.resgates.push(`conquista:${id}`);
    av.resgates.push(`niveis-pagos:${niveis}`);
  }
  av.conversaoRetroativaFeita = true;
  return { convertido: bonusCristais > 0, cristais: bonusCristais, xp: xpTotal(estado) };
}

// Credita cristais de novos treinos, caminhadas, conquistas, níveis e marcos de sequência.
export function resgatarRecompensasPendentes(estado, hoje = hojeISO()) {
  const av = estado.aventura;
  const pagos = new Set(av.resgates);
  let cristais = 0;
  let xp = 0;
  const eventos = [];

  for (const t of estado.treinos || []) {
    if (!t?.id) continue;
    const chave = `treino:${t.id}`;
    if (!pagos.has(chave)) {
      pagos.add(chave);
      cristais += RECOMPENSAS.treino.cristais;
      xp += RECOMPENSAS.treino.xp;
      eventos.push('treino');
    }
  }
  for (const c of estado.caminhadas || []) {
    if (!c?.id) continue;
    const chave = `caminhada:${c.id}`;
    if (!pagos.has(chave)) {
      pagos.add(chave);
      cristais += RECOMPENSAS.caminhada.cristais;
      xp += RECOMPENSAS.caminhada.xp;
      eventos.push('caminhada');
    }
  }
  for (const id of Object.keys(estado.conquistas || {})) {
    const chave = `conquista:${id}`;
    if (!pagos.has(chave)) {
      pagos.add(chave);
      cristais += RECOMPENSAS.conquista.cristais;
      xp += RECOMPENSAS.conquista.xp;
      eventos.push('conquista');
    }
  }

  const nvAtual = niveisConquistados(estado);
  const nvPagoAntigo = [...pagos].reduce((max, k) => {
    if (!k.startsWith('niveis-pagos:')) return max;
    return Math.max(max, Number(k.split(':')[1]) || 0);
  }, 0);
  if (nvAtual > nvPagoAntigo) {
    const diff = nvAtual - nvPagoAntigo;
    cristais += diff * RECOMPENSAS.subirNivel.cristais;
    pagos.add(`niveis-pagos:${nvAtual}`);
    eventos.push('nivel');
  }

  const seq = streakAtual(estado, hoje).dias;
  if (seq >= 7 && !pagos.has('marco:seq7')) {
    pagos.add('marco:seq7');
    cristais += RECOMPENSAS.sequencia7.cristais;
    av.xpExtra += RECOMPENSAS.sequencia7.xp;
    eventos.push('seq7');
  }
  if (seq >= 30 && !pagos.has('marco:seq30')) {
    pagos.add('marco:seq30');
    cristais += RECOMPENSAS.sequencia30.cristais;
    av.xpExtra += RECOMPENSAS.sequencia30.xp;
    eventos.push('seq30');
  }

  if (cristais > 0) av.cristais += cristais;
  av.resgates = [...pagos];
  return { cristais, xp, eventos };
}

function hashDia(iso) {
  let h = 0;
  for (let i = 0; i < iso.length; i += 1) h = (h * 31 + iso.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// 3 missões diárias no estilo Duolingo (sempre incluindo a missão de água!).
export function missoesDoDia(estado, hoje = hojeISO()) {
  const resgates = new Set(estado?.aventura?.resgates || []);
  const fezTreino = (estado.treinos || []).some((t) => t.data === hoje);
  const fezCaminhada = (estado.caminhadas || []).some((c) => c.data === hoje);
  const pausas = pausasDoDia(estado, hoje);
  const habitos = (estado.habitos?.[hoje] || []).length;
  const agua = aguaDoDia(estado, hoje);
  const variacao = hashDia(hoje) % 2;

  const q1 = {
    id: `m-mov:${hoje}`,
    tituloPt: 'Complete 1 treino ou caminhada',
    tituloEn: 'Finish 1 workout or walk',
    atual: fezTreino || fezCaminhada ? 1 : 0,
    alvo: 1,
    cristais: 20,
    xp: 25,
    icone: 'forca',
  };
  const q2 = {
    id: `m-agua:${hoje}`,
    tituloPt: 'Bata 100% da sua meta de água',
    tituloEn: 'Hit 100% of your water goal',
    atual: Math.min(agua.ml, agua.meta),
    alvo: agua.meta,
    unidade: 'ml',
    cristais: 15,
    xp: 20,
    icone: 'agua',
  };
  const q3 =
    variacao === 0
      ? {
          id: `m-hab:${hoje}`,
          tituloPt: 'Marque 3 hábitos de hoje',
          tituloEn: 'Check off 3 daily habits',
          atual: Math.min(habitos, 3),
          alvo: 3,
          cristais: 15,
          xp: 20,
          icone: 'check',
        }
      : {
          id: `m-pausa:${hoje}`,
          tituloPt: 'Faça 2 pausas ativas (2 min)',
          tituloEn: 'Complete 2 active breaks',
          atual: Math.min(pausas, 2),
          alvo: 2,
          cristais: 15,
          xp: 20,
          icone: 'relogio',
        };

  const missoes = [q1, q2, q3].map((m) => ({
    ...m,
    concluida: m.atual >= m.alvo,
    resgatada: resgates.has(m.id),
    progresso: m.alvo ? Math.min(1, m.atual / m.alvo) : 0,
  }));

  const bauId = `bau:${hoje}`;
  const todasFeitas = missoes.every((m) => m.concluida);
  return {
    missoes,
    bau: {
      id: bauId,
      liberado: todasFeitas,
      aberto: resgates.has(bauId),
      concluidas: missoes.filter((m) => m.concluida).length,
      cristais: RECOMPENSAS.bauDiario.cristais,
      xp: RECOMPENSAS.bauDiario.xp,
    },
  };
}

export function resgatarMissao(estado, idMissao, hoje = hojeISO()) {
  const { missoes } = missoesDoDia(estado, hoje);
  const m = missoes.find((x) => x.id === idMissao);
  if (!m || !m.concluida || m.resgatada) return null;
  const mult = multiplicadorXp(estado);
  estado.aventura.cristais += m.cristais;
  estado.aventura.xpExtra += m.xp * mult;
  estado.aventura.resgates.push(m.id);
  return { cristais: m.cristais, xp: m.xp * mult };
}

export function resgatarBauDiario(estado, hoje = hojeISO()) {
  const { bau } = missoesDoDia(estado, hoje);
  if (!bau.liberado || bau.aberto) return null;
  const mult = multiplicadorXp(estado);
  estado.aventura.cristais += bau.cristais;
  estado.aventura.xpExtra += bau.xp * mult;
  estado.aventura.resgates.push(bau.id);
  return { cristais: bau.cristais, xp: bau.xp * mult };
}

export function comprarItem(estado, itemId, agora = Date.now()) {
  const item = itemLoja(itemId);
  if (!item) return { ok: false, motivo: 'inexistente' };
  const av = estado.aventura;

  if (item.id === 'streak_freeze') {
    if (av.freezes >= RECOMPENSAS.maxFreezes) return { ok: false, motivo: 'limite' };
    if (av.cristais < item.preco) return { ok: false, motivo: 'saldo' };
    av.cristais -= item.preco;
    av.freezes += 1;
    return { ok: true, item };
  }
  if (item.id === 'xp_boost') {
    if (boostAtivo(estado, agora)) return { ok: false, motivo: 'ativo' };
    if (av.cristais < item.preco) return { ok: false, motivo: 'saldo' };
    av.cristais -= item.preco;
    av.boostAte = new Date(agora + RECOMPENSAS.boostMinutos * 60 * 1000).toISOString();
    return { ok: true, item };
  }
  if (av.itens.includes(item.id)) return { ok: false, motivo: 'possuido' };
  if (av.cristais < item.preco) return { ok: false, motivo: 'saldo' };
  av.cristais -= item.preco;
  av.itens.push(item.id);
  return { ok: true, item };
}

export function equiparItem(estado, slot, itemId) {
  const item = itemLoja(itemId);
  if (!item || item.slot !== slot) return false;
  if (!item.gratis && !estado.aventura.itens.includes(itemId)) return false;
  estado.aventura.avatar[slot] = itemId;
  return true;
}

export function escolherCoach(estado, semente = '') {
  const cfg = estado?.aventura?.coach || { modo: 'rodizio', id: 'leo' };
  if (cfg.modo === 'unico') return coachPorId(cfg.id);
  const idx = hashDia(`${hojeISO()}:${semente}`) % COACHES.length;
  return COACHES[idx];
}

// ---------- Mapa gigante sequencial (8 unidades, bloqueio estrito) ----------
function garantirNosConcluidos(estado) {
  if (!estado.aventura) return [];
  if (!Array.isArray(estado.aventura.nosConcluidos)) estado.aventura.nosConcluidos = [];
  return estado.aventura.nosConcluidos;
}

// Estado de cada nó da trilha: 'feito', 'atual' (único novo desbloqueado) ou 'bloqueado'.
export function estadoNoMapa(estado) {
  const feitosSet = new Set(garantirNosConcluidos(estado));
  let atualIdx = MAPA_TRILHA.findIndex((n) => !feitosSet.has(n.id));
  if (atualIdx === -1) atualIdx = MAPA_TRILHA.length; // todos os nós concluídos!
  const mapaStatus = new Map();
  for (let i = 0; i < MAPA_TRILHA.length; i += 1) {
    const no = MAPA_TRILHA[i];
    if (feitosSet.has(no.id)) mapaStatus.set(no.id, 'feito');
    else if (i === atualIdx) mapaStatus.set(no.id, 'atual');
    else mapaStatus.set(no.id, 'bloqueado');
  }
  const atualNo = atualIdx < MAPA_TRILHA.length ? MAPA_TRILHA[atualIdx] : null;
  const unidadeAtual = atualNo ? atualNo.unidade : UNIDADES[UNIDADES.length - 1].numero;
  return {
    feitosSet,
    atualIdx,
    atualNo,
    unidadeAtual,
    total: MAPA_TRILHA.length,
    concluidos: feitosSet.size,
    progresso: MAPA_TRILHA.length ? feitosSet.size / MAPA_TRILHA.length : 0,
    mapaStatus,
    completo: atualIdx >= MAPA_TRILHA.length,
  };
}

export function podeAcessarNo(estado, noId) {
  const st = estadoNoMapa(estado);
  const status = st.mapaStatus.get(noId);
  return status === 'atual' || status === 'feito';
}

export function resumoMapa(estado) {
  const st = estadoNoMapa(estado);
  const porUnidade = UNIDADES.map((u) => {
    const nos = MAPA_TRILHA.filter((n) => n.unidade === u.numero);
    const feitos = nos.filter((n) => st.feitosSet.has(n.id)).length;
    const desbloqueada = nos.some((n) => st.mapaStatus.get(n.id) !== 'bloqueado');
    return {
      numero: u.numero,
      total: nos.length,
      feitos,
      desbloqueada,
      atual: st.unidadeAtual === u.numero,
      completa: feitos >= nos.length && nos.length > 0,
    };
  });
  return { ...st, porUnidade };
}

// Conclui um nó respeitando rigorosamente o desbloqueio sequencial.
// Nós já feitos podem ser repetidos no modo prática (+5 XP, sem duplicar baú).
export function concluirNoMapa(estado, noId, { pratica = false, agora = Date.now() } = {}) {
  const no = noDoMapa(noId);
  if (!no) return { ok: false, motivo: 'inexistente' };

  const st = estadoNoMapa(estado);
  const status = st.mapaStatus.get(noId);
  if (status === 'bloqueado') return { ok: false, motivo: 'bloqueado' };

  const av = estado.aventura;
  const mult = multiplicadorXp(estado, agora);

  if (status === 'feito' || pratica) {
    const xpPratica = 5 * mult;
    av.xpExtra += xpPratica;
    return { ok: true, pratica: true, no, xp: xpPratica, cristais: 0, proximoNo: st.atualNo };
  }

  const lista = garantirNosConcluidos(estado);
  lista.push(no.id);
  const xp = Math.round((no.xp || 20) * mult);
  const cristais = Math.round(no.cristais || 10);
  av.xpExtra += xp;
  av.cristais += cristais;

  // Sincroniza nível da trilha no modo Clássico quando completar um nó de exercício real.
  if (no.tipo === 'exercicio' && no.trilhaId && no.nivelNum) {
    const atualNv = Number(estado.niveis?.[no.trilhaId]) || 1;
    if (no.nivelNum > atualNv) {
      if (!estado.niveis || typeof estado.niveis !== 'object') estado.niveis = {};
      estado.niveis[no.trilhaId] = no.nivelNum;
    }
  }

  const depois = estadoNoMapa(estado);
  return {
    ok: true,
    pratica: false,
    no,
    xp,
    cristais,
    proximoNo: depois.atualNo,
    unidadeConcluida: no.tipo === 'bau' ? no.unidade : null,
  };
}

// Quando um nó opcional de pausa/caminhada está aberto como o nó ATUAL,
// concluir a pausa ou caminhada no app original também destrava o próximo nó!
export function concluirNoAtualSeTipo(estado, tipo) {
  const st = estadoNoMapa(estado);
  if (!st.atualNo || st.atualNo.tipo !== tipo) return null;
  return concluirNoMapa(estado, st.atualNo.id);
}

// Conversão conservadora Clássico -> Trilha Quest: só marca como feitos os primeiros nós
// sequenciais de exercício cujos níveis já foram superados (nunca abre o mapa inteiro).
export function sincronizarNosClassicos(estado) {
  const lista = garantirNosConcluidos(estado);
  if (lista.length > 0) return 0;
  const treinosFeitos = (estado.treinos || []).length;
  if (treinosFeitos === 0) return 0;
  let adicionados = 0;
  for (const no of MAPA_TRILHA) {
    if (no.tipo === 'exercicio' && no.trilhaId && no.nivelNum) {
      const nvAtual = Number(estado.niveis?.[no.trilhaId]) || 1;
      // Só pré-conclui níveis estritamente anteriores ao atual na Unidade 1.
      if (no.unidade === 1 && no.nivelNum < nvAtual) {
        lista.push(no.id);
        adicionados += 1;
      } else {
        break;
      }
    } else {
      break;
    }
  }
  return adicionados;
}

export function alternarModo(estado, novoModo) {
  estado.config.modo = novoModo === 'aventura' ? 'aventura' : 'classico';
  if (estado.config.modo === 'aventura') {
    sincronizarNosClassicos(estado);
    return converterEstatisticasRetroativas(estado);
  }
  return { convertido: false, cristais: 0, xp: 0 };
}

export function resumoConversao(estado) {
  const treinos = (estado.treinos || []).length;
  const caminhadas = (estado.caminhadas || []).length;
  const niveis = niveisConquistados(estado);
  const xp = xpTotal(estado);
  const lvl = nivelJogador(xp);
  return { treinos, caminhadas, niveis, xp, nivel: lvl.nivel };
}

export { LOJA_ITENS };
