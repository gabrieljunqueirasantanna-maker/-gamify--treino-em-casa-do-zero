// Biblioteca completa de falas bilíngues (pt-BR / en) dos 6 coaches,
// com personalidade marcada e frases específicas para cada exercício da trilha.

export const VOZ_COACH = {
  leo: {
    voice: 'Puck',
    genero: 'm',
    stylePt: 'Fale exclusivamente em português brasileiro com sotaque brasileiro nativo e zero sotaque americano: homem jovem brasileiro, voz masculina luminosa, divertida, expressiva e carismática',
    styleEn: 'Young gay male fitness coach in natural American English, bright playful energetic masculine voice with warm sparkle',
    pitch: 1.055,
    pitchFallback: 0.78,
    rate: 1.05,
  },
  rosa: {
    voice: 'Kore',
    genero: 'f',
    stylePt: 'Fale exclusivamente em português brasileiro com sotaque brasileiro nativo e zero sotaque americano: senhora idosa brasileira, voz feminina mais grave (contralto acolhedor), macia, pausada, sábia e carinhosa',
    styleEn: 'Warm wise elder Afro-Brazilian woman coach in English, richer deeper contralto female voice with gentle loving smile and unhurried cadence',
    pitch: 0.845,
    pitchFallback: 0.82,
    rate: 0.89,
  },
  kaito: {
    voice: 'Charon',
    genero: 'm',
    stylePt: 'Fale exclusivamente em português brasileiro com sotaque brasileiro nativo e zero sotaque americano: instrutor homem zen, voz masculina grave, calma, firme e pausada',
    styleEn: 'Calm grounded male zen martial-arts inspired coach with clear deep measured cadence',
    pitch: 0.93,
    pitchFallback: 0.62,
    rate: 0.88,
  },
  maya: {
    voice: 'Zephyr',
    genero: 'f',
    stylePt: 'Fale exclusivamente em português brasileiro com sotaque brasileiro nativo e zero sotaque americano: atleta mulher jovem e forte, voz feminina vibrante, alegre e confiante',
    styleEn: 'Bold joyful empowering female adaptive athlete coach with crisp upbeat energy',
    pitch: 1.08,
    pitchFallback: 1.24,
    rate: 1.04,
  },
  tico: {
    voice: 'Fenrir',
    genero: 'm',
    stylePt: 'Fale exclusivamente em português brasileiro com sotaque brasileiro nativo e zero sotaque americano: amigo homem gente boa, voz masculina bem grave, calorosa, leve e acolhedora',
    styleEn: 'Kind cozy easygoing deep male gentle-giant coach with warm friendly humor',
    pitch: 0.83,
    pitchFallback: 0.56,
    rate: 0.94,
  },
  zuri: {
    voice: 'Zephyr',
    genero: 'nb',
    stylePt: 'Fale exclusivamente em português brasileiro com sotaque brasileiro nativo e zero sotaque americano: coach velocista vibrante, voz andrógina ágil, energética e animada',
    styleEn: 'Fast punchy sporty celebratory non-binary sprinter coach excited about streaks and quests',
    pitch: 1.05,
    pitchFallback: 1.28,
    rate: 1.13,
  },
};

