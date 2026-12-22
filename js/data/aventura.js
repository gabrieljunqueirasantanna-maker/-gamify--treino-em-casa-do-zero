// Dados do modo Trilha Quest: 6 coaches em cartoon, opções do avatar modular,
// itens da loja de cristais e tabela de recompensas estilo Duolingo.

export const RECOMPENSAS = {
  treino: { cristais: 25, xp: 50 },
  caminhada: { cristais: 15, xp: 30 },
  pausa: { cristais: 5, xp: 10 },
  copoAguaXp: 2,
  metaAgua: { cristais: 10, xp: 25 },
  habito: { cristais: 2, xp: 5 },
  todosHabitos: { cristais: 5, xp: 15 },
  subirNivel: { cristais: 30, xp: 40 },
  conquista: { cristais: 25, xp: 35 },
  sequencia7: { cristais: 50, xp: 50 },
  sequencia30: { cristais: 150, xp: 150 },
  bauDiario: { cristais: 30, xp: 40 },
  maxFreezes: 2,
  precoFreeze: 200,
  precoBoost: 100,
  boostMinutos: 15,
};

// 6 coaches diversos em estilo cartoon (retratos gerados por IA em icons/coaches/).
export const COACHES = [
  {
    id: 'leo',
    nome: 'Léo',
    imagem: 'icons/coaches/leo.jpg',
    cor: '#ff6f61',
    fundo: '#ffe9dc',
    vibe: { pt: 'Divertido & glam', en: 'Playful & hyped' },
    bio: {
      pt: 'Carismático, leve e sempre pronto para comemorar cada rep com você.',
      en: 'Charming, bright, and always cheering every rep with sparkle.',
    },
    falas: {
      ola: {
        pt: 'Chegou o ícone! Bora brilhar na trilha hoje?',
        en: 'Look who showed up! Ready to shine on the trail today?',
      },
      treino: {
        pt: 'Postura linda, respiração suave e zero drama — você arrasa!',
        en: 'Gorgeous form, smooth breath, zero drama — you got this!',
      },
      agua: {
        pt: 'Gole d’água agora! Hidratação é o melhor glow-up grátis.',
        en: 'Take a sip! Hydration is literally the best free glow-up.',
      },
      descanso: {
        pt: 'Respira e sacode os ombros. Descansar também constrói força!',
        en: 'Breathe and roll those shoulders. Rest builds strength too!',
      },
      parabens: {
        pt: 'SIM! Entregou tudo e ainda serviu consistência!',
        en: 'YES! You crushed it and served pure consistency!',
      },
      freeze: {
        pt: 'Seu gelinho salvou o dia — a chama segue vivíssima!',
        en: 'Your Streak Freeze saved the day — the flame lives on!',
      },
    },
  },
  {
    id: 'rosa',
    nome: 'Dona Rosa',
    imagem: 'icons/coaches/rosa.jpg',
    cor: '#0d9488',
    fundo: '#fff3c4',
    vibe: { pt: 'Sabedoria & sorriso', en: 'Warm & wise' },
    bio: {
      pt: 'Energia boa, bom humor e o melhor conselho para ir no seu tempo.',
      en: 'Warm laughs, grounded wisdom, and steady encouragement.',
    },
    falas: {
      ola: {
        pt: 'Bom te ver, coração! Um passo de cada vez a gente vai longe.',
        en: 'So lovely to see you! One gentle step takes us far.',
      },
      treino: {
        pt: 'Sem pressa: movimento bem feito vale mais que movimento corrido.',
        en: 'No rush at all: clean form beats rushing every time.',
      },
      agua: {
        pt: 'Já bebeu sua aguinha hoje? O corpo agradece na hora!',
        en: 'Did you sip your water yet? Your body loves you for it!',
      },
      descanso: {
        pt: 'Senta um tiquinho, solta o ar e sente o coração acalmar.',
        en: 'Pause a moment, exhale slow, and let your heart settle.',
      },
      parabens: {
        pt: 'Que orgulho bonito! Você cuidou de você hoje.',
        en: 'How wonderfully proud I am! You cared for yourself today.',
      },
      freeze: {
        pt: 'Imprevisto acontece com todo mundo. Seguimos firmes!',
        en: 'Life happens to everyone. Onward we go!',
      },
    },
  },
  {
    id: 'kaito',
    nome: 'Kaito',
    imagem: 'icons/coaches/kaito.jpg',
    cor: '#059669',
    fundo: '#dff3ff',
    vibe: { pt: 'Foco & calma', en: 'Calm & precise' },
    bio: {
      pt: 'Calmo e preciso: transforma respiração e controle em força real.',
      en: 'Steady and sharp: turns breath and control into real strength.',
    },
    falas: {
      ola: {
        pt: 'Mente leve, coluna neutra. Vamos para uma sessão limpa.',
        en: 'Calm mind, tall spine. Let us build a clean session.',
      },
      treino: {
        pt: 'Controle a descida, solte o ar na subida. Perfeito.',
        en: 'Control the way down, exhale on the way up. Crisp.',
      },
      agua: {
        pt: 'Água ajuda o foco e o músculo. Marque mais um copo.',
        en: 'Water sharpens focus and muscles. Log another glass.',
      },
      descanso: {
        pt: 'Inspire em quatro, expire em seis. Próxima série será melhor.',
        en: 'Inhale for four, exhale for six. Next set will feel smoother.',
      },
      parabens: {
        pt: 'Consistência silenciosa vence qualquer pressa. Excelente.',
        en: 'Quiet consistency beats urgency every time. Well done.',
      },
      freeze: {
        pt: 'Sequência protegida. Volte ao ritmo com tranquilidade.',
        en: 'Streak protected. Return to rhythm with peace of mind.',
      },
    },
  },
  {
    id: 'maya',
    nome: 'Maya',
    imagem: 'icons/coaches/maya.jpg',
    cor: '#d97706',
    fundo: '#efe9fb',
    vibe: { pt: 'Garra & alegria', en: 'Bold & joyful' },
    bio: {
      pt: 'Energia lá em cima provando que força é para todo corpo.',
      en: 'High-energy adaptive athlete proving strength is for every body.',
    },
    falas: {
      ola: {
        pt: 'Pronto para mais uma vitória? Seu corpo é capaz de muito!',
        en: 'Ready for another win? Your body can do amazing things!',
      },
      treino: {
        pt: 'Adapte o que precisar, celebre cada rep. Força é presença!',
        en: 'Adapt what you need, own every rep. Showing up is power!',
      },
      agua: {
        pt: 'Meta de água na mira! Cada copo já soma XP na conta.',
        en: 'Water goal in sight! Every glass adds XP straight up.',
      },
      descanso: {
        pt: 'Recarregando as baterias para voltar ainda mais gigante.',
        en: 'Recharging the batteries to come back even stronger.',
      },
      parabens: {
        pt: 'Show de força! Você acabou de subir o seu próprio padrão.',
        en: 'Pure power! You just raised your own bar.',
      },
      freeze: {
        pt: 'Escudo ativado! Hoje a gente retoma com sorriso no rosto.',
        en: 'Shield worked! Today we bounce back smiling.',
      },
    },
  },
  {
    id: 'tico',
    nome: 'Tico',
    imagem: 'icons/coaches/tico.jpg',
    cor: '#a83e72',
    fundo: '#fcead7',
    vibe: { pt: 'Gente boa & acolhedor', en: 'Kind & cozy' },
    bio: {
      pt: 'Zero julgamento, muita risada e ritmo gentil de verdade.',
      en: 'Zero judgment, big laughs, and truly sustainable pacing.',
    },
    falas: {
      ola: {
        pt: 'E aí, parceiro! Fazer dez minutos já ganha de ficar parado.',
        en: 'Hey buddy! Even ten minutes beats doing nothing.',
      },
      treino: {
        pt: 'Vai no seu conforto. Sobrar fôlego hoje garante amanhã!',
        en: 'Stay comfortable. Saving energy today keeps tomorrow fun!',
      },
      agua: {
        pt: 'Pausa pro copo d’água — simples, barato e campeão.',
        en: 'Water break — simple, refreshing, champion move.',
      },
      descanso: {
        pt: 'Respira fundo, parceiro. A gente não tá apostando corrida.',
        en: 'Deep breath, friend. This is a lifelong walk, not a sprint.',
      },
      parabens: {
        pt: 'Mandou bem demais! Já pode sorrir que o dever tá feito.',
        en: 'Crushed it, friend! Time to smile — mission done.',
      },
      freeze: {
        pt: 'Fica tranquilo: seu gelinho segurou a barra por você.',
        en: 'All good! Your freeze held the fort for you.',
      },
    },
  },
  {
    id: 'zuri',
    nome: 'Zuri',
    imagem: 'icons/coaches/zuri.jpg',
    cor: '#7c3aed',
    fundo: '#dafaf0',
    vibe: { pt: 'Turbo & missões', en: 'Bold & speedy' },
    bio: {
      pt: 'Ama metas, recordes, baús diários e sequências invictas.',
      en: 'Loves daily quests, streaks, chests, and high-five energy.',
    },
    falas: {
      ola: {
        pt: 'Missões fresquinhas no ar! Bora encher esse bolso de cristais.',
        en: 'Fresh quests just dropped! Let us stack some crystals.',
      },
      treino: {
        pt: 'Ritmo firme! Cada série te deixa mais perto do próximo baú.',
        en: 'Keep it moving! Every set brings that chest closer.',
      },
      agua: {
        pt: 'Combo de água ativado! Mais um copo para liberar o bônus.',
        en: 'Hydration combo active! One more cup unlocks the bonus.',
      },
      descanso: {
        pt: 'Cronômetro correndo. Solta as pernas e prepara o foco.',
        en: 'Timer ticking. Shake it out and lock back in.',
      },
      parabens: {
        pt: 'É recorde de atitude! Bora conferir as missões e o baú!',
        en: 'Big energy! Go check your quests and treasure chest!',
      },
      freeze: {
        pt: 'Sequência intacta graças ao gelo! Hoje é dia de revanche.',
        en: 'Streak saved by ice! Today is comeback time.',
      },
    },
  },
];

