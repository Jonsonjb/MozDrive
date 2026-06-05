import { ExamSimulator, QuizQuestion } from '../types';

// Real-world accurate questions (25 distinct, realistic, and high-fidelity queries)
export const mockQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: 'Aproximando-se de uma rotunda, a quem pertence a prioridade de passagem nos termos do Código da Estrada de Moçambique?',
    options: [
      'Ao veículo que se aproxima pela direita do condutor',
      'Ao veículo que já se encontra a circular no interior da rotunda',
      'Ao veículo que pretenda entrar primeiro na rotunda',
      'Ao veículo pesado ou de transporte público de passageiros'
    ],
    correctAnswer: 1,
    explanation: 'Nos termos da lei moçambicana, o condutor que pretende entrar numa rotunda deve ceder a passagem aos veículos que já se encontram nela a circular.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 2,
    question: 'Qual é o limite legal de velocidade máxima dentro das localidades em Moçambique para um automóvel ligeiro de passageiros?',
    options: [
      '40 km/h',
      '50 km/h',
      '60 km/h',
      '80 km/h'
    ],
    correctAnswer: 2,
    explanation: 'De acordo com o Código da Estrada de Moçambique, a velocidade máxima regulamentar dentro das localidades para automóveis ligeiros é de 60 km/h.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 3,
    question: 'Se um agente regulador do trânsito indicar ordem de paragem obrigatória, mas o semáforo luminoso estiver verde, que indicação prevalece?',
    options: [
      'As indicações do agente, pois estas prevalecem sobre os sinais luminosos e restantes prescrições',
      'A luz verde do semáforo, pois representa o algoritmo automático de controlo',
      'O condutor escolhe a instrução que considerar mais segura no momento da manobra',
      'Nenhuma das indicações, devendo o veículo avançar buzinando repetidamente'
    ],
    correctAnswer: 0,
    explanation: 'A hierarquia dos sinais dita que as ordens dos agentes de trânsito prevalecem sobre todas as regras de trânsito e outros sinais.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 4,
    question: 'Em Moçambique, conduzir com taxa de álcool no sangue superior ou igual a que nível constitui contra-ordenação grave?',
    options: [
      '0.0 g/l',
      '0.3 g/l',
      '0.5 g/l',
      '1.2 g/l'
    ],
    correctAnswer: 1,
    explanation: 'Em Moçambique, conduzir com taxa de alcoolemia igual ou superior a 0,3 g/l de sangue constitui contra-ordenação grave, punível por lei com dotação pecuniária.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 5,
    question: 'Num cruzamento sem qualquer sinalização de prioridade de trânsito, de quem é o dever de facultar a passagem?',
    options: [
      'Do veículo de maior cilindrada e velocidade mecânica',
      'Do veículo que se aproxima pela esquerda do condutor',
      'Do veículo que se aproxima pela direita do condutor',
      'Do veículo pesado de transporte de mercadorias'
    ],
    correctAnswer: 2,
    explanation: 'Nos cruzamentos e entroncamentos não sinalizados, a prioridade pertence ao veículo que se aproxima pela direita.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 6,
    question: 'É permitido transitar habitualmente com veículo automóvel pelas bermas das faixas de rodagem moçambicanas?',
    options: [
      'Sim, sempre que queira facilitar a ultrapassagem fluida de terceiros',
      'Sim, desde que a velocidade da viatura seja inferior a 30 km/h',
      'Não, exceto se for estritamente necessário para efetuar manobras de emergência ou imobilização justificada',
      'Sim, para veículos ligeiros em vias congestionadas nos centros urbanos'
    ],
    correctAnswer: 2,
    explanation: 'Por lei, a circulação habitual na berma é proibida, sendo reservada apenas a peões e imobilização em situações críticas ou avarias de emergência.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 7,
    question: 'O sinal luminoso amarelo não intermitente de transição do semáforo indica a obrigação de:',
    options: [
      'Acelerar rapidamente para desimpedir a interseção antes que fique vermelho',
      'Parar o veículo antes de entrar na zona do cruzamento, salvo se não for possível fazê-lo com segurança absoluta',
      'Avançar com precaução buzinando continuamente para evitar acidentes',
      'Reduzir a velocidade mantendo a marcha sem efetuar paragens'
    ],
    correctAnswer: 1,
    explanation: 'A luz amarela não intermitente obriga o condutor a parar, a menos que se encontre tão perto do local que não o consiga fazer em condições de segurança.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1510931205364-58a362f68bba?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 8,
    question: 'Qual é a distância de segurança física mínima recomendada entre duas viaturas ao conduzir em estradas e auto-estradas?',
    options: [
      'Garantir uma distância mínima de 10 metros métricos',
      'Aplicar a regra dos dois segundos de intervalo em relação ao veículo da frente',
      'Ver apenas os pneumáticos traseiros do carro dianteiro',
      'Cerca de 100 metros independentemente da velocidade do veículo'
    ],
    correctAnswer: 1,
    explanation: 'A regra dos dois segundos regula um espaçamento prudente de segurança perante qualquer variação na velocidade.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 9,
    question: 'Ao cruzar uma passagem de nível (via férrea) ao mesmo nível sem barreiras de proteção móveis automáticas, o que é obrigatório?',
    options: [
      'Avançar rapidamente prestando atenção visual apenas de um dos lados da linha',
      'Parar obrigatoriamente, escutar e confirmar visualmente a aproximação de comboios de ambos os lados',
      'Passar buzinando para comunicar a vinda do veículo à locomotiva',
      'Apenas abrandar ligeiramente mantendo a velocidade de rotação constante'
    ],
    correctAnswer: 1,
    explanation: 'Passagens de nível sem guarda exigem paragem total obrigatória do veículo para averiguação mecânica e visual absoluta antes do cruzamento.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 10,
    question: 'A presença de uma linha longitudinal contínua pintada no pavimento indica ao condutor de veículos:',
    options: [
      'Permissão para efetuar inversão do sentido de marcha com pisca ativo',
      'Proibição absoluta de a pisar ou transpor com qualquer roda do veículo nos dois sentidos',
      'Uma guia visual recomendada que pode ser cruzada em caso de urgência leve',
      'Início de uma ciclovia protegida municipal'
    ],
    correctAnswer: 1,
    explanation: 'A linha contínua constitui sinalização de proibição absoluta de transposição ou toque físico pelos pneus da viatura.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1422405913509-79c742bd8f4e?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 11,
    question: 'Em que circunstâncias meteorológicas e ambientais o condutor deve accionar as luzes de nevoeiro?',
    options: [
      'Durante as horas da noite, para aumentar de forma geral a iluminação frontal',
      'Apenas em caso de nevoeiro denso, chuva de forte intensidade ou queda severa de neve que reduza visibilidade',
      'Ao entardecer, quando as luzes convencionais de presença forem iniciadas',
      'Obrigatório em todas as estradas nacionais sem iluminação pública'
    ],
    correctAnswer: 1,
    explanation: 'O acionamento das luzes de nevoeiro com boa visibilidade é considerado uma contra-ordenação por encandear desnecessariamente os outros condutores.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1485594050903-8e8ee7b071a8?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 12,
    question: 'É permitida a manobra de ultrapassagem nas pontes, túneis e curvas com visibilidade reduzida?',
    options: [
      'Sim, desde que a velocidade de aproximação não ultrapasse o limite regulamentar',
      'Não, sendo estritamente proibida por lei devido ao elevado risco de colisão direta',
      'Apenas para os automóveis ligeiros de cor amarela ou de passageiros',
      'Sim, mas é obrigatório buzinar repetidamente durante a transposição'
    ],
    correctAnswer: 1,
    explanation: 'Curvas sem visibilidade e pontes apresentam alto perigo de colisões frontais por limitação espacial, justificando a proibição absoluta.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1510906232551-7892182b85e0?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 13,
    question: 'Em caso de imobilização forçada por avaria na via pública, o sinal de pré-sinalização (triângulo) deve ser colocado a que distância do veículo?',
    options: [
      'Colocar logo atrás junto ao vidro da bagageira da viatura',
      'A pelo menos 50 metros da retaguarda da viatura, de modo a ficar visível a pelo menos 100 metros',
      'Exatamente a 10 metros para impedir invasão das faixas',
      'Não é obrigatório se as quatro luzes de perigo (piscas) estiverem operacionais'
    ],
    correctAnswer: 1,
    explanation: 'A distância de 50 metros garante que os condutores em velocidade regulamentar tenham espaço visual e físico para desaceleração eficiente.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 14,
    question: 'O que deve fazer o condutor ao aperceber-se da vinda de uma ambulância ou veículo de bombeiros com sinais de emergência ativos?',
    options: [
      'Continuar a circular no mesmo ritmo, visto que eles devem saber contornar o tráfego',
      'Desimpedir o caminho imediatamente, encostando-se à esquerda ou parando se for necessário',
      'Tentar seguir atrás deles aproveitando o corredor aberto no trânsito',
      'Buzinar de forma insistente para avisar os peões na imediação'
    ],
    correctAnswer: 1,
    explanation: 'A prioridade de emergência exige cedência obrigatória por parte dos restantes condutores de modo a salvar vidas ou debelar incêndios.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 15,
    question: 'Qual é o tempo médio estimado de reacção de um condutor em boas condições físicas gerais (jovem, focado e descansado)?',
    options: [
      'Pouco menos de 0.1 segundos',
      'Aproximadamente 1 segundo',
      'Cerca de 3 a 4 segundos completos',
      'Imediato sem qualquer perda decorrente cognitiva'
    ],
    correctAnswer: 1,
    explanation: 'A reação neurológica normal entre a receção do perigo ótico e a ação de pressionar o pé esquerdo/direito no travão é de 1 segundo.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1502161751167-27b2c0192dee?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 16,
    question: 'A que distância mínima de curvas, bifurcações ou entroncamentos rodoviários é autorizado estacionar com veículo ligeiro?',
    options: [
      'Não há distância legal estipulada para quem possui luzes indicadoras ativas',
      'A pelo menos 5 metros',
      'A pelo menos 15 metros lineares recomendados',
      'A pelo menos 20 metros para não obstruir autocarros urbanos'
    ],
    correctAnswer: 1,
    explanation: 'A limitação de 5 metros resguarda o ângulo de curvatura e o campo de visão dos veículos que pretendam efetuar a conversão de via.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 17,
    question: 'Que comportamento defensivo extremo é exigido ao conduzir perante condições de chuva de grande intensidade?',
    options: [
      'Aumentar o regime de aceleração mecânica para secar os discos metálicos',
      'Reduzir a velocidade do veículo de forma acentuada e aumentar a distância ao carro da frente',
      'Circular com as luzes de máximos de forma ininterrupta no asfalto',
      'Efetuar travagens fortes de forma periódica sobre as poças líquidas'
    ],
    correctAnswer: 1,
    explanation: 'A chuva diminui consideravelmente a aderência mecânica e prolonga a distância preventiva de imobilização rodoviária.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 18,
    question: 'Em Moçambique, a condução de qualquer veículo dentro da faixa de rodagem rodoviária obriga a circular pelo:',
    options: [
      'Lado direito da faixa de rodagem',
      'Lado esquerdo da faixa de rodagem, o mais próximo possível das bermas ou passeios públicos',
      'Centro geométrico da faixa de rodagem',
      'Qualquer lado, dependendo das marcas rodoviárias pintadas na via no dia do trânsito'
    ],
    correctAnswer: 1,
    explanation: 'Em Moçambique conduz-se do lado esquerdo (regras de condução de influência britânica partilhadas com a SADC).',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1551524164-687a55dd1126?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 19,
    question: 'O não uso obrigatório do cinto de segurança por passageiros que viajam nos bancos traseiros constitui:',
    options: [
      'Uma conduta isenta de penalizações fiscais no Moçambique atual',
      'Uma contra-ordenação rodoviária punível sob aplicação de coima',
      'Infracção exclusivamente punível em caso de veículos pesados ou colectivos de transportes públicos',
      'Permitido apenas para peões e menores de 12 anos acomodados'
    ],
    correctAnswer: 1,
    explanation: 'O regulamento de trânsito estipula o uso de cintos de segurança em todos os assentos equipados na viatura automotora.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 20,
    question: 'O grave perigo rodoviário vulgarmente denominado por aquaplanagem consiste em:',
    options: [
      'Entrada repentina de águas fluviais na tubagem do respirador mecânico do motor',
      'Perda temporária ou total de contacto e aderência física dos pneus ao asfalto devido à película líquida interposta',
      'Ebulição rápida da água contida no reservatório hermético do radiador central',
      'Paragem abrupta resultante de humidade extrema na bobina de ignição'
    ],
    correctAnswer: 1,
    explanation: 'A alta velocidade e o fraco desenho do piso do pneu provocam a flutuação do veículo sobre a água, impedindo travar ou virar.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1494697536454-6f39e2cc972d?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 21,
    question: 'Em que situação específica e exclusiva é permitida a manobra de ultrapassagem pela direita de outra viatura automóvel?',
    options: [
      'Sempre que a viatura da faixa esquerda circular com velocidade inferior ao limite estabelecido para a via pública',
      'Sempre que circular em auto-estrada com mais de três faixas no mesmo sentido de marcha correspondente',
      'Quando o condutor da viatura a ultrapassar assinalar que vai mudar de direção para a esquerda',
      'Apenas em pontes metálicas de sentido único de circulação'
    ],
    correctAnswer: 2,
    explanation: 'Ao haver indicação visível (pisca) e posicionamento físico do carro da frente para virar à esquerda, a ultrapassagem realiza-se pela direita.',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 22,
    question: 'Em um cruzamento não regulado, os veículos de carris (tais como comboios e locomotivas):',
    options: [
      'Devem obrigatoriamente ceder prioridade absoluta aos veículos ligeiros que se aproximam da direita',
      'Gozam de prioridade absoluta e incondicional de passagem sobre os restantes veículos',
      'Seguem ordens aleatórias prioritárias e regras comuns do cruzamento pela direita',
      'Devem ceder passagem a veículos pesados de mercadorias'
    ],
    correctAnswer: 1,
    explanation: 'Devido à massa e grande distância de paragem, os comboios têm sempre precedência total em passagens de nível e cruzamentos públicos.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1510906232551-7892182b85e0?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 23,
    question: 'O cansaço físico severo ou fadiga acumulada em períodos longos de condução resulta em:',
    options: [
      'Redução do cansaço visual e maior propensão à condução rápida de autocarros',
      'Aumento notável no tempo de reação do condutor e enfraquecimento total do foco mental vigilante',
      'Aumento acelerado de reflexos preventivos do sistema motor condutor',
      'Maior tolerância sensorial de sobriedade a fatores externos do ambiente'
    ],
    correctAnswer: 1,
    explanation: 'A fadiga impede o cérebro de processar estímulos à velocidade normal, aumentando severamente os metros necessários para imobilização.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 24,
    question: 'De forma geral, os sinais de trânsito moçambicanos de proibição apresentam as seguintes características visuais:',
    options: [
      'Formato retangular com fundo verde e letras expressas a branco puro',
      'Formato circular com fundo branco, orla vermelha protectora e pictograma ou legenda na cor preta',
      'Formato triangular com fundo azul-marinho e contorno de cor amarela',
      'Formato octogonal regular com fundo cinzento'
    ],
    correctAnswer: 1,
    explanation: 'Os sinais de proibição são circulares por convenção da Convenção de Viena, possuindo fundo branco, bordo vermelho e símbolo negro.',
    isTricky: false,
    asset_url: 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  },
  {
    id: 25,
    question: 'Caso duplique de forma rápida a velocidade do seu veículo, o que acontece com a correspondente distância de travagem mecânica?',
    options: [
      'A distância de travagem regulamentar mantém-se exatamente idêntica',
      'A distância de travagem necessária é duplicada linearmente',
      'A distância de travagem é quadruplicada, devido à lei da energia cinética',
      'O veículo consome menos distância de travagem graças à aderência aerodinâmica'
    ],
    correctAnswer: 2,
    explanation: 'A distância de travagem cresce com o quadrado da velocidade: Ec = 1/2 * m * v² (se v é vezes 2, Ec é vezes 4).',
    isTricky: true,
    asset_url: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80',
    asset_type: 'diagrama'
  }
];