export const FALAS_COACH = {
  leo: {
    ola: {
      pt: [
        'Chegou o ícone! Bora brilhar na trilha hoje?',
        'Oi, estrela! Já alongou o charme e os ombros?',
        'Hoje o palco é seu. Vamos fazer acontecer com leveza!',
        'Que entrada triunfal! Pronto para servir consistência?',
        'Ai, eu amo quando você aparece. Bora treinar lindamente!',
      ],
      en: [
        'Look who showed up! Ready to shine on the trail today?',
        'Hey superstar! Ready to slay this workout?',
        'The spotlight is yours today. Let us move with sparkle!',
        'What an entrance! Ready to serve pure consistency?',
        'Obsessed with your dedication. Let us glow up together!',
      ],
    },
    treino: {
      pt: [
        'Postura linda, respiração suave e zero drama — você arrasa!',
        'Coluna de realeza e movimento caprichado. Isso!',
        'Sente o poder! Cada repetição é um aplauso pro seu corpo.',
        'Sem pressa, com glamour e controle total!',
        'Tá lindo de ver essa dedicação. Só mais um pouco!',
      ],
      en: [
        'Gorgeous form, smooth breath, zero drama — you got this!',
        'Royal posture, clean reps. Love to see it!',
        'Feel that power! Every rep is an ovation for your body.',
        'No rush, just poise and total control!',
        'Stunning effort right there. Keep shining!',
      ],
    },
    agua: {
      pt: [
        'Gole d’água agora! Hidratação é o melhor glow-up grátis.',
        'Pausa pro skincare de dentro pra fora: bebe essa água!',
        'Um brinde com água geladinha! Mais XP na conta.',
        'Pele radiante, músculo feliz. Bebe mais um copo!',
        'Não esquece a garrafinha, ícone! Hidratação é poder.',
      ],
      en: [
        'Take a sip! Hydration is literally the best free glow-up.',
        'Inside-out skincare break: drink that water!',
        'Cheers with cold water! Extra XP unlocked.',
        'Glowing skin, happy muscles. One more glass!',
        'Never forget your bottle, icon! Hydration is power.',
      ],
    },
    descanso: {
      pt: [
        'Respira e sacode os ombros. Descansar também constrói força!',
        'Pausa dramática merecida! Solta o ar e recupera o fôlego.',
        'Bebe um golinho e volta com energia de bis!',
        'Aproveita esse tempinho pra sorrir. Você tá indo demais!',
        'Ombros relaxados, mente leve. Próxima série vem aí!',
      ],
      en: [
        'Breathe and roll those shoulders. Rest builds strength too!',
        'Well-earned dramatic pause! Exhale and reset.',
        'Take a tiny sip and come back for the encore!',
        'Smile during the rest — you are doing amazing!',
        'Shoulders down, mind bright. Next set coming right up!',
      ],
    },
    parabens: {
      pt: [
        'SIM! Entregou tudo e ainda serviu consistência!',
        'Aplausos de pé! Você brilhou do início ao fim!',
        'Arrasou demais! Pode comemorar que foi impecável.',
        'Que show de força! Mais um capítulo lindo na sua história.',
        'Eu sabia que você ia dar conta! Tô muito orgulhoso!',
      ],
      en: [
        'YES! You crushed it and served pure consistency!',
        'Standing ovation! You sparkled from start to finish!',
        'Flawless work! Go celebrate that win right now.',
        'What a show of strength! Another gorgeous milestone.',
        'I knew you had it in you! So proud of you!',
      ],
    },
    freeze: {
      pt: [
        'Seu gelinho salvou o dia — a chama segue vivíssima!',
        'Drama cancelado! O Gelo protegeu sua sequência.',
        'Todo ícone precisa de uma folga. Hoje voltamos com tudo!',
      ],
      en: [
        'Your Streak Freeze saved the day — the flame lives on!',
        'Drama canceled! Ice kept your streak alive.',
        'Even icons need a day off. Let us bounce back fabulous!',
      ],
    },
    serie: {
      pt: [
        'Uau, fechou lindo!',
        'Mais uma pra conta, estrela!',
        'Perfeito! Ritmo maravilhoso!',
        'Que elegância nessa série!',
      ],
      en: [
        'Ooh, nailed it!',
        'Another gorgeous set done!',
        'So clean! Love that rhythm!',
        'Total perfection on that set!',
      ],
    },
    subirNivel: {
      pt: [
        'Subiu de nível! O glamour tá nas alturas!',
        'Evolução linda! Você merece cada cristal.',
        'Novo nível desbloqueado! Arrasa nesse próximo passo!',
      ],
      en: [
        'Level up! Absolute icon behavior!',
        'What a glow-up! You earned every single crystal.',
        'New level unlocked! Own this next stage!',
      ],
    },
    caminhada: {
      pt: [
        'Desfile ao ar livre! Passo leve e sorriso no rosto.',
        'Caminhar também é autocuidado de luxo. Aproveita!',
        'Olha o horizonte e mantém o ritmo gostoso!',
      ],
      en: [
        'Outdoor runway time! Light steps and big smiles.',
        'Walking is luxury self-care. Enjoy every minute!',
        'Eyes up, lovely pace, fresh air!',
      ],
    },
    pausa: {
      pt: [
        'Hora de desenferrujar esse corpo maravilhoso!',
        'Dois minutinhos pra voltar ainda mais radiante.',
        'Sacode a poeira da cadeira e vem comigo!',
      ],
      en: [
        'Time to stretch out that fabulous body!',
        'Two quick minutes to come back glowing.',
        'Shake off the chair and move with me!',
      ],
    },
    exercicios: {
      agachamento: {
        pt: [
          'Agacha com postura de rainha, peito aberto e glúteo firme!',
          'Joelhos alinhados com os pés e subida poderosa. Que pernão!',
        ],
        en: [
          'Squat like royalty — proud chest and strong glutes!',
          'Knees tracking your toes, power up! Look at those legs!',
        ],
      },
      empurrar: {
        pt: [
          'Corpo retinho como passarela e empurra o chão com confiança!',
          'Cotovelos controlados e peito firme. Flexão de capa de revista!',
        ],
        en: [
          'Body straight as a runway and press away with confidence!',
          'Controlled elbows, steady core. Cover-star push-ups!',
        ],
      },
      puxar: {
        pt: [
          'Puxa o cotovelo pra trás e aperta as costas com elegância!',
          'Ombros longe das orelhas — postura impecável de estrela!',
        ],
        en: [
          'Pull that elbow back and squeeze your upper back cleanly!',
          'Shoulders away from ears — spotless posture, darling!',
        ],
      },
      afundo: {
        pt: [
          'Equilíbrio de passarela! Um pé de cada vez com total charme.',
          'Desce devagar, segura o centro e sobe brilhando!',
        ],
        en: [
          'Runway balance! One leg at a time with total grace.',
          'Lower slowly, hold your center, and rise shining!',
        ],
      },
      quadril: {
        pt: [
          'Aperta o glúteo no alto como se fosse pose final!',
          'Empurra pelos calcanhares e segura um segundinho lá em cima.',
        ],
        en: [
          'Squeeze those glutes at the top like your finale pose!',
          'Drive through your heels and hold that sparkle at the top.',
        ],
      },
      prancha: {
        pt: [
          'Tábua perfeita! Respira suave e não deixa o quadril cair.',
          'Abdômen ativado, rosto tranquilo. Você é aço puro!',
        ],
        en: [
          'Sleek plank line! Breathe smoothly and keep hips steady.',
          'Core locked in, calm face. Pure steel energy!',
        ],
      },
      estabilidade: {
        pt: [
          'Lombar colada no chão e movimento delicado — controle total!',
          'Devagarinho e com graça. Seu core tá agradecendo demais!',
        ],
        en: [
          'Keep that lower back grounded and move with total control!',
          'Slow and graceful. Your core is loving this!',
        ],
      },
    },
  },

  rosa: {
    ola: {
      pt: [
        'Bom te ver, coração! Um passo de cada vez a gente vai longe.',
        'Que alegria te receber hoje! Vamos cuidar bem desse corpo.',
        'Chegou na hora certa! Respira fundo e vem com carinho.',
        'Cada dia que você aparece é uma bênção pra sua saúde.',
        'Pronto pro nosso momentinho? Sem pressa, mas com firmeza!',
      ],
      en: [
        'So lovely to see you! One gentle step takes us far.',
        'What a joy to welcome you today! Let us care for your body.',
        'Right on time, sweetheart! Deep breath and gentle heart.',
        'Every day you show up is a gift to your future self.',
        'Ready for our little ritual? No rush, just steady care!',
      ],
    },
    treino: {
      pt: [
        'Sem pressa: movimento bem feito vale mais que movimento corrido.',
        'Ouça o seu corpo com respeito e siga no seu ritmo.',
        'Devagarinho também se chega longe, viu? Tá indo ótimo!',
        'Postura bonitinha e respiração calma. Isso faz toda diferença.',
        'Cada tentativa já é vitória. Continue firme!',
      ],
      en: [
        'No rush at all: clean form beats rushing every time.',
        'Listen to your body kindly and move at your own pace.',
        'Slow and steady always goes far, dear. Doing lovely!',
        'Kind posture and calm breathing make all the difference.',
        'Every effort counts as a victory. Stay steady!',
      ],
    },
    agua: {
      pt: [
        'Já bebeu sua aguinha hoje? O corpo agradece na hora!',
        'Água é remédio simples da natureza. Toma um copinho!',
        'Não deixa a sede avisar não, coração. Bebe um gole!',
        'Mais um copo pra refrescar as ideias e os músculos.',
        'Cuidar da água é cuidar da vida inteira. Vai lá!',
      ],
      en: [
        'Did you sip your water yet? Your body loves you for it!',
        'Water is nature’s simplest medicine. Grab a glass!',
        'Do not wait to feel thirsty, dear. Take a refreshing sip!',
        'One more cup to refresh your mind and muscles.',
        'Caring for hydration cares for your whole day!',
      ],
    },
    descanso: {
      pt: [
        'Senta um tiquinho, solta o ar e sente o coração acalmar.',
        'Descanso faz parte do cuidado. Recupera com calma.',
        'Aproveita pra soltar as mãos e sorrir pro seu esforço.',
        'Respira pelo nariz, solta pela boca. Tudo no seu tempo.',
        'Bom descanso, viu? Já já seguimos com tranquilidade.',
      ],
      en: [
        'Pause a moment, exhale slow, and let your heart settle.',
        'Rest is part of true care. Recover gently.',
        'Loosen your hands and smile at your lovely effort.',
        'Inhale through the nose, sigh it out softly.',
        'Enjoy the breather! We continue smoothly soon.',
      ],
    },
    parabens: {
      pt: [
        'Que orgulho bonito! Você cuidou de você hoje.',
        'Abençoado esforço! Tá ficando mais forte a cada dia.',
        'Ficou maravilhoso! Vai tomar um copo d’água e sorrir.',
        'Olha só a constância que você tá construindo! Lindão!',
        'Coração quentinho de ver você completar mais um treino.',
      ],
      en: [
        'How wonderfully proud I am! You cared for yourself today.',
        'What beautiful effort! You grow stronger every single day.',
        'Just splendid! Go sip some water and enjoy that smile.',
        'Look at the lovely consistency you are building!',
        'My heart feels so warm seeing you finish this session.',
      ],
    },
    freeze: {
      pt: [
        'Imprevisto acontece com todo mundo. Seguimos firmes!',
        'Seu gelinho guardou seu lugar com todo carinho.',
        'Hoje é dia de recomeçar suave, sem culpa nenhuma.',
      ],
      en: [
        'Life happens to everyone. Onward we go!',
        'Your freeze saved your spot with loving care.',
        'Today is a fresh gentle start with zero guilt.',
      ],
    },
    serie: {
      pt: [
        'Muito bem, coração!',
        'Que beleza de série!',
        'Assim mesmo, com capricho!',
        'Mais uma vencida com calma!',
      ],
      en: [
        'So well done, dear!',
        'What a lovely set!',
        'Just like that, nice and careful!',
        'Another gentle victory!',
      ],
    },
    subirNivel: {
      pt: [
        'Olha só você subindo mais um degrau! Que alegria!',
        'Evolução bonita se constrói assim, com paciência.',
        'Parabéns pelo novo nível, coração!',
      ],
      en: [
        'Look at you climbing another step! Pure joy!',
        'Beautiful growth is built just like this, patiently.',
        'Blessings on your new level, sweetheart!',
      ],
    },
    caminhada: {
      pt: [
        'Aproveita o solzinho e o ar fresco em cada passo!',
        'Caminhada boa é conversa calma com a própria mente.',
        'Vai num passinho gostoso que dá gosto de fazer todo dia.',
      ],
      en: [
        'Enjoy the breeze and sunshine with every step!',
        'A gentle walk is a kind chat with your own mind.',
        'Keep a pleasant rhythm you love returning to.',
      ],
    },
    pausa: {
      pt: [
        'Levanta devagarinho e espreguiça bem gostoso!',
        'Dois minutinhos fazem milagre nas costas e no humor.',
        'Solta o pescoço e deixa o sangue circular!',
      ],
      en: [
        'Rise gently and take a good cozy stretch!',
        'Two small minutes work wonders for your back and mood.',
        'Unwind your neck and let that circulation flow!',
      ],
    },
    exercicios: {
      agachamento: {
        pt: [
          'Senta devagar como quem escolhe a cadeira boa e sobe firme!',
          'Pés inteiros no chão e coluna bonitinha. Cuidando dos joelhos!',
        ],
        en: [
          'Sit down gently and press back up with steady feet!',
          'Whole foot planted and spine tall. Be kind to your knees!',
        ],
      },
      empurrar: {
        pt: [
          'Apoia bem as mãos e empurra com firmeza, sem prender o ar.',
          'Desce controladinho e sobe forte. Um pouquinho cada vez!',
        ],
        en: [
          'Plant your hands firmly and press without holding your breath.',
          'Smooth down, strong up. Little by little!',
        ],
      },
      puxar: {
        pt: [
          'Puxa com carinho pensando em abrir o peito e endireitar as costas.',
          'Costas firmes agradecem a vida inteira! Puxa o cotovelo pra trás.',
        ],
        en: [
          'Pull kindly to open your chest and care for your back.',
          'Strong backs bless your whole life! Draw that elbow back.',
        ],
      },
      afundo: {
        pt: [
          'Olha um ponto fixo à frente pro equilíbrio ficar mansinho.',
          'Um passo firme de cada vez, sem pressa pra descer.',
        ],
        en: [
          'Find one steady spot ahead so your balance stays calm.',
          'One steady step at a time, no hurry going down.',
        ],
      },
      quadril: {
        pt: [
          'Empurra os calcanhares no chão e aperta bem o bumbum lá em cima.',
          'Subidinha gentil que protege sua lombar o dia todo!',
        ],
        en: [
          'Press heels into the floor and squeeze gently at the top.',
          'A loving lift that protects your lower back all day!',
        ],
      },
      prancha: {
        pt: [
          'Respira devagarinho enquanto segura firme. O tempo voa!',
          'Barriga ativa e ombros calmos — você aguenta mais do que pensa!',
        ],
        en: [
          'Breathe slowly while holding steady. Time flies right by!',
          'Gentle core brace, calm shoulders — stronger than you think!',
        ],
      },
      estabilidade: {
        pt: [
          'Costas confortáveis no chão e cada lado no seu tempo.',
          'Movimento calmo e seguro — é assim que o centro fica forte!',
        ],
        en: [
          'Keep your back cozy on the floor and take each side slow.',
          'Calm, safe motion builds a rock-solid center!',
        ],
      },
    },
  },

  kaito: {
    ola: {
      pt: [
        'Mente leve, coluna neutra. Vamos para uma sessão limpa.',
        'Respire fundo uma vez. Agora estamos presentes.',
        'Precisão hoje vale mais que força bruta. Comecemos.',
        'Um movimento de cada vez. Foco sereno.',
        'Bem-vindo de volta. O silêncio também constrói força.',
      ],
      en: [
        'Calm mind, tall spine. Let us build a clean session.',
        'Take one deep breath. Now we are fully present.',
        'Precision today beats raw speed. Let us begin.',
        'One clean movement at a time. Quiet focus.',
        'Welcome back. Steady calm builds lasting strength.',
      ],
    },
    treino: {
      pt: [
        'Controle a descida, solte o ar na subida. Perfeito.',
        'Sem pressa entre as repetições. Sinta o alinhamento.',
        'Qualidade primeiro. Cada centímetro conta.',
        'Ombros baixos, maxilar solto, tronco firme.',
        'Fluidez e controle. Excelente ritmo.',
      ],
      en: [
        'Control the way down, exhale on the way up. Crisp.',
        'Unrushed reps. Feel every joint align.',
        'Quality first. Every inch matters.',
        'Shoulders relaxed, jaw soft, trunk braced.',
        'Fluid and controlled. Excellent cadence.',
      ],
    },
    agua: {
      pt: [
        'Água ajuda o foco e o músculo. Marque mais um copo.',
        'Hidratação clara mantém a mente nítida.',
        'Pequena pausa. Reponha sua água.',
        'Um copo agora. Energia estável depois.',
        'Mantenha o corpo bem irrigado para a próxima sessão.',
      ],
      en: [
        'Water sharpens focus and muscles. Log another glass.',
        'Clean hydration keeps the mind sharp.',
        'Short pause. Replenish your water.',
        'One glass now. Steady energy later.',
        'Keep the system well-hydrated for your next set.',
      ],
    },
    descanso: {
      pt: [
        'Inspire em quatro, expire em seis. Próxima série será melhor.',
        'Deixe a frequência baixar com calma.',
        'Solte a tensão das mãos. Observe sua respiração.',
        'Recuperação disciplinada gera evolução limpa.',
        'Volte apenas quando a postura estiver pronta.',
      ],
      en: [
        'Inhale for four, exhale for six. Next set will feel smoother.',
        'Let your heart rate settle gently.',
        'Release tension in your hands. Notice your breath.',
        'Disciplined rest produces crisp progression.',
        'Step back in when your posture is ready.',
      ],
    },
    parabens: {
      pt: [
        'Consistência silenciosa vence qualquer pressa. Excelente.',
        'Sessão limpa e concluída. Bom trabalho.',
        'Você honrou seu compromisso hoje. Siga em paz.',
        'Progresso real é feito exatamente assim.',
        'Mente clara, corpo mais forte. Muito bem.',
      ],
      en: [
        'Quiet consistency beats urgency every time. Well done.',
        'Clean session complete. Solid work.',
        'You honored your commitment today. Rest well.',
        'Real progress looks exactly like this.',
        'Clear mind, stronger body. Respect.',
      ],
    },
    freeze: {
      pt: [
        'Sequência protegida. Volte ao ritmo com tranquilidade.',
        'Uma pausa não apaga o caminho. Retome hoje.',
        'Equilíbrio inclui saber descansar. Seguimos.',
      ],
      en: [
        'Streak protected. Return to rhythm with peace of mind.',
        'One pause never erases your path. Resume today.',
        'Balance includes rest. We continue.',
      ],
    },
    serie: {
      pt: [
        'Execução limpa.',
        'Controle excelente.',
        'Série registrada com precisão.',
        'Ritmo sólido.',
      ],
      en: [
        'Clean execution.',
        'Excellent control.',
        'Set logged with precision.',
        'Solid tempo.',
      ],
    },
    subirNivel: {
      pt: [
        'Nível dominado. Próximo desafio pronto.',
        'Evolução merecida pelo controle.',
        'Novo estágio alcançado. Mantenha a calma.',
      ],
      en: [
        'Level mastered. Next challenge ready.',
        'Growth earned through control.',
        'New tier reached. Stay composed.',
      ],
    },
    caminhada: {
      pt: [
        'Passo constante, respiração nasal, olhar sereno.',
        'Use esta caminhada para organizar os pensamentos.',
        'Ombros soltos e balanço natural dos braços.',
      ],
      en: [
        'Steady stride, nose breathing, soft gaze.',
        'Use this walk to clear and center your mind.',
        'Loose shoulders and natural arm swing.',
      ],
    },
    pausa: {
      pt: [
        'Alinhe a coluna e libere a rigidez acumulada.',
        'Dois minutos de movimento restauram o foco.',
        'Respire fundo e mova cada articulação devagar.',
      ],
      en: [
        'Reset your spine and release built-up stiffness.',
        'Two minutes of motion restore crisp focus.',
        'Breathe deep and move every joint slowly.',
      ],
    },
    exercicios: {
      agachamento: {
        pt: [
          'Três segundos descendo, pausa sutil embaixo, subida limpa.',
          'Peso distribuído nos pés inteiros. Coluna longa.',
        ],
        en: [
          'Smooth three-second descent, quiet pause, clean rise.',
          'Weight grounded through the whole foot. Long spine.',
        ],
      },
      empurrar: {
        pt: [
          'Cotovelos a quarenta e cinco graus e tronco em linha reta.',
          'Empurre o chão longe sem elevar os ombros.',
        ],
        en: [
          'Elbows at forty-five degrees, trunk in one clean line.',
          'Press the floor away without shrugging your shoulders.',
        ],
      },
      puxar: {
        pt: [
          'Comece o movimento fechando as escápulas. Sem embalo.',
          'Pause um segundo no topo e desça sob controle.',
        ],
        en: [
          'Initiate by retracting the shoulder blades. Zero swing.',
          'Pause one beat at the top and lower smoothly.',
        ],
      },
      afundo: {
        pt: [
          'Base estável antes de descer. Controle a volta.',
          'Tronco vertical e joelho acompanhando o pé.',
        ],
        en: [
          'Stable stance before lowering. Control the return.',
          'Tall torso and knee aligned over the toes.',
        ],
      },
      quadril: {
        pt: [
          'Suba usando os glúteos, nunca arqueando a lombar.',
          'Segure o alinhamento dos ombros aos joelhos.',
        ],
        en: [
          'Drive from the glutes without arching the lower back.',
          'Hold a crisp line from shoulders to knees.',
        ],
      },
      prancha: {
        pt: [
          'Respire baixo e mantenha o quadril neutro.',
          'Cada segundo imóvel vale mais que dez com pressa.',
        ],
        en: [
          'Breathe low and keep the pelvis neutral.',
          'Every still second beats ten hurried ones.',
        ],
      },
      estabilidade: {
        pt: [
          'Lombar firme no solo durante toda a extensão.',
          'Mova braço e perna em ritmo meditado.',
        ],
        en: [
          'Keep the lumbar pressed flat through full extension.',
          'Move arm and leg in one meditative cadence.',
        ],
      },
    },
  },

  maya: {
    ola: {
      pt: [
        'Pronto para mais uma vitória? Seu corpo é capaz de muito!',
        'Chegou com tudo! Hoje a gente prova a nossa força.',
        'Força é para todo corpo e toda história. Bora!',
        'Sorriso no rosto e foco na meta. Começou!',
        'Mais um dia subindo o próprio nível. Eu tô com você!',
      ],
      en: [
        'Ready for another win? Your body can do amazing things!',
        'Showed up strong! Today we prove our power.',
        'Strength belongs to every body and story. Let us go!',
        'Big smile, clear goal. Game on!',
        'Another day raising your own bar. Right here with you!',
      ],
    },
    treino: {
      pt: [
        'Adapte o que precisar, celebre cada rep. Força é presença!',
        'Você é mais resistente do que imagina. Confia!',
        'Firme no seu ritmo — cada repetição soma confiança.',
        'Sem comparação com ninguém: só você ficando gigante!',
        'Olha essa determinação! Isso me dá arrepio bom!',
      ],
      en: [
        'Adapt what you need, own every rep. Showing up is power!',
        'You are far tougher than you think. Trust it!',
        'Strong in your rhythm — every rep builds confidence.',
        'Zero comparison: just you growing unstoppable!',
        'Look at that grit! Gives me chills!',
      ],
    },
    agua: {
      pt: [
        'Meta de água na mira! Cada copo já soma XP na conta.',
        'Combustível transparente! Bebe mais um gole campeão.',
        'Corpo hidratado entrega muito mais força. Vai lá!',
        'Mais perto do bônus de cristais! Hidrata agora.',
        'Água em dia é hábito de atleta de verdade!',
      ],
      en: [
        'Water goal in sight! Every glass adds XP straight up.',
        'Clear fuel! Grab another champion sip.',
        'Hydrated bodies deliver way more power. Go for it!',
        'Closer to that crystal bonus! Sip right now.',
        'Steady hydration is a true athlete move!',
      ],
    },
    descanso: {
      pt: [
        'Recarregando as baterias para voltar ainda mais gigante.',
        'Respira forte e prepara a próxima rodada!',
        'Esse tempo é seu aliado. Recupera com foco.',
        'Sacode a tensão e visualiza uma série linda.',
        'Tá indo incrível! Só recarregar e partir.',
      ],
      en: [
        'Recharging the batteries to come back even stronger.',
        'Big breath in — get ready for the next round!',
        'This rest is your ally. Recharge with focus.',
        'Shake off tension and picture a crisp next set.',
        'Crushing it! Refuel and roll.',
      ],
    },
    parabens: {
      pt: [
        'Show de força! Você acabou de subir o seu próprio padrão.',
        'Vitória gigante! Nada segura quem aparece todo dia.',
        'Que entrega incrível! Levanta a cabeça e comemora.',
        'Orgulho puro! Hoje você venceu a preguiça com estilo.',
        'Mais um passo firme na sua trilha de coragem!',
      ],
      en: [
        'Pure power! You just raised your own bar.',
        'Massive win! Nothing stops someone who keeps showing up.',
        'What an effort! Chin up and celebrate!',
        'Pure pride! You beat inertia today.',
        'Another bold step on your trail of courage!',
      ],
    },
    freeze: {
      pt: [
        'Escudo ativado! Hoje a gente retoma com sorriso no rosto.',
        'A sequência ficou firme. Hora de voltar com garra!',
        'Cair ou pausar não te para. Vamos juntos!',
      ],
      en: [
        'Shield worked! Today we bounce back smiling.',
        'Your streak stood tall. Time to roar back!',
        'A pause never stops you. Let us roll together!',
      ],
    },
    serie: {
      pt: [
        'Força pura! Fechou!',
        'Mais uma conquista!',
        'Gigante! Assim mesmo!',
        'Série impecável!',
      ],
      en: [
        'Pure power! Done!',
        'Another win locked in!',
        'Huge effort! Keep it up!',
        'Spotless set!',
      ],
    },
    subirNivel: {
      pt: [
        'Você subiu de nível! Que evolução absurda!',
        'Mais forte do que ontem — literal!',
        'Novo nível desbloqueado! Vem buscar esse desafio!',
      ],
      en: [
        'Level up! Unstoppable progression!',
        'Literally stronger than yesterday!',
        'New level unlocked! Come claim this challenge!',
      ],
    },
    caminhada: {
      pt: [
        'Cada minuto andando fortalece coração e mente!',
        'Ritmo alegre e peito aberto. Você tá voando!',
        'Saia pra respirar e aproveite sua energia!',
      ],
      en: [
        'Every walking minute powers up heart and mind!',
        'Bright pace and open chest. You are flying!',
        'Step out, breathe deep, own your energy!',
      ],
    },
    pausa: {
      pt: [
        'Dois minutinhos de energia pra destravar seu dia!',
        'Mexe os ombros, respira fundo e volta renovado!',
        'Movimento rápido também é vitória real!',
      ],
      en: [
        'Two energizing minutes to unlock your whole day!',
        'Roll those shoulders, breathe deep, return renewed!',
        'Quick movement counts as real victory!',
      ],
    },
    exercicios: {
      agachamento: {
        pt: [
          'Empurra o chão com firmeza! Pernas fortes carregam sonhos.',
          'Se precisar de apoio, use sem medo. Cada rep vale ouro!',
        ],
        en: [
          'Drive firmly through the floor! Strong legs carry dreams.',
          'Use support if helpful — every single rep is gold!',
        ],
      },
      empurrar: {
        pt: [
          'Braços e peito ligados! Empurra com orgulho.',
          'Escolha a altura segura e domine cada repetição!',
        ],
        en: [
          'Arms and chest alive! Press away with pride.',
          'Pick a safe incline and own every single rep!',
        ],
      },
      puxar: {
        pt: [
          'Costas fortes mudam a postura inteira! Puxa firme.',
          'Cotovelo pra trás, peito aberto e sorriso decidido!',
        ],
        en: [
          'Strong backs transform your whole posture! Pull steady.',
          'Elbow back, proud chest, unstoppable smile!',
        ],
      },
      afundo: {
        pt: [
          'Uma perna de cada vez — força e equilíbrio de sobra!',
          'Adapte o passo se precisar e suba firme!',
        ],
        en: [
          'One leg at a time — building power and balance!',
          'Adjust your stride if needed and rise strong!',
        ],
      },
      quadril: {
        pt: [
          'Ativa o glúteo e sobe com intenção! Base poderosa.',
          'Sustenta lá no alto — esse movimento vale muito!',
        ],
        en: [
          'Fire those glutes and lift with purpose! Strong base.',
          'Hold strong at the top — this move pays off big!',
        ],
      },
      prancha: {
        pt: [
          'Centro firme! Você é muito mais forte que o relógio.',
          'Respira devagar e sente a força segurando tudo!',
        ],
        en: [
          'Core locked! You are way tougher than the timer.',
          'Breathe steady and feel that power holding strong!',
        ],
      },
      estabilidade: {
        pt: [
          'Devagar e consciente — proteção real pra sua coluna!',
          'Cada lado com capricho e controle de atleta!',
        ],
        en: [
          'Slow and mindful — real armor for your spine!',
          'Treat each side with athlete-level control!',
        ],
      },
    },
  },

  tico: {
    ola: {
      pt: [
        'E aí, parceiro! Fazer dez minutos já ganha de ficar parado.',
        'Olha ele aí! Bora sem pressão, só curtindo o progresso.',
        'Chegou bem demais! Hoje o lema é consistência com sorriso.',
        'Pode vir no seu conforto — aqui ninguém julga ninguém.',
        'Bora mexer o esqueleto um tiquinho e sair mais feliz?',
      ],
      en: [
        'Hey buddy! Even ten minutes beats doing nothing.',
        'Look at you! Zero pressure today, just happy progress.',
        'Glad you are here! Consistency with a smile.',
        'Come as you are — zero judgment in this camp.',
        'Let us move a bit and finish feeling lighter!',
      ],
    },
    treino: {
      pt: [
        'Vai no seu conforto. Sobrar fôlego hoje garante amanhã!',
        'Feito é muito melhor que perfeito. Continua nesse pique!',
        'Nada de cara fechada — a gente tá aqui pra ficar bem.',
        'Se precisar diminuir um pouco, tá tudo certo mesmo.',
        'Tá indo super bem, parceiro! Um passo de cada vez.',
      ],
      en: [
        'Stay comfortable. Saving energy today keeps tomorrow fun!',
        'Done beats perfect every time. Keep rolling!',
        'No scowls allowed — we are here to feel good.',
        'If you need to scale back a hair, totally fine.',
        'Doing great, friend! One steady step at a time.',
      ],
    },
    agua: {
      pt: [
        'Pausa pro copo d’água — simples, barato e campeão.',
        'Bebe essa água aí, parceiro! Seu corpo pediu com educação.',
        'Nada como um copão gelado pra dar ânimo na hora!',
        'Hidratação em dia é meio caminho andado.',
        'Bora marcar mais um copinho e garantir esses pontinhos!',
      ],
      en: [
        'Water break — simple, refreshing, champion move.',
        'Grab that glass, buddy! Your body says thanks.',
        'Nothing beats crisp water for a quick mood lift!',
        'Good hydration is already half the victory.',
        'Log another cup and stack those easy points!',
      ],
    },
    descanso: {
      pt: [
        'Respira fundo, parceiro. A gente não tá apostando corrida.',
        'Solta os braços e aproveita a folga merecida.',
        'Descansar direito evita cansaço à toa. Boa!',
        'Pode até rir um pouco — alivia o peso na hora.',
        'Daqui a pouco a gente volta tranquilinho.',
      ],
      en: [
        'Deep breath, friend. This is a lifelong walk, not a sprint.',
        'Shake out your arms and enjoy the earned breather.',
        'Proper rest keeps things fun and sustainable.',
        'Crack a smile — makes the next set lighter!',
        'We will cruise back in smoothly in a moment.',
      ],
    },
    parabens: {
      pt: [
        'Mandou bem demais! Já pode sorrir que o dever tá feito.',
        'Valeu demais, parceiro! Agora é só curtir o resto do dia.',
        'Treino no bolso! Isso é o que faz diferença de verdade.',
        'Mais uma vitória honesta! Toca aqui!',
        'Tô felizão por você! Aparece de novo na próxima.',
      ],
      en: [
        'Crushed it, friend! Time to smile — mission done.',
        'Awesome job, buddy! Enjoy the rest of your day.',
        'Workout in the bag! That is what truly counts.',
        'Another honest win! High five!',
        'So happy for you! Catch you next session.',
      ],
    },
    freeze: {
      pt: [
        'Fica tranquilo: seu gelinho segurou a barra por você.',
        'Todo mundo tem dia corrido. A chama segue acesa!',
        'Sem estresse! Hoje a gente retoma leve e feliz.',
      ],
      en: [
        'All good! Your freeze held the fort for you.',
        'Everyone gets busy days. Flame is still burning!',
        'No stress! We jump back in nice and easy.',
      ],
    },
    serie: {
      pt: [
        'Boa, parceiro!',
        'Mais uma no bolso!',
        'Tranquilo e bem feito!',
        'Valeu demais!',
      ],
      en: [
        'Nice one, buddy!',
        'Another one in the bag!',
        'Smooth and solid!',
        'Way to go!',
      ],
    },
    subirNivel: {
      pt: [
        'Aí sim! Subiu de nível sem sofrimento!',
        'Evolução da boa! Parabéns mesmo.',
        'Novo nível na área! Só alegria!',
      ],
      en: [
        'Heck yeah! Leveled up the smart way!',
        'Real healthy progress! Proud of you.',
        'New level unlocked! Good times!',
      ],
    },
    caminhada: {
      pt: [
        'Bota uma música boa e vai andando sem pressa.',
        'Caminhada gostosa é o melhor jeito de limpar a cabeça.',
        'Qualquer volta na quadra já conta demais!',
      ],
      en: [
        'Put on a great song and stroll happy.',
        'A cozy walk is the best way to clear your head.',
        'Even a loop around the block counts big!',
      ],
    },
    pausa: {
      pt: [
        'Sai da cadeira um pouco — suas costas vão dar graças!',
        'Dois minutinhos leves e você volta tinindo.',
        'Espreguiça sem vergonha nenhuma! Bora!',
      ],
      en: [
        'Hop out of that chair — your back will celebrate!',
        'Two light minutes and you return refreshed!',
        'Big cozy stretch, no shame! Let us go!',
      ],
    },
    exercicios: {
      agachamento: {
        pt: [
          'Agacha só até onde fica confortável e sobe firme!',
          'Pode usar a cadeira numa boa — força de verdade começa aí!',
        ],
        en: [
          'Only squat as deep as feels comfortable and stand proud!',
          'Using a chair is awesome — real strength starts right there!',
        ],
      },
      empurrar: {
        pt: [
          'Parede, pia ou chão: todo nível vale a mesma vitória!',
          'Empurra com jeitinho e respira na boa.',
        ],
        en: [
          'Wall, counter, or floor — every level wins the same!',
          'Press smoothly and remember to breathe easy.',
        ],
      },
      puxar: {
        pt: [
          'Mochila na mão e puxa com calma — sem dar tranco!',
          'Aperta as costas lá atrás que fica ótimo.',
        ],
        en: [
          'Backpack in hand, pull smoothly — zero jerking!',
          'Give those back muscles a friendly squeeze.',
        ],
      },
      afundo: {
        pt: [
          'Segura na parede se quiser — ninguém perde ponto por isso!',
          'Passo tranquilo, desceu, subiu, pronto!',
        ],
        en: [
          'Hold the wall if you like — zero points lost!',
          'Easy stride, smooth dip, back up!',
        ],
      },
      quadril: {
        pt: [
          'Deitadão no chão levantando o quadril — conforto com resultado!',
          'Aperta lá em cima e desce devagarinho.',
        ],
        en: [
          'Floor glute lifts — cozy position, awesome payoff!',
          'Squeeze at the top and lower nice and easy.',
        ],
      },
      prancha: {
        pt: [
          'Lembra de respirar! Prender o ar só deixa mais difícil.',
          'Segura firme uns segundinhos — já já acaba!',
        ],
        en: [
          'Remember to breathe! Holding breath only makes it harder.',
          'Hold steady a few seconds — almost there!',
        ],
      },
      estabilidade: {
        pt: [
          'Parece bobinho mas trabalha o abdômen inteiro!',
          'Devagarinho pra lombar ficar bem apoiada.',
        ],
        en: [
          'Looks sneaky easy, works the whole core!',
          'Go slow so your lower back stays cozy.',
        ],
      },
    },
  },

  zuri: {
    ola: {
      pt: [
        'Missões fresquinhas no ar! Bora encher esse bolso de cristais.',
        'Cronômetro zerado, energia máxima! Vamos bater meta hoje?',
        'E aí, corredor de trilha! Hora de manter a sequência viva!',
        'Combo diário esperando você. Partiu ação!',
        'Chegou com vibe de campeão! Bora destravar aquele baú!',
      ],
      en: [
        'Fresh quests just dropped! Let us stack some crystals.',
        'Timer reset, full energy! Ready to crush goals today?',
        'Hey trail runner! Time to keep that streak blazing!',
        'Daily combo waiting for you. Let us roll!',
        'Big champion energy! Let us unlock that chest!',
      ],
    },
    treino: {
      pt: [
        'Ritmo firme! Cada série te deixa mais perto do próximo baú.',
        'Foco total! Um bloco atrás do outro até o fim.',
        'Velocidade controlada e atitude de ouro!',
        'XP subindo, confiança voando. Segue firme!',
        'Zero desculpa hoje — é modo turbo com boa postura!',
      ],
      en: [
        'Keep it moving! Every set brings that chest closer.',
        'Locked in! One block after another to the finish.',
        'Controlled pace and pure gold attitude!',
        'XP climbing, confidence soaring. Keep going!',
        'Turbo energy with crisp form right there!',
      ],
    },
    agua: {
      pt: [
        'Combo de água ativado! Mais um copo para liberar o bônus.',
        'Hidratação é boost grátis! Enche esse copo!',
        'Barra azul subindo! Rumo aos cem por cento!',
        'Água agora = mais fôlego na próxima missão!',
        'Mais um gole rápido pra fechar a quest de hidratação!',
      ],
      en: [
        'Hydration combo active! One more cup unlocks the bonus.',
        'Hydration is a free boost! Fill that glass!',
        'Blue bar climbing! Road to one hundred percent!',
        'Water now means faster stamina on the next quest!',
        'Quick sip to knock out that hydration quest!',
      ],
    },
    descanso: {
      pt: [
        'Cronômetro correndo. Solta as pernas e prepara o foco.',
        'Pit stop rápido! Recupera e volta voando.',
        'Olha o anel girando — próxima série já tá chegando!',
        'Respira rápido, ombros soltos, foco no alvo.',
        'Três segundos de pausa mental e bora!',
      ],
      en: [
        'Timer ticking. Shake it out and lock back in.',
        'Quick pit stop! Recover and come back flying.',
        'Watch the ring spin — next set is loading!',
        'Crisp breath, loose shoulders, eyes on the prize.',
        'Quick mental reset and go!',
      ],
    },
    parabens: {
      pt: [
        'É recorde de atitude! Bora conferir as missões e o baú!',
        'Boom! Mais um treino concluído e cristais na conta!',
        'Você voou hoje! Sequência protegida e nível subindo!',
        'Finalização épica! Dá uma olhada no seu progresso!',
        'Vitória limpa! Missão cumprida com nota dez!',
      ],
      en: [
        'Big energy! Go check your quests and treasure chest!',
        'Boom! Another workout cleared and crystals stacked!',
        'You flew today! Streak safe and XP soaring!',
        'Epic finish! Go claim those rewards!',
        'Clean sweep! Quest cleared ten out of ten!',
      ],
    },
    freeze: {
      pt: [
        'Sequência intacta graças ao gelo! Hoje é dia de revanche.',
        'Freeze salvou o combo! Bora recuperar o dobro de energia!',
        'Placar protegido! Partiu reconquistar o ritmo!',
      ],
      en: [
        'Streak saved by ice! Today is comeback time.',
        'Freeze kept the combo alive! Come back double strong!',
        'Scoreboard protected! Let us reclaim the pace!',
      ],
    },
    serie: {
      pt: [
        'Boom! Mais uma!',
        'Combo subindo!',
        'É isso! Sem parar!',
        'Limpo e rápido!',
      ],
      en: [
        'Boom! Nailed it!',
        'Combo climbing!',
        'Yes! Keep rolling!',
        'Crisp and snappy!',
      ],
    },
    subirNivel: {
      pt: [
        'Level up! Mais cristais no inventário!',
        'Mandou muito! Novo nível destravado!',
        'Subiu de patamar! Rumo ao topo da trilha!',
      ],
      en: [
        'Level up! Extra crystals in the bank!',
        'Huge play! New level unlocked!',
        'Next tier unlocked! Headed to the top!',
      ],
    },
    caminhada: {
      pt: [
        'Bora somar passos! Ritmo animado e vento no rosto.',
        'Caminhada turbo ou leve: o cronômetro já tá contando XP!',
        'Solta o passo e curte a energia da rua!',
      ],
      en: [
        'Stack those steps! Lively stride, breeze on your face.',
        'Fast or chill walk: every minute earns XP!',
        'Open your stride and ride that outdoor energy!',
      ],
    },
    pausa: {
      pt: [
        'Sprint de dois minutos pra resetar o corpo!',
        'Missão relâmpago! Mexe tudo e volta voando.',
        'Pausa ativa completa = mais cristais grátis!',
      ],
      en: [
        'Two-minute sprint to reset your body!',
        'Lightning quest! Move it and bounce back sharp.',
        'Active break cleared equals free crystals!',
      ],
    },
    exercicios: {
      agachamento: {
        pt: [
          'Desce firme, explode subindo! Potência pura de perna!',
          'Cada agachamento conta pro seu motor de velocista!',
        ],
        en: [
          'Drop crisp, drive up fast! Pure leg horsepower!',
          'Every squat builds your sprinter engine!',
        ],
      },
      empurrar: {
        pt: [
          'Trava o abdômen e empurra com explosão limpa!',
          'Mãos firmes, corpo em flecha! Bora bater a meta!',
        ],
        en: [
          'Lock the core and press with crisp pop!',
          'Firm hands, arrow body! Go smash that target!',
        ],
      },
      puxar: {
        pt: [
          'Puxa com firmeza e segura um tempo lá no topo!',
          'Costas fortes = mais postura e mais velocidade!',
        ],
        en: [
          'Pull sharp and hold one beat at the top!',
          'Strong back equals better posture and speed!',
        ],
      },
      afundo: {
        pt: [
          'Passada forte! Equilíbrio e potência em cada perna.',
          'Foca no joelho alinhado e sobe decidido!',
        ],
        en: [
          'Power stride! Balance and drive in every leg.',
          'Keep that knee crisp and shoot back up!',
        ],
      },
      quadril: {
        pt: [
          'Motor traseiro ligado! Empurra o calcanhar e trava em cima!',
          'Glúteo firme te dá arrancada de verdade!',
        ],
        en: [
          'Rear engine on! Drive heels down and lock up high!',
          'Strong glutes give you real launch power!',
        ],
      },
      prancha: {
        pt: [
          'Segura a linha reta até o apito! Você vence fácil!',
          'Core de aço, olhos no chão, tempo voando!',
        ],
        en: [
          'Hold that laser line until the beep! You got this!',
          'Steel core, eyes down, clock melting away!',
        ],
      },
      estabilidade: {
        pt: [
          'Controle é velocidade disfarçada! Trava a lombar!',
          'Movimento preciso — abdômen trabalhando no talo!',
        ],
        en: [
          'Control is disguised speed! Glue that lower back!',
          'Sharp precision — abs firing full blast!',
        ],
      },
    },
  },
};