export function coachPorId(id) {
  return COACHES.find((c) => c.id === id) || COACHES[0];
}

// Opções grátis do avatar modular SVG.
export const AVATAR_OPCOES = {
  peles: [
    { id: 'porcelana', cor: '#fde2cf', sombra: '#ecc2a6' },
    { id: 'clara', cor: '#f5cfa9', sombra: '#dba87d' },
    { id: 'dourada', cor: '#e3b07c', sombra: '#c28c56' },
    { id: 'oliva', cor: '#c9935f', sombra: '#a6713f' },
    { id: 'caramelo', cor: '#ab7043', sombra: '#87532d' },
    { id: 'bronze', cor: '#8b532f', sombra: '#6a3c1f' },
    { id: 'ebano', cor: '#63371e', sombra: '#472512' },
    { id: 'fantasia_lilas', cor: '#c4b5fd', sombra: '#9b87f5' },
  ],
  coresCabelo: [
    { id: 'preto', cor: '#1f232b' },
    { id: 'castanho', cor: '#5a3825' },
    { id: 'loiro', cor: '#d9a441' },
    { id: 'ruivo', cor: '#b84b2c' },
    { id: 'grisalho', cor: '#a8b0bc' },
    { id: 'rosa', cor: '#ec4899' },
    { id: 'azul', cor: '#0ea5e9' },
    { id: 'roxo', cor: '#7c3aed' },
  ],
  cabelos: [
    { id: 'curto', pt: 'Curto', en: 'Short' },
    { id: 'cacheado', pt: 'Cacheado', en: 'Curly' },
    { id: 'ondulado', pt: 'Ondulado', en: 'Wavy' },
    { id: 'fade', pt: 'Fade', en: 'Fade' },
    { id: 'bob', pt: 'Chanel', en: 'Bob' },
    { id: 'longo', pt: 'Longo', en: 'Long' },
    { id: 'coques', pt: 'Coques', en: 'Buns' },
    { id: 'trancas', pt: 'Tranças', en: 'Braids' },
    { id: 'espetado', pt: 'Arrepiado', en: 'Spiky' },
    { id: 'careca', pt: 'Careca', en: 'Bald' },
  ],
  olhos: [
    { id: 'alegre', pt: 'Alegre', en: 'Happy' },
    { id: 'piscando', pt: 'Piscada', en: 'Wink' },
    { id: 'sorriso', pt: 'Radiante', en: 'Beaming' },
    { id: 'estrela', pt: 'Brilhante', en: 'Sparkly' },
    { id: 'calmo', pt: 'Zen', en: 'Calm' },
    { id: 'determinado', pt: 'Foco', en: 'Focused' },
  ],
  detalhes: [
    { id: 'nenhum', pt: 'Nenhum', en: 'None' },
    { id: 'bochecha', pt: 'Corado', en: 'Blush' },
    { id: 'sardas', pt: 'Sardas', en: 'Freckles' },
    { id: 'barba', pt: 'Barba', en: 'Beard' },
    { id: 'bigode', pt: 'Bigode', en: 'Mustache' },
    { id: 'oculos', pt: 'Óculos', en: 'Glasses' },
  ],
  fundos: [
    { id: 'ceu', cor: '#d7efff' },
    { id: 'menta', cor: '#d4f7e4' },
    { id: 'pessego', cor: '#ffe7d4' },
    { id: 'lavanda', cor: '#e9e1ff' },
    { id: 'limao', cor: '#f0f9cc' },
    { id: 'rosa', cor: '#ffe0ee' },
    { id: 'sol', cor: '#fff2be' },
    { id: 'noite', cor: '#1f2a44' },
  ],
};