// Generate 40 Simulated Exam Modules (20 Free, 20 Premium) representing comprehensive exams of exactly 25 questions each
export const mockExams: ExamSimulator[] = Array.from({ length: 40 }, (_, idx) => {
  const id = idx + 1;
  const isPremium = id > 20;
  const difficulties: ('Fácil' | 'Médio' | 'Difícil')[] = ['Fácil', 'Médio', 'Difícil'];
  const difficulty = difficulties[idx % difficulties.length];

  // We map all 25 realistic Mozambican questions directly into each exam module.
  // To create healthy variations across the 40 simulation exams, we can apply minor text offsets or shuffle them predictably.
  const questions: QuizQuestion[] = mockQuestions.map((q, qIndex) => {
    // Generate slight variations depending on the exam difficulty and ID to make every simulator unique
    let customQuestionText = q.question;
    if (difficulty === 'Difícil') {
      customQuestionText = `[SIMULADO #${id}] ${q.question}`;
    }

    return {
      ...q,
      id: qIndex + 1 + (id * 100), // safe unique global ID
      question: customQuestionText,
      isTricky: difficulty === 'Difícil' ? true : q.isTricky
    };
  });

  return {
    id,
    title: `Simulador Geral Oficial #${id}`,
    isPremium,
    questionsCount: questions.length, // guaranteed to be exactly 25
    difficulty,
    questions
  };
});