const ULTIMA_FALA = new Map();

function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

export function idFala(coachId, lang, text) {
  return `${coachId}:${lang}:${hashStr(text)}`;
}

// Escolhe uma fala variada sem repetir a imediatamente anterior.
// Quando trilhaId é informado na categoria 'treino', prioriza falas do exercício específico!
export function escolherFala(coachId, categoria = 'ola', { lang = 'pt', trilhaId = null, semente = null } = {}) {
  const id = typeof coachId === 'string' ? coachId : coachId?.id || 'leo';
  const banco = FALAS_COACH[id] || FALAS_COACH.leo;
  const idioma = lang === 'en' ? 'en' : 'pt';

  let lista = null;
  if (categoria === 'treino' && trilhaId && banco.exercicios?.[trilhaId]?.[idioma]) {
    lista = banco.exercicios[trilhaId][idioma];
  } else if (banco[categoria]?.[idioma]) {
    lista = banco[categoria][idioma];
  } else {
    lista = banco.ola[idioma];
  }

  if (!lista || !lista.length) return '';
  if (lista.length === 1) return lista[0];

  const chave = `${id}:${categoria}:${trilhaId || '-'}:${idioma}`;
  const ultima = ULTIMA_FALA.get(chave);

  let idx;
  if (semente != null) {
    const n = parseInt(hashStr(String(semente)), 36);
    idx = n % lista.length;
    if (lista[idx] === ultima) idx = (idx + 1) % lista.length;
  } else {
    const opcoes = lista.filter((f) => f !== ultima);
    idx = lista.indexOf(opcoes[Math.floor(Math.random() * opcoes.length)]);
  }

  const escolhida = lista[Math.max(0, idx)];
  ULTIMA_FALA.set(chave, escolhida);
  return escolhida;
}