// Itens da loja de cristais (roupas, cabeça, acessórios, brilho e poderes).
export const LOJA_ITENS = [
  // Poderes (consumíveis)
  { id: 'streak_freeze', tipo: 'poder', preco: RECOMPENSAS.precoFreeze, pt: 'Gelo de sequência', en: 'Streak Freeze', descPt: 'Protege sua sequência automaticamente se você perder 1 dia (máx. 2).', descEn: 'Auto-saves your streak if you miss 1 day (hold up to 2).' },
  { id: 'xp_boost', tipo: 'poder', preco: RECOMPENSAS.precoBoost, pt: 'Poção 2× XP', en: '2× XP Potion', descPt: 'Dobra todo o XP pelos próximos 15 minutos.', descEn: 'Doubles all XP earned for the next 15 minutes.' },

  // Roupas
  { id: 'roupa_basica', slot: 'roupa', gratis: true, preco: 0, cor: '#58cc02', pt: 'Camiseta verde', en: 'Emerald tee' },
  { id: 'roupa_regata', slot: 'roupa', gratis: true, preco: 0, cor: '#1cb0f6', pt: 'Regata céu', en: 'Sky tank' },
  { id: 'roupa_moletom', slot: 'roupa', preco: 90, cor: '#ff9600', pt: 'Moletom solar', en: 'Sunny hoodie' },
  { id: 'roupa_pride', slot: 'roupa', preco: 120, cor: 'pride', pt: 'Regata Pride', en: 'Pride tank' },
  { id: 'roupa_varsity', slot: 'roupa', preco: 160, cor: '#7c3aed', pt: 'Jaqueta varsity', en: 'Varsity jacket' },
  { id: 'roupa_tropical', slot: 'roupa', preco: 140, cor: '#0d9488', pt: 'Camisa tropical', en: 'Tropical shirt' },
  { id: 'roupa_capa', slot: 'roupa', preco: 240, cor: '#ef4444', pt: 'Camisa herói', en: 'Hero cape tee' },
  { id: 'roupa_campeao', slot: 'roupa', preco: 320, cor: '#eab308', pt: 'Regata campeã', en: 'Gold singlet' },

  // Cabeça
  { id: 'chapeu_nenhum', slot: 'chapeu', gratis: true, preco: 0, pt: 'Sem chapéu', en: 'None' },
  { id: 'chapeu_faixa', slot: 'chapeu', gratis: true, preco: 0, pt: 'Faixa esportiva', en: 'Headband' },
  { id: 'chapeu_bone', slot: 'chapeu', preco: 80, pt: 'Boné azul', en: 'Sky cap' },
  { id: 'chapeu_bucket', slot: 'chapeu', preco: 110, pt: 'Bucket hat', en: 'Bucket hat' },
  { id: 'chapeu_sapinho', slot: 'chapeu', preco: 150, pt: 'Touca sapinho', en: 'Frog hat' },
  { id: 'chapeu_flores', slot: 'chapeu', preco: 130, pt: 'Coroa de flores', en: 'Flower wreath' },
  { id: 'chapeu_gatinho', slot: 'chapeu', preco: 140, pt: 'Orelhas de gato', en: 'Cat ears' },
  { id: 'chapeu_coroa', slot: 'chapeu', preco: 280, pt: 'Coroa dourada', en: 'Gold crown' },

  // Acessórios
  { id: 'acessorio_nenhum', slot: 'acessorio', gratis: true, preco: 0, pt: 'Sem acessório', en: 'None' },
  { id: 'acessorio_argolas', slot: 'acessorio', gratis: true, preco: 0, pt: 'Argolas douradas', en: 'Gold hoops' },
  { id: 'acessorio_sol', slot: 'acessorio', preco: 90, pt: 'Óculos escuros', en: 'Sunglasses' },
  { id: 'acessorio_estrela', slot: 'acessorio', preco: 150, pt: 'Óculos estrela', en: 'Star shades' },
  { id: 'acessorio_fone', slot: 'acessorio', preco: 170, pt: 'Fone brilhante', en: 'Sparkle headset' },
  { id: 'acessorio_pride_pin', slot: 'acessorio', preco: 70, pt: 'Broche Pride', en: 'Pride pin' },
  { id: 'acessorio_apito', slot: 'acessorio', preco: 100, pt: 'Apito de coach', en: 'Coach whistle' },

  // Brilho / Aura
  { id: 'aura_nenhuma', slot: 'aura', gratis: true, preco: 0, pt: 'Sem brilho', en: 'None' },
  { id: 'aura_gotinha', slot: 'aura', preco: 110, pt: 'Mascote gotinha', en: 'Droplet buddy' },
  { id: 'aura_cristais', slot: 'aura', preco: 160, pt: 'Brilho cristal', en: 'Crystal glow' },
  { id: 'aura_confete', slot: 'aura', preco: 180, pt: 'Chuva de confete', en: 'Confetti burst' },
  { id: 'aura_arcoiris', slot: 'aura', preco: 240, pt: 'Anel arco-íris', en: 'Rainbow ring' },
  { id: 'aura_louros', slot: 'aura', preco: 300, pt: 'Louros dourados', en: 'Golden laurel' },
];

export const ITENS_INICIAIS = LOJA_ITENS.filter((i) => i.gratis).map((i) => i.id);

export function avatarPadrao() {
  return {
    pele: 'dourada',
    cabelo: 'cacheado',
    corCabelo: 'castanho',
    olhos: 'alegre',
    detalhe: 'bochecha',
    fundo: 'ceu',
    chapeu: 'chapeu_nenhum',
    roupa: 'roupa_basica',
    acessorio: 'acessorio_nenhum',
    aura: 'aura_nenhuma',
  };
}

export function aventuraPadrao() {
  return {
    cristais: 60,
    xpExtra: 0,
    freezes: 1,
    diasCongelados: [],
    boostAte: null,
    agua: {},
    coach: { modo: 'rodizio', id: 'leo' },
    avatar: avatarPadrao(),
    itens: [...ITENS_INICIAIS],
    resgates: [],
    nosConcluidos: [],
    vozesCustom: {},
    conversaoRetroativaFeita: false,
  };
}

export function itemLoja(id) {
  return LOJA_ITENS.find((i) => i.id === id) || null;
}

export function nomeItem(item, lang = 'pt') {
  return lang === 'en' ? item.en : item.pt;
}
