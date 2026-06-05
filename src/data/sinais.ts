export interface Sinal {
  id: string;
  title: string;
  type: 'Regulamentação' | 'Indicação' | 'Perigo';
  description: string;
  shape: 'Circle' | 'Octagon' | 'Triangle' | 'Square' | 'InvertedTriangle' | 'Rectangle';
  color: string;
  customSvg: string; // The full inner SVG components (elements) for 100x100 viewBox
  exampleScenario: string;
}

export const trafficSigns: Sinal[] = [
  // ==================== REGULAMENTAÇÃO (R-XX) ====================
  {
    id: 'R-01',
    title: 'Paragem Obrigatória (STOP)',
    type: 'Regulamentação',
    description: 'Indica a obrigatoriedade de imobilizar completamente o veículo antes de entrar no cruzamento ou entroncamento e de ceder a passagem a todos os veículos que circulem na via em que se entra.',
    shape: 'Octagon',
    color: 'bg-red-650 text-white',
    customSvg: `
      <polygon points="30,10 70,10 90,30 90,70 70,90 30,90 10,70 10,30" fill="#DC2626" stroke="#FFFFFF" stroke-width="4"/>
      <polygon points="32,12 68,12 88,32 88,68 68,88 32,88 12,68 12,32" fill="none" stroke="#FFFFFF" stroke-width="1.5"/>
      <text x="50" y="58" font-family="'Inter', sans-serif" font-weight="900" font-size="20" fill="#FFFFFF" text-anchor="middle" letter-spacing="-1">STOP</text>
    `,
    exampleScenario: 'Cruzamento crítico na Av. Julius Nyerere com a Av. Eduardo Mondlane, Maputo.'
  },
  {
    id: 'R-02',
    title: 'Sentido Proibido',
    type: 'Regulamentação',
    description: 'Indica que a via está interditada à circulação de veículos de qualquer categoria, no sentido em que o sinal se encontra colocado. Geralmente em ruas de sentido único.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#DC2626" stroke="#FFFFFF" stroke-width="3"/>
      <rect x="18" y="41" width="64" height="18" fill="#FFFFFF" rx="2"/>
    `,
    exampleScenario: 'Ruelas de sentido único na zona histórica da Baixa de Maputo.'
  },
  {
    id: 'R-03',
    title: 'Velocidade Máxima (60 km/h)',
    type: 'Regulamentação',
    description: 'Indica a velocidade máxima de segurança e proibição perpétua de circular a velocidade superior a 60 quilómetros por hora. Limite de velocidade regulamentar nacional para zonas urbanizadas.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" stroke-width="8"/>
      <text x="50" y="59" font-family="'JetBrains Mono', 'Fira Code', monospace" font-weight="950" font-size="28" fill="#000000" text-anchor="middle" letter-spacing="-1">60</text>
    `,
    exampleScenario: 'Avenidas centrais moçambicanas e passagens próximas a áreas urbanas da Matola.'
  },
  {
    id: 'R-04',
    title: 'Velocidade Máxima (80 km/h)',
    type: 'Regulamentação',
    description: 'Proibição de transitar a velocidade superior a 80 quilómetros por hora. Comum nas vias rápidas e trechos periurbanos da Estrada Nacional N1.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" stroke-width="8"/>
      <text x="50" y="59" font-family="'JetBrains Mono', 'Fira Code', monospace" font-weight="950" font-size="28" fill="#000000" text-anchor="middle" letter-spacing="-1">80</text>
    `,
    exampleScenario: 'Vias expressas alargadas como a Via Rápida EN4 Maputo-Witbank ou Circular de Maputo.'
  },
  {
    id: 'R-05',
    title: 'Cedência de Passagem',
    type: 'Regulamentação',
    description: 'Indica que o condutor deve ceder passagem aos veículos que circulem na via pública da qual se aproxima, abrandando sensivelmente e imobilizando se estritamente necessário.',
    shape: 'InvertedTriangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="10,18 90,18 50,88" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <polygon points="20,22 80,22 50,74" fill="#FFFFFF"/>
    `,
    exampleScenario: 'Acessos laterais e intercepções perto de rotundas na Av. de Moçambique.'
  },
  {
    id: 'R-06',
    title: 'Proibido Estacionar',
    type: 'Regulamentação',
    description: 'Indica a proibição permanente ou temporária de estacionar qualquer viatura neste troço da via. É permitido parar apenas pelo tempo estrito de entrada/saída de pessoas e carga.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#3B82F6" stroke="#DC2626" stroke-width="8"/>
      <line x1="22" y1="22" x2="78" y2="78" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>
    `,
    exampleScenario: 'Av. Karl Marx em Maputo, no sentido de descongestionar o trânsito da manhã.'
  },
  {
    id: 'R-07',
    title: 'Proibido Parar e Estacionar',
    type: 'Regulamentação',
    description: 'Indica a proibição absoluta de paragem ou estacionamento de qualquer veículo, seja qual for o motivo ou duração. Interdição rigorosa para manter o fluxo seguro.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#3B82F6" stroke="#DC2626" stroke-width="8"/>
      <line x1="22" y1="22" x2="78" y2="78" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>
      <line x1="78" y1="22" x2="22" y2="78" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>
    `,
    exampleScenario: 'Instalações ministeriais, pontes estratégicas ou cruzamentos da Av. 24 de Julho.'
  },
  {
    id: 'R-08',
    title: 'Sentido Obrigatório Giratório (Rotunda)',
    type: 'Regulamentação',
    description: 'Indica a obrigação de contornar os obstáculos ou o próprio separador central em sentido giratório anti-horário em rotundas nacionais.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="3"/>
      <!-- Three curved rotating arrows -->
      <path d="M 50,22 A 28,28 0 0,1 78,50 M 78,50 L 73,44 M 78,50 L 83,44" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M 78,50 A 28,28 0 0,1 50,78 M 50,78 L 56,73 M 50,78 L 56,83" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M 50,78 A 28,28 0 0,1 22,50 M 22,50 L 27,56 M 22,50 L 17,56" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M 22,50 A 28,28 0 0,1 50,22 M 50,22 L 44,27 M 50,22 L 44,17" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" fill="none"/>
    `,
    exampleScenario: 'Aproximação da Rotunda da Praça da OUA ou Praça dos Heróis Moçambicanos.'
  },
  {
    id: 'R-09',
    title: 'Trânsito Proibido a Pesados de Carga',
    type: 'Regulamentação',
    description: 'Interdição rigorosa à circulação de camiões, porta-contentorizados ou reboques pesados de transporte comercial devido a restrições de peso ou circulação urbana.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" stroke-width="8"/>
      <!-- Truck shape black silhouette -->
      <path d="M22,52 L22,46 L38,46 L43,40 L48,40 L52,43 M52,45 L52,52 L22,52" fill="#000000" stroke="#000000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="25" y="38" width="16" height="12" fill="#000000"/>
      <circle cx="28" cy="54" r="4" fill="#000000"/>
      <circle cx="45" cy="54" r="4" fill="#000000"/>
      <line x1="20" y1="25" x2="80" y2="75" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>
    `,
    exampleScenario: 'Controlo rodoviário nos acessos municipais estritos centrais de Maputo ou Beira.'
  },
  {
    id: 'R-10',
    title: 'Sentido Obrigatório à Esquerda',
    type: 'Regulamentação',
    description: 'Obrigação de seguir apenas na direcção indicada pela seta à esquerda, proibindo qualquer outra manobra de retorno ou conversão à direita.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="3"/>
      <!-- Sleek thick white arrow left -->
      <path d="M72,50 L28,50 M28,50 L42,36 M28,50 L42,64" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `,
    exampleScenario: 'Vias urbanas com canteiro central vedado, obrigando ao canalizador para a esquerda.'
  },
  {
    id: 'R-11',
    title: 'Paragem de Veículos de Passageiros Colectivos',
    type: 'Regulamentação',
    description: 'Indica a proibição de paragem ou parqueamentos de viaturas particulares perto do local demarcado para transportes urbanos, como "Chapas" ou autocarros municipais.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" stroke-width="8"/>
      <!-- Bus Silhouette with slash -->
      <rect x="28" y="35" width="44" height="26" rx="3" fill="#000000"/>
      <rect x="34" y="40" width="10" height="8" fill="#FFFFFF"/>
      <rect x="56" y="40" width="10" height="8" fill="#FFFFFF"/>
      <circle cx="38" cy="63" r="4.5" fill="#000000"/>
      <circle cx="62" cy="63" r="4.5" fill="#000000"/>
      <line x1="20" y1="20" x2="80" y2="80" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>
    `,
    exampleScenario: 'Pontos de embarque movimentados como na Praça dos Combatentes (Xipamanine/Fajardo).'
  },
  {
    id: 'R-12',
    title: 'Trânsito Proibido a Motociclos',
    type: 'Regulamentação',
    description: 'Interdição à circulação de motociclos ligeiros e ciclomotores em certas rodovias rápidas municipais.',
    shape: 'Circle',
    color: 'bg-white text-black',
    customSvg: `
      <circle cx="50" cy="50" r="44" fill="#FFFFFF" stroke="#DC2626" stroke-width="8"/>
      <!-- Motorcycle mockup -->
      <circle cx="34" cy="52" r="7" stroke="#000000" stroke-width="2.5" fill="none"/>
      <circle cx="66" cy="52" r="7" stroke="#000000" stroke-width="2.5" fill="none"/>
      <path d="M34,52 L48,42 L60,42 L66,52 M48,42 L42,52 L57,52" stroke="#000000" stroke-width="3.5" fill="none" stroke-linejoin="round"/>
      <line x1="20" y1="20" x2="80" y2="80" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>
    `,
    exampleScenario: 'Troços de travessia rápida com elevados ventos laterais, ex: Ponte Maputo-Katembe.'
  },

  // ==================== PERIGO (P-XX) ====================
  {
    id: 'P-01',
    title: 'Curva Perigosa à Esquerda',
    type: 'Perigo',
    description: 'Adverte a proximidade de uma curva apertada para a esquerda com raio reduzido e visibilidade reduzida. Reduza a velocidade sensivelmente antes de iniciar a manobra.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Symmetrical left curving arrow -->
      <path d="M58,70 C58,60 54,52 46,46" fill="none" stroke="#000000" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M48,51 L41,43 L51,41" fill="none" stroke="#000000" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    exampleScenario: 'Descidas e trechos na Estrada Nacional N1 naProvíncia de Inhambane.'
  },
  {
    id: 'P-02',
    title: 'Curva Perigosa à Direita',
    type: 'Perigo',
    description: 'Adverte a proximidade de uma curva à direita de acentuado declive ou curvatura desfavorável à aderência.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Right curving arrow -->
      <path d="M42,70 C42,60 46,52 54,46" fill="none" stroke="#000000" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M52,51 L59,43 L49,41" fill="none" stroke="#000000" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    `,
    exampleScenario: 'Região montanhosa na província de Manica a caminho do Zimbabué.'
  },
  {
    id: 'P-03',
    title: 'Lomba na Via pública',
    type: 'Perigo',
    description: 'Indica a aproximação de lombas redutoras de velocidade, lombadas salientes no asfalto ou deformações consideráveis na rodovia.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Double bump or single central hump -->
      <path d="M22,76 L36,76 Q42,64 50,64 Q58,76 64,76 L78,76" fill="none" stroke="#000000" stroke-width="6" stroke-linecap="round"/>
    `,
    exampleScenario: 'Aproximação imediata a postos de pesagem ou escolas primárias na EN1.'
  },
  {
    id: 'P-04',
    title: 'Trabalhos na Estrada (Obras)',
    type: 'Perigo',
    description: 'Adverte sobre a existência de obras ou reparações do asfalto mais à frente, com homens ou equipamentos a laborar. Prioridade legal ao sinal de trânsito móvel de obras.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Worker shoveling -->
      <path d="M48,36 A 3.5,3.5 0 1,1 48,29 A 3.5,3.5 0 1,1 48,36 Z" fill="#000000"/>
      <path d="M43,45 L50,38 L57,44 L63,60 M43,45 L36,55 M50,38 L43,54 L44,65" stroke="#000000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <!-- Shovel and soil -->
      <path d="M36,55 L58,68 M58,68 L64,68" stroke="#000000" stroke-width="3" fill="none"/>
      <circle cx="63" cy="69" r="1.5" fill="#000000"/>
    `,
    exampleScenario: 'Obras de requalificação ou pavimentação asfáltica na Circular de Maputo.'
  },
  {
    id: 'P-05',
    title: 'Travessia de Animais Selvagens (Elefante/Leão)',
    type: 'Perigo',
    description: 'Sinal de perigo característico de Moçambique! Adverte a proximidade de zonas em que a estrada atravessa corredores biológicos de fauna bravia (elefantes, leões ou girafas). Máxima atenção, sobretudo à noite.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- High fidelity elephant vector silhouette -->
      <path d="M68,60 C68,54 62,50 56,50 C54,50 50,52 46,55 C43,58 38,58 36,56 C32,53 28,45 28,38 C28,34 32,32 34,32 C38,32 44,35 48,38 C54,40 60,38 64,43 C68,48 74,50 76,55 L74,74 L68,74 Z" fill="#000000"/>
      <rect x="36" y="58" width="8" height="15" fill="#000000" rx="1"/>
      <rect x="52" y="58" width="9" height="15" fill="#000000" rx="1"/>
      <rect x="65" y="58" width="8" height="15" fill="#000000" rx="1"/>
      <!-- Elephant trunk curved downward -->
      <path d="M28,38 Q18,40 18,52 Q21,58 24,54" stroke="#000000" stroke-width="3" fill="none" stroke-linecap="round"/>
    `,
    exampleScenario: 'Região da Reserva Especial de Maputo, Reserva do Niassa ou travessias no Parque Nacional da Gorongosa.'
  },
  {
    id: 'P-06',
    title: 'Travessia de Animais Domésticos (Gado)',
    type: 'Perigo',
    description: 'Adverte a potencial travessia descontrolada de gado bovino ou caprino. Comum em áreas rurais de Moçambique onde criadores deslocam rebanhos pela berma.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Cow Silhouette vector in 100x100 triangle -->
      <path d="M30,55 C34,50 42,48 54,48 C58,48 64,52 68,55 C70,55 74,50 74,44 L78,44 L76,64 C76,64 74,68 68,68 L32,68 C28,68 28,64 28,62 Z M35,68 L35,77 M48,68 L48,77 M60,68 L60,77 M70,68 L70,77" stroke="#000000" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <!-- Cow head/horns -->
      <path d="M74,44 Q80,44 80,38 M74,42 Q78,48 74,50" stroke="#000000" stroke-width="3.5" fill="none"/>
    `,
    exampleScenario: 'Troço da EN1 entre Chókwè, Macia e Maxixe, com intensa criação pecuária gaúcha.'
  },
  {
    id: 'P-07',
    title: 'Estreitamento de Via de Ambos os Lados',
    type: 'Perigo',
    description: 'Adverte que a largura de trânsito útil da faixa de rodagem sofrerá forte redução em consequência de pontes, desvios ou obras hidráulicas adjacentes.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Road narrowing symbols -->
      <path d="M32,74 L32,60 Q32,54 44,48 L44,36" fill="none" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
      <path d="M68,74 L68,60 Q68,54 56,48 L56,36" fill="none" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
    `,
    exampleScenario: 'Pontes metálicas estreitas de circulação alternada nas províncias da Zambézia ou Niassa.'
  },
  {
    id: 'P-08',
    title: 'Crianças ou Zona Escolar',
    type: 'Perigo',
    description: 'Adverte o condutor automobilístico a abrandar consideravelmente devido à provável presença ativa e travessia intempestiva de crianças no trajeto estudantil.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Two silhouettes representing children running -->
      <!-- Boy -->
      <circle cx="40" cy="40" r="3.5" fill="#000000"/>
      <path d="M40,44 L40,56 M35,48 L45,46 M40,56 L34,68 M40,56 L44,68" stroke="#000000" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Girl smaller -->
      <circle cx="58" cy="45" r="3" fill="#000000"/>
      <path d="M58,48 L58,58 M52,51 L64,50 M58,58 L54,68 M58,58 L62,68" stroke="#000000" stroke-width="3.5" stroke-linecap="round"/>
    `,
    exampleScenario: 'Proximidade imediata de escolas e infantários ao longo do entroncamento rodoviário residencial da Matola.'
  },
  {
    id: 'P-09',
    title: 'Perigo de Derrapagem imediata',
    type: 'Perigo',
    description: 'Adverte que o asfalto é altamente escorregadio por acumulação de óleo, poeiras ou trecho de drenagem deficiente quando chove nas estradas nacionais.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Slipping car with curved skid marks -->
      <rect x="42" y="38" width="16" height="10" rx="2" fill="#000000" transform="rotate(15 50 43)"/>
      <circle cx="45" cy="47" r="3.5" fill="#000000"/>
      <circle cx="55" cy="50" r="3.5" fill="#000000"/>
      <!-- S-shaped skid tracks -->
      <path d="M36,74 Q42,67 38,60 T48,51 M62,74 Q68,67 64,60 T74,51" stroke="#000000" stroke-width="3" stroke-linecap="round" fill="none"/>
    `,
    exampleScenario: 'Troços húmidos perto do Rio Limpopo ou áreas repletas de salitre em Sofala.'
  },
  {
    id: 'P-10',
    title: 'Queda de Pedras ou Ravinas',
    type: 'Perigo',
    description: 'Adverte que a berma ou troço rochoso é propenso a derrocadas imediatas ou queda de detritos que podem bloquear uma das faixas.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Hill slope on right with falling boulders -->
      <path d="M18,78 L18,74 L62,74 L84,32 L84,78 Z" fill="#000000"/>
      <circle cx="45" cy="50" r="4.5" fill="#000000"/>
      <polygon points="56,38 64,32 60,42" fill="#000000"/>
      <circle cx="34" cy="65" r="3" fill="#000000"/>
    `,
    exampleScenario: 'Estradas sinuosas na cordilheira de Tete na transição para Cahora Bassa.'
  },
  {
    id: 'P-11',
    title: 'Sentido Duplo de Circulação',
    type: 'Perigo',
    description: 'Adverte a aproximação de troço transitado excepcionalmente em sentido duplo, pondo fim à protecção anterior do tráfego em sentido único.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Parallel opposing arrows -->
      <path d="M38,72 L38,36 M38,36 L31,43 M38,36 L45,43" stroke="#000000" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M62,36 L62,72 M62,72 L55,65 M62,72 L69,65" stroke="#000000" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    `,
    exampleScenario: 'Final imediato do bifurcador duplicado ou portagens da circular de Maputo.'
  },
  {
    id: 'P-12',
    title: 'Passagem de Nível Sem Guarda',
    type: 'Perigo',
    description: 'Aproximação de cruzamento directo de via férrea ao mesmo nível sem barreira móvel física protetora de interdição.',
    shape: 'Triangle',
    color: 'bg-white text-black',
    customSvg: `
      <polygon points="50,12 92,85 8,85" fill="#FFFFFF" stroke="#DC2626" stroke-width="8" stroke-linejoin="round"/>
      <!-- Symmetrical steam train profile -->
      <path d="M25,66 L75,66 L75,56 L64,56 L64,44 L44,44 L44,56 L25,56 Z M64,44 L70,44 L70,48" stroke="#000000" stroke-width="4" stroke-linejoin="round" fill="none"/>
      <!-- Smoke stack and train wheels -->
      <rect x="30" y="36" width="6" height="8" fill="#000000"/>
      <circle cx="35" cy="71" r="5" fill="#000000"/>
      <circle cx="50" cy="71" r="5" fill="#000000"/>
      <circle cx="65" cy="71" r="5" fill="#000000"/>
    `,
    exampleScenario: 'Intersecção ferroviária activa do Corredor de Desenvolvimento do Norte (Nacala/Nampula).'
  },

  // ==================== INDICAÇÃO (I-XX) ====================
  {
    id: 'I-01',
    title: 'Parque de Estacionamento Autorizado',
    type: 'Indicação',
    description: 'Indica a existência de local oficial licenciado para estacionamento de viaturas de modo seguro sob supervisão municipal.',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
      <text x="50" y="66" font-family="'Inter', sans-serif" font-weight="900" font-size="48" fill="#FFFFFF" text-anchor="middle">P</text>
    `,
    exampleScenario: 'Estacionamentos sinalizados na baixa de Maputo na proximidade de hotéis ou centros comerciais.'
  },
  {
    id: 'I-02',
    title: 'Passagem para Peões (Passadeira)',
    type: 'Indicação',
    description: 'Indica a localização exacta de uma passadeira delimitada para peões efetuarem a travessia segura de forma prioritária.',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
      <polygon points="50,16 82,72 18,72" fill="#FFFFFF"/>
      <!-- Pedestrian crossing simulation -->
      <rect x="28" y="64" width="6" height="8" fill="#000000"/>
      <rect x="38" y="64" width="6" height="8" fill="#000000"/>
      <rect x="48" y="64" width="6" height="8" fill="#000000"/>
      <rect x="58" y="64" width="6" height="8" fill="#000000"/>
      <rect x="68" y="64" width="6" height="8" fill="#000000"/>
      <!-- Pedestrian -->
      <circle cx="50" cy="38" r="3.5" fill="#000000"/>
      <path d="M50,42 L50,54 M44,46 L56,44 M46,54 L44,64 M53,54 L55,64" stroke="#000000" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    `,
    exampleScenario: 'Instalada em frente a liceus, feiras agrícolas ou postos policiais moçambicanos.'
  },
  {
    id: 'I-03',
    title: 'Posto de Socorros / Hospital',
    type: 'Indicação',
    description: 'Indica a proximidade de hospital público de urgências ou posto clínico de saúde moçambicana operante 24h/dia.',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
      <circle cx="50" cy="50" r="26" fill="#FFFFFF"/>
      <!-- Symmetrical red cross -->
      <rect x="44" y="32" width="12" height="36" fill="#DC2626" rx="2"/>
      <rect x="32" y="44" width="36" height="12" fill="#DC2626" rx="2"/>
    `,
    exampleScenario: 'Acesso às imediações do Hospital Central de Maputo ou Hospital Central da Beira.'
  },
  {
    id: 'I-04',
    title: 'Posto de Abastecimento de Combustível',
    type: 'Indicação',
    description: 'Indica a proximidade imediata de gasolineira ou bomba de abastecimento de combustíveis (Gasolina, Gasóleo de estrada e serviços).',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
      <!-- Fuel Pump Machine Silhouette -->
      <rect x="32" y="30" width="26" height="42" rx="3" fill="#FFFFFF"/>
      <rect x="37" y="35" width="16" height="15" fill="#2563EB"/>
      <!-- Nozzle handle -->
      <path d="M58,40 L64,40 L64,62 C64,64 62,64 62,64 L58,64" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="45" cy="55" r="2.5" fill="#2563EB"/>
    `,
    exampleScenario: 'Combustíveis de paragem Galp ou Petromoc estrategicamente dispostos ao longo da EN1.'
  },
  {
    id: 'I-05',
    title: 'Seta de Pré-Sinalização Residencial / Interurbana',
    type: 'Indicação',
    description: 'Indica a orientação direccional correcta de mudança de rota para alcançar os destinos nacionais mais cruciais de Moçambique.',
    shape: 'Rectangle',
    color: 'bg-green-600 text-white',
    customSvg: `
      <rect x="4" y="16" width="92" height="68" rx="8" fill="#059669" stroke="#FFFFFF" stroke-width="4"/>
      <text x="14" y="38" font-family="'Inter', sans-serif" font-weight="900" font-size="9" fill="#FFFFFF">↑ MAPUTO</text>
      <text x="14" y="52" font-family="'Inter', sans-serif" font-weight="900" font-size="9" fill="#FFFFFF">→ BEIRA</text>
      <text x="14" y="66" font-family="'Inter', sans-serif" font-weight="900" font-size="9" fill="#FFFFFF">← NAMPULA</text>
      <!-- Horizontal lines divider -->
      <line x1="8" y1="42" x2="92" y2="42" stroke="#FFFFFF" stroke-dasharray="2" stroke-width="1"/>
      <line x1="8" y1="56" x2="92" y2="56" stroke="#FFFFFF" stroke-dasharray="2" stroke-width="1"/>
    `,
    exampleScenario: 'Instalado no Entroncamento de Inchope, o principal nó rodoviário interprovincial de Moçambique.'
  },
  {
    id: 'I-06',
    title: 'Telefone de Emergência SOS',
    type: 'Indicação',
    description: 'Indica a localização física de cabine telefônica pública integrada segura para comunicação imediata de acidentes rodoviários com patrulhas ou bombeiros.',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
      <!-- Telephone receiver silhouette -->
      <path d="M30,38 C30,30 40,30 50,30 C60,30 70,30 70,38 L65,42 C65,42 62,38 50,38 C38,38 35,42 35,42 Z" fill="#FFFFFF"/>
      <rect x="29" y="38" width="8" height="24" rx="2" fill="#FFFFFF"/>
      <rect x="63" y="38" width="8" height="24" rx="2" fill="#FFFFFF"/>
      <!-- Symmetrical handle -->
      <rect x="42" y="47" width="16" height="6" fill="#FFFFFF"/>
    `,
    exampleScenario: 'Postos de auxílio em pontes de travessia do Rio Zambeze e portagens da EN4.'
  },
  {
    id: 'I-07',
    title: 'Área de Atendimento ao Turista',
    type: 'Indicação',
    description: 'Indica um local oficial regulado para fornecer coordenadas cartográficas, suporte a vistos e hospitalidade a viajantes de férias.',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#78350F" stroke="#FFFFFF" stroke-width="4"/>
      <!-- Brown background typical of tourism listings -->
      <circle cx="50" cy="40" r="12" fill="none" stroke="#FFFFFF" stroke-width="3"/>
      <path d="M50,48 L50,72 M44,72 L56,72" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
      <circle cx="50" cy="24" r="5" fill="#FFFFFF"/>
    `,
    exampleScenario: 'Encontrado no acesso à Praia do Tofo, Arquipélago de Bazaruto ou Ponta de Ouro.'
  },
  {
    id: 'I-08',
    title: 'Velocidade Recomendada (50 km/h)',
    type: 'Indicação',
    description: 'Aconselha os condutores a transitar no máximo a 50 km/h por razões ecológicas, de ruído residencial ou conservação estrutural da via, sem caráter imperativo.',
    shape: 'Square',
    color: 'bg-blue-600 text-white',
    customSvg: `
      <rect x="8" y="8" width="84" height="84" rx="12" fill="#2563EB" stroke="#FFFFFF" stroke-width="4"/>
      <text x="50" y="63" font-family="'JetBrains Mono', 'Fira Code', monospace" font-weight="950" font-size="34" fill="#FFFFFF" text-anchor="middle" letter-spacing="-1.5">50</text>
    `,
    exampleScenario: 'Zona residencial histórica da Ilha de Moçambique com ruelas estreitas.'
  }
];