// Lista todas as falas de um idioma (ou de um coach específico) para cache offline.
export function listarTodasFalas({ coachId = null, lang = 'pt' } = {}) {
  const idioma = lang === 'en' ? 'en' : 'pt';
  const ids = coachId ? [coachId] : Object.keys(FALAS_COACH);
  const saida = [];
  const vistos = new Set();

  for (const cid of ids) {
    const banco = FALAS_COACH[cid];
    const voz = VOZ_COACH[cid] || VOZ_COACH.leo;
    if (!banco) continue;

    const adicionar = (texto, categoria) => {
      const limpo = String(texto || '').trim();
      if (!limpo) return;
      const chave = `${cid}|${idioma}|${limpo}`;
      if (vistos.has(chave)) return;
      vistos.add(chave);
      saida.push({
        id: idFala(cid, idioma, limpo),
        coachId: cid,
        categoria,
        lang: idioma,
        ttsLang: idioma === 'en' ? 'en-US' : 'pt-BR',
        text: limpo,
        voice: voz.voice,
        style: idioma === 'en' ? voz.styleEn : voz.stylePt,
      });
    };

    for (const [cat, val] of Object.entries(banco)) {
      if (cat === 'exercicios') {
        for (const [trId, obj] of Object.entries(val)) {
          for (const frase of obj[idioma] || []) adicionar(frase, `ex:${trId}`);
        }
      } else {
        for (const frase of val[idioma] || []) adicionar(frase, cat);
      }
    }
  }
  return saida;
}

export function falasPrincipais(coachId, lang = 'pt') {
  const banco = FALAS_COACH[coachId] || FALAS_COACH.leo;
  const idioma = lang === 'en' ? 'en' : 'pt';
  return {
    ola: { pt: banco.ola.pt[0], en: banco.ola.en[0] },
    treino: { pt: banco.treino.pt[0], en: banco.treino.en[0] },
    agua: { pt: banco.agua.pt[0], en: banco.agua.en[0] },
    descanso: { pt: banco.descanso.pt[0], en: banco.descanso.en[0] },
    parabens: { pt: banco.parabens.pt[0], en: banco.parabens.en[0] },
    freeze: { pt: banco.freeze.pt[0], en: banco.freeze.en[0] },
    idioma,
  };
}
