import { Lesson } from '../types';

// Pre-configured illustrative and high fidelity Unsplash assets matching road safety elements
const imagesByCategory: Record<string, string[]> = {
  'Regras de Trânsito': [
    'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?auto=format&fit=crop&w=750&q=80'
  ],
  'Sinalização de Trânsito': [
    'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=750&q=80'
  ],
  'Prioridades de Passagem': [
    'https://images.unsplash.com/photo-1510442650500-93217e634e4c?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?auto=format&fit=crop&w=750&q=80'
  ],
  'Velocidades e Ultrapassagens': [
    'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=750&q=80'
  ],
  'Mecânica Básica e Segurança': [
    'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=750&q=80'
  ],
  'Condução Defensiva': [
    'https://images.unsplash.com/photo-1518182170546-07661fd94144?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=750&q=80'
  ],
  'Infracções e Coimas': [
    'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1593115057322-e94b77572f20?auto=format&fit=crop&w=750&q=80',
    'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=750&q=80'
  ]
};

// Precise topics structured statically for all 50 lessons
const lessonDataList = [
  {
    title: 'Artigo 1: Definições e Conceitos Gerais de Trânsito',
    category: 'Regras de Trânsito',
    content: 'O Código da Estrada Moçambicano aplica-se ao trânsito nas vias do domínio público do Estado e vias privadas abertas ao trânsito público. Uma via pública é toda a via de comunicação terrestre destinada ao trânsito público. Condutor é a pessoa que dirige um veículo ou animal ou guia uma coluna de trânsito.',
    rasteiraTip: 'Cuidado: Animais de tracção na via são EQUIPARADOS a condutores quanto à obediência de regras de trânsito em Moçambique!'
  },
  {
    title: 'Artigo 12: Classificação Geral de Sinais de Estrada',
    category: 'Sinalização de Trânsito',
    content: 'A sinalização de trânsito em Moçambique compreende: Sinais Luminosos, Sinais de Agentes Reguladores de Trânsito, Sinais Gráficos/Verticais e Marcas Rodoviárias. A ordem de prevalência legal é soberana: as ordens de agentes prevalecem sobre toda a sinalização.',
    rasteiraTip: 'Rasteira Clássica: Um sinal vertical vermelho de paragem obrigatória (STOP) perde validade se o Agente de Trânsito fizer sinal para avançar! Siga SEMPRE o agente!'
  },
  {
    title: 'Artigo 29: Regras de Prioridade e Rotundas',
    category: 'Prioridades de Passagem',
    content: 'Nos cruzamentos e entroncamentos, a regra geral é ceder a passagem ao veículo que se aproxima pela direita. No entanto, nas rotundas, a prioridade pertence aos veículos que já circulam DENTRO da rotunda, a menos que sinalização contrária indique.',
    rasteiraTip: 'Exame Rasteira: No cruzamento com comboio ou carros de emergência com sirene, a regra da direita deixa de valer. Eles passam PRIMEIRO sempre!'
  },
  {
    title: 'Artigo 65: Limites Máximos de Velocidade',
    category: 'Velocidades e Ultrapassagens',
    content: 'Os limites máximos gerais em Moçambique para automóveis ligeiros são: 120 km/h nas auto-estradas, 80 km/h nas estradas nacionais fora de localidades e 60 km/h dentro de localidades.',
    rasteiraTip: 'Rasteira Rodoviária: Ligeiros de passageiros têm limites diferentes de pesados de mercadorias. Saiba distinguir na sua prova de código!'
  },
  {
    title: 'Estudo do Radiador e Circuito de Água em Motores',
    category: 'Mecânica Básica e Segurança',
    content: 'O radiador é um elemento crucial do sistema de refrigeração que impede o motor de derreter devido ao calor excessivo. Em províncias quentes como Tete ou Gaza, é obrigatório verificar o nível de refrigerante diariamente. Nunca abra a tampa do radiador com o motor quente.',
    rasteiraTip: 'Rasteira Mecânica: O líquido de refrigeração ideal não é água pura das bicas de Moçambique, mas sim uma mistura química anti-congelante e anti-fervura que protege as ligas de alumínio!'
  },
  {
    title: 'Aquaplanagem na Estrada Nacional N1 em Época de Chuva',
    category: 'Condução Defensiva',
    content: 'A aquaplanagem ou hidroplanagem ocorre quando uma película de água se forma entre o pneu do carro e o asfalto, fazendo o condutor perder totalmente o controlo da direcção. Para evitar, diminua a velocidade sob chuva forte comercial ou de depressão tropical.',
    rasteiraTip: 'Técnica de Ouro: Sob aquaplanagem, NUNCA pise no travão de forma brusca! Tire suavemente o pé do acelerador e segure firme a direcção em linha recta.'
  },
  {
    title: 'Níveis de Alcoolemia e o Teste de Balão da Polícia',
    category: 'Infracções e Coimas',
    content: 'Em Moçambique, taxas de álcool no sangue superiores a 0.3g/l são sancionadas severamente. Conduzir sob efeito de álcool acima do limite legal é crime sujeito a multa pesada, apreensão da carta de condução e detenção policial imediata.',
    rasteiraTip: 'Rasteira Jurídica: Recusar-se a soprar o bafómetro (teste de balão) quando ordenado pelas forças de segurança moçambicanas constitui crime de desobediência qualificado!'
  },
  {
    title: 'Cadeia de Prioridade dos Veículos de Emergência',
    category: 'Prioridades de Passagem',
    content: 'Ambulâncias, veículos de bombeiros, polícia e colunas oficiais que assinalem a sua marcha urgente com luzes azuis intermitentes e avisadores sonoros desfrutam de prioridade de trânsito em todos os cruzamentos e rotundas de Moçambique.',
    rasteiraTip: 'Perigo: Veículos de emergência NÃO dispensam o condutor da prudência de abrandar em cruzamentos cegos.'
  },
  {
    title: 'Sinais Verticais de Perigo e Advertência',
    category: 'Sinalização de Trânsito',
    content: 'Os sinais de perigo ou advertência têm forma triangular com borda vermelha e fundo branco (ou amarelo em obras). Eles avisam antecipadamente sobre curvas perigosas, pontes estreitas, locais com peões ou perigos de derrapagem.',
    rasteiraTip: 'Para o Exame: Sinais de perigo servem para ADVERTIR e impõem dever de extrema precaução e redução de velocidade pela via.'
  },
  {
    title: 'Sinais Luminosos e Semáforos nos Cruzamentos',
    category: 'Sinalização de Trânsito',
    content: 'O sistema de semáforos segue o código universal: Vermelho significa paragem obrigatória; Amarelo indica transição e obriga a parar (a menos que já esteja tão perto que não consiga de forma segura); Verde autoriza o avanço.',
    rasteiraTip: 'Atenção: A luz amarela intermitente obriga o condutor a abrandar intensamente e dar prioridade a quem vem da direita.'
  },
  {
    title: 'Overtaking Seguro em Estradas de Faixa Única (EN1)',
    category: 'Velocidades e Ultrapassagens',
    content: 'A ultrapassagem deve ser sempre efectuada pela esquerda em Moçambique (onde se circula pelo lado esquerdo). Certifique-se de ter visibilidade total, sinalize com pisca-pisca e retorne à faixa de condução assim que avistar o ultrapassado no espelho retrovisor.',
    rasteiraTip: 'Rasteira Crítica: Ultrapassar em curvas, lombas, pontes e passagens de peões é estritamente proibido pela lei rodoviária moçambicana!'
  },
  {
    title: 'Sistema de Travagem ABS e Distância de Paragem',
    category: 'Mecânica Básica e Segurança',
    content: 'O sistema antibloqueio de travões (ABS) impede que os pneus travem de forma estática deslizante sob travagem de emergência. O veículo mantém-se controlável, permitindo ao condutor desviar-se de obstáculos enquanto abranda.',
    rasteiraTip: 'Em Prova: O ABS reduz o risco de derrapar, mas em estradas de terra batida moçambicanas a distância de travagem pode ser maior que o normal!'
  },
  {
    title: 'Aderência e Pressão Correcta dos Pneus de Carga',
    category: 'Condução Defensiva',
    content: 'Pneus com pressão abaixo das recomendações geram instabilidade térmica e maior consumo de combustível. Pneus excessively cheios perdem contacto ideal com a estrada, reduzindo a estabilidade em curvas. Meça a pressão semanalmente com pneus frios.',
    rasteiraTip: 'Profundidade Mínima: Por lei em Moçambique, a profundidade mínima dos sulcos dos pneus é de 1.6 mm para ligeiros.'
  },
  {
    title: 'Falta de Manifesto, Seguro e Documentação Obrigatória',
    category: 'Infracções e Coimas',
    content: 'Todo o proprietário de automóvel em Moçambique é obrigado por lei a portar a seguinte pasta de documentos: Livrete do Veículo, Título de Propriedade, Apólice de Seguro de Responsabilidade Civil, Taxa de Rádio (Manifesto) e a Carta de Condução válida.',
    rasteiraTip: 'Rasteira Administrativa: Não portar o documento físico original (ou cópia autenticada legally) resulta em multa imediata no posto policial, mesmo que a taxa esteja paga digitais!'
  },
  {
    title: 'Uso de Luzes: Médios vs Máximos e Iluminação Urbana',
    category: 'Regras de Trânsito',
    content: 'As luzes médias (médios) devem ser ligadas desde o anoitecer ao amanhecer, ou em condições de má visibilidade diurna. Os máximos devem ser desligados (mudando para médios) sempre que cruzar com outro veículo para evitar cegar o condutor oposto.',
    rasteiraTip: 'Multa no Exame: Usar luzes máximas de forma constante dentro de zonas urbanas com boa iluminação pública constitui contra-ordenação leve punível com coima!'
  },
  {
    title: 'Marcas Rodoviárias e Linhas Contínuas ou Interrompidas',
    category: 'Sinalização de Trânsito',
    content: 'Marcas no asfalto orientam as trajectórias. Uma linha contínua longitudinal proíbe o condutor de cruzar ou transpor um lado para o outro. Linhas interrompidas ou tracejadas permitem a mudança de faixa para ultrapassagens de segurança.',
    rasteiraTip: 'Atenção Extrema: Linha mista (uma contínua e outra interrompida lado a lado): a regra a aplicar depende da linha que estiver mais próxima do seu lado do veículo!'
  },
  {
    title: 'A Regra Geral da Direita nos Cruzamentos',
    category: 'Prioridades de Passagem',
    content: 'Na ausência de qualquer sinal gráfico de prioridade, semáforos ou agentes de regulação, todo o condutor é obrigado a ceder passagem aos veículos que se aproximem pelo seu lado direito. Esta é a regra mãe de trânsito em Moçambique.',
    rasteiraTip: 'Rasteira Clássica: Um veículo prioritário (como ambulância) perde a sua prioridade se aceder a uma via sem utilizar sinais sonoros de alerta!'
  },
  {
    title: 'Distância de Segurança entre Veículos em Auto-estrada',
    category: 'Velocidades e Ultrapassagens',
    content: 'Todo o condutor deve manter uma distância de segurança adequada do veículo que segue imediatamente à sua frente. Use a regra dos dois segundos para calcular a distância e dobre este espaço sob condições de estrada molhada.',
    rasteiraTip: 'Como calcular: Escolha um ponto de referência estático (como um poste). Quando o carro à frente passar, conte mil e um, mil e dois. O seu carro só deve passar o ponto após os dois segundos.'
  },
  {
    title: 'Manutenção preventiva: Óleo do Motor e Transmissão',
    category: 'Mecânica Básica e Segurança',
    content: 'O lubrificante de motor reduz o atrito térmico de peças internas móveis. Descuidar dos prazos de mudança do óleo ou circular abaixo da marca mínima da vareta de medição acarretará a gripagem destrutiva total do motor caríssimo.',
    rasteiraTip: 'Verificação Correcta: A vareta de medição deve ser lida com o veículo nivelado estacionado plano horizontal e com o motor desligado e frio.'
  },
  {
    title: 'Condução Nocturna e Fadiga do Condutor na Via',
    category: 'Condução Defensiva',
    content: 'A condução nocturna restringe severamente o campo visual espacial à área iluminada pelos faróis. Com cansaço acumulado do dia, o tempo de reacção física do cérebro duplica de tempo, elevando drasticamente riscos de colisão contra obstáculos.',
    rasteiraTip: 'Dica Defensiva: Se sentir pálpebras pesadas ou cansaço persistente, pare obrigatoriamente num local iluminado e seguro (bomba de combustível) e durma 20 minutos.'
  },
  {
    title: 'Multas Pesadas pelo Uso de Telemóvel ao Volante',
    category: 'Infracções e Coimas',
    content: 'O manuseamento ou uso de telemóvel/celular pelo condutor com o veículo em movimento é estritamente proibido pela lei rodoviária moçambicana, excepção apenas para dispositivos auriculares com microfones mãos-livres homologados.',
    rasteiraTip: 'Rasteira do Policial: Estar parado no semáforo vermelho com telemóvel na mão continua sendo uma infracção sujeita a multa!'
  },
  {
    title: 'Inversão de Marcha em Pontes, Curvas e Lombas',
    category: 'Regras de Trânsito',
    content: 'A inversão do sentido de marcha deve ser executada apenas em locais onde a visibilidade técnica permita realizar a manobra sem prejudicar a segurança rodoviária geral de terceiros. É proibida em auto-estradas, pontes e lombas.',
    rasteiraTip: 'Locais Proibidos: É expressamente proibido fazer inversão de marcha a menos de 50 metros de curvas perigosas ou cumes de lombas com visibilidade truncada!'
  },
  {
    title: 'Sinais de Obrigação e Delimitação Especial',
    category: 'Sinalização de Trânsito',
    content: 'Estes sinais têm formato circular de fundo azul e rebordo branco. Eles obrigam à adopção de comportamentos específicos descritos pelas figuras, como velocidade mínima obrigatória ou sentido giratório delimitador.',
    rasteiraTip: 'Contraste Importante: Sinais de proibição são circulares de borda vermelha e fundo branco; Sinais de obrigação são circulares de fundo azul.'
  },
  {
    title: 'Sinal de Stop vs Cedência de Passagem no Cruzamento',
    category: 'Prioridades de Passagem',
    content: 'O sinal octogonal vermelho de STOP obriga à paragem ABSOLUTA do veículo antes da linha de paragem no asfalto, mesmo que não venha um único carro na via principal. O triângulo invertido de Cedência de Passagem obriga a dar prioridade mas não exige paragem se a via estiver vazia.',
    rasteiraTip: 'Erro Eliminatório: Apenas abrandar em sinal de STOP sem imobilizar totalmente as quatro rodas do veículo resulta em reprovação automática imediata no exame de condução!'
  },
  {
    title: 'Velocidade Excessiva vs Velocidade Inadequada',
    category: 'Velocidades e Ultrapassagens',
    content: 'Velocidade excessiva é ultrapassar o limite numérico da lei (ex: circular a 80 km/h num limite de 60). Velocidade inadequada é circular dentro do limite numérico mas desajustado ao ambiente físico (ex: circular a 55 km/h sob chuva torrencial em zona escolar).',
    rasteiraTip: 'Ambas geram punições e acidentes. O condutor defensivo ajusta o velocímetro de acordo com o asfalto, clima e tráfego.'
  },
  {
    title: 'Uso do Cinto de Segurança e Airbags Activos',
    category: 'Mecânica Básica e Segurança',
    content: 'O cinto de segurança de fixação múltipla é o principal dispositivo passivo de retenção de passageiros. Impede que os ocupantes sejam arremessados contra o párabrisas ou ejectados para fora do habitáculo num capotamento.',
    rasteiraTip: 'Rasteira Mecânica: O airbag sem o cinto de segurança fivelado pode decapitar ou quebrar o pescoço do condutor ao expandir explosivamente!'
  },
  {
    title: 'Condução sob Nevoeiro Intenso em Namaacha',
    category: 'Condução Defensiva',
    content: 'Sob forte nevoeiro ou fumo florestal, a visibilidade cai de forma acentuada. O condutor deve ligar as luzes de cruzamento (médios) e, se equipado, os faróis de nevoeiro. Reduza a velocidade pela via a níveis altamente seguros.',
    rasteiraTip: 'Perigo de Morte: NUNCA ligue as quatro piscas de emergência enquanto o veículo estiver em andamento contínuo! O pisca-pisca de aviso duplo indica paragem ou avaria!'
  },
  {
    title: 'Infracções Muito Graves e Suspensão da Carta de Condução',
    category: 'Infracções e Coimas',
    content: 'Infracções como condução sobre efeito severo de álcool, fuga após sinistro com feridos ou excesso de velocidade gravíssimo resultam em suspensão imediata da habilitação para conduzir, apreensão de viaturas e processos criminais.',
    rasteiraTip: 'Regra Moçambicana: A reincidência em infracções classificadas como Muito Graves num intervalo inferior a 12 meses provoca cassação permanente do direito de conduzir!'
  },
  {
    title: 'Paragem e Estacionamento em Passeios e Vias Públicas',
    category: 'Regras de Trânsito',
    content: 'Paragem é a imobilização temporária pelo tempo estritamente necessário para embarque de passageiros ou carga rápida. Estacionamento é o abandono permanente da viatura. É proibido estacionar sobre sarjetas, pontes ou bloqueando acessos.',
    rasteiraTip: 'O Peão Primeiro: Estacionar viaturas bloqueando totalmente ou parcialmente os passeios de peões é punível com bloqueio e reboque imediato da viatura pelos conselhos municipais.'
  },
  {
    title: 'Sinais Temporários de Obras na Via Pública',
    category: 'Sinalização de Trânsito',
    content: 'Sinalização temporária de obras herda as tipologias tradicionais de perigo e indicação, mas adquire fundos cor de laranja ou amarelos altamente reflexivos. Eles determinam rotas temporárias, desvios e limites drásticos de velocidade.',
    rasteiraTip: 'Sinalização Suprema: Se houver divergência de velocidade, a placa de obras prevalece sobre a sinalização estática comum de via!'
  },
  {
    title: 'Prioridade na Entrada de Auto-estradas e Vias Rápidas',
    category: 'Prioridades de Passagem',
    content: 'A entrada de auto-estradas faz-se geralmente por vias auxiliares de aceleração. Os veículos que pretendem entrar na auto-estrada devem ceder passagem aos carros que já circulam com velocidade desenvolvida na via rápida principal.',
    rasteiraTip: 'Técnica Correcta: Use a totalidade da via de aceleração para igualar a velocidade de circulação antes de tentar aceder de forma suave.'
  },
  {
    title: 'Ultrapassagem pela Direita e Casos Excepcionais',
    category: 'Velocidades e Ultrapassagens',
    content: 'A regra é ultrapassar pela esquerda. Porém, pode-se ultrapassar de forma legal pela direita nos seguintes casos exclusivos: se o condutor da frente assinalar claramente que vai mudar de direcção para a esquerda e deixar espaço livre, ou em ferrovias urbanas.',
    rasteiraTip: 'Doutrina de Exame: Em vias urbanas com múltiplas filas de trânsito paralelas no mesmo sentido, a progressão rápida de uma fila não é considerada ultrapassagem legal.'
  },
  {
    title: 'Sistema de Direcção e Amortecedores Gastos',
    category: 'Mecânica Básica e Segurança',
    content: 'A suspensão do veículo composta por amortecedores robustos absorve choques das estradas esburacadas de Moçambique. Amortecedores rotos aumentam a distância de paragem e diminuem a estabilidade lateral em curvas severas.',
    rasteiraTip: 'Perigo Invisível: Amortecedores ou folgas na direcção desgastam os pneus de modo desigual e podem desintegrar juntas de suspensão a velocidades altas.'
  },
  {
    title: 'Efeitos da Fadiga e Sono ao Conduzir de Madrugada',
    category: 'Condução Defensiva',
    content: 'O sono provoca micro-surtos de inconsciência cerebral de 1 a 5 segundos. Conduzir cansado de madrugada em longas viagens inter-provinciais equivale mentalmente a conduzir com taxa de alcoolemia elevada no sangue.',
    rasteiraTip: 'Mitos Falsos: Café forte, vidros abertos com vento frio ou som alto NÃO eliminam fisiologicamente o sono. Apenas dormir resolve!'
  },
  {
    title: 'Consequências Criminais por Fuga após Sinistro',
    category: 'Infracções e Coimas',
    content: 'O envolvimento de condutor num acidente com vítimas corporais exige assistência médica imediata, aviso rápido às autoridades de socorro e fixação de perícias. Fugir do local para fugir da culpa é crime tipificado de omissão de socorro criminal.',
    rasteiraTip: 'Medida Máxima: Omissão de auxílio no trânsito violenta a lei básica e gera detenção preventiva inafiançável e processo-crime penal moçambicano.'
  },
  {
    title: 'Marcha-atrás e Regras Fundamentais de Segurança',
    category: 'Regras de Trânsito',
    content: 'A marcha-atrás é caracterizada legalmente como manobra de recurso auxiliar em Moçambique. Deve realizar-se lentamente e no menor percurso físico possível. Não goza de qualquer prioridade de passagem sobre outros utentes.',
    rasteiraTip: 'Excluidos por Lei: A marcha-atrás é proibida em auto-estradas, curvas de reduzida visibilidade e rotundas urbanas!'
  },
  {
    title: 'Sinais de Mensagem Variável em Vias Urbanas',
    category: 'Sinalização de Trânsito',
    content: 'Dispositivos luminosos digitais montados em pórticos dão avisos imediatos em tempo real sobre congestionamentos, tempestades, desvios na via pública ou acidentes em progresso.',
    rasteiraTip: 'Prevalência legal: As instruções gráficas destes painéis electrónicos sobrepõem-se à sinalização fixa estática anterior da rodovia.'
  },
  {
    title: 'Prioridade dos Veículos sobre Carris (Comboios)',
    category: 'Prioridades de Passagem',
    content: 'Os veículos que circulam sobre carris, como comboios ou metropolitanos de superfície, gozam de prioridade absoluta de passagem sobre qualquer viatura ou peão em cruzamentos ou passagens de nível sinalizadas ou não.',
    rasteiraTip: 'Morte de Certa: O comboio precisa de centenas de metros para imobilizar-se mesmo aplicando o travão máximo de emergência. Cedência absoluta sempre!'
  },
  {
    title: 'Limites Especiais para Condutores Recém-cartados',
    category: 'Velocidades e Ultrapassagens',
    content: 'Condutores principiantes em Moçambique no seu primeiro ano de condução estão sob restrições adicionais de velocidade nalguns escalões e não devem abusar de limites máximos genéricos para condutores experimentados.',
    rasteiraTip: 'Identificação Própria: Por regulamento, condutores principiantes devem afixar a chapa identificadora com a letra "P" na retaguarda do veículo.'
  },
  {
    title: 'O Painel de Instrumentos e Luzes de Aviso Vermelhas',
    category: 'Mecânica Básica e Segurança',
    content: 'O painel de instrumentos monitoriza o estado vital da viatura. As luzes de aviso seguem cores de semáforo: Vermelho (Exige paragem de emergência do motor); Amarelo (Aviso de manutenção necessária); Verde/Azul (Luzes activadas).',
    rasteiraTip: 'Rasteira do Painel: Duas luzes críticas vermelhas exigem desligar o motor de imediato na berma: Sem pressão de Óleo ou Excesso de Temperatura do Circuito de Água!'
  },
  {
    title: 'Distância de Reacção vs Distância de Travagem',
    category: 'Condução Defensiva',
    content: 'Distância de reacção é o espaço percorrido desde que o condutor avista o obstáculo até tocar no travão. Distância de travagem é o espaço percorrido pós-toque no pedal até à paragem física do veículo. A soma de ambas equivale à Distância de Paragem.',
    rasteiraTip: 'Matemática do Exame: Se duplicar a velocidade da sua viatura, a distância de travagem do veículo quadruplica fisicamente devido às leis da inércia cinética!'
  },
  {
    title: 'Multas e Perda de Pontos para Excesso de Velocidade',
    category: 'Infracções e Coimas',
    content: 'Exceder limites da via capturados por radares policiais ou dispositivos automáticos acarreta multas monetárias severas em Moçambique e processos adjacentes que diminuem a pontuação cadastrada do condutor.',
    rasteiraTip: 'Radar Digital: A polícia de trânsito moçambicana utiliza radares laser digitais de alta precisão calibrados que capturam imagens para provar a infracção.'
  },
  {
    title: 'Trânsito de Peões e Passadeiras (Zonas Escolares)',
    category: 'Regras de Trânsito',
    content: 'Nas passadeiras marcadas (Zebra Crossing) para trânsito de peões, os condutores devem ceder totalmente a passagem aos peões que já iniciaram a travessia. Reduza severamente a velocidade perto de escolas e comutadores infantis.',
    rasteiraTip: 'O Peão Soberano: Ao mudar de direcção em cruzamentos, o condutor deve ceder passagem a peões que atravessem a via adjacente, mesmo que não exista passadeira desenhada!'
  },
  {
    title: 'Sinalização Sonora (Buzinas) e suas Proibições',
    category: 'Sinalização de Trânsito',
    content: 'A buzina deve ser usada com toques breves e estritamente como advertência para evitar acidentes. O seu uso irracional ou prolongado constitui perturbação da ordem pública sonora, punível com multas.',
    rasteiraTip: 'Uso Nocturno: Durante a noite, dentro das cidades e localidades de Moçambique, a buzina deve ser substituída por sinais luminosos curtos de faróis (sinal de luzes).'
  },
  {
    title: 'Agente Regulador de Trânsito e Sinais Manuais',
    category: 'Prioridades de Passagem',
    content: 'Os agentes reguladores de trânsito gerem cruzamentos saturados através de posturas de braço. Braço erguido verticalmente: Paragem obrigatória para todos os utentes. Braços estendidos horizontalmente: Obriga a parar o trânsito que de frente ou retaguarda se aproxime dele.',
    rasteiraTip: 'Regra de Ouro: O peito e as costas do agente humano funcionam como uma barreira contínua inviolável de STOP para si, enquanto os flancos abertos libertam a passagem!'
  },
  {
    title: 'Uso Seguro da Faixa de Rodagem e Bermas',
    category: 'Velocidades e Ultrapassagens',
    content: 'A faixa de rodagem destina-se exclusivamente ao trânsito rápido de veículos. A berma lateral de terra ou asfalto serve para trânsito de peões, paragem de emergência ou estacionamento forçado por avaria.',
    rasteiraTip: 'Contra-ordenação Grave: Utilizar a berma para realizar ultrapassagens cortando caminho pelo lado de terra constitui contra-ordenação gravíssima em Moçambique!'
  },
  {
    title: 'Mecânica de Emergência: Mudar o Pneu Furado',
    category: 'Mecânica Básica e Segurança',
    content: 'Mudar um pneu exige parar em local plano seguro na berma lateral, puxar o travão de mão com força, fivelar luzes de sinalização e colocar o triângulo de pré-sinalização a uma distância mínima adequada na retaguarda.',
    rasteiraTip: 'Segurança Física: Desaperte as porcas do pneu furado parcialmente apenas enquanto a viatura ainda estiver com as rodas apoiadas no asfalto firme, antes de subir com o macaco de elevação!'
  },
  {
    title: 'Direcção Correcta do Volante e Postura Ergonómica',
    category: 'Condução Defensiva',
    content: 'O condutor deve segurar o volante com as duas mãos na posição equivalente às "9 horas e 15 minutos" de um relógio de agulhas. Esta postura garante torque físico imediato para desviar de buracos na estrada sem cruzar desordenadamente os braços.',
    rasteiraTip: 'Ao Volante: Nunca conduza com braços esticados completamente ou com uma única mão no topo do volante, isso anula tempos de reacção de micro-ginitas!'
  },
  {
    title: 'Documentos Obrigatórios para Condutores Estrangeiros',
    category: 'Infracções e Coimas',
    content: 'Condutores provenientes do estrangeiro necessitam de portar Carta de Condução Internacional válida, passaporte ou DIRE com carimbo migratório válido e seguros transfronteiriços temporários (COMESA) averbados.',
    rasteiraTip: 'Turista atento: Cartas de condução estrangeiras sem tradução oficial ou sem as convenções de Viena não habilitam trânsito local moçambicano.'
  },
  {
    title: 'Transporte de Crianças de Forma Segura (Cadeiras)',
    category: 'Regras de Trânsito',
    content: 'É proibido o transporte de crianças com menos de 12 anos de idade no banco da frente das viaturas ligeiras. Elas devem ser transportadas obrigatoriamente no banco traseiro com cintos de segurança adequados ou cadeirinhas infantis homologadas de acordo com a sua idade e massa física.',
    rasteiraTip: 'Rasteira Gravíssima: Transportar bebés no colo do passageiro dianteiro é classificado como condução perigosa gravíssima com multa severamente cara!'
  }
];

export const mockLessons: Lesson[] = lessonDataList.map((data, index) => {
  const id = index + 1;
  const isPremium = id > 25;
  
  // Assign appropriate illustrative image categories from imagesByCategory array
  const categoryImages = imagesByCategory[data.category] || imagesByCategory['Regras de Trânsito'];
  const imageUrl = categoryImages[index % categoryImages.length];

  return {
    id,
    title: data.title,
    category: data.category,
    content: data.content,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    imageUrl: imageUrl,
    isPremium,
    rasteiraTip: data.rasteiraTip,
    asset_url: imageUrl,
    asset_type: id % 2 === 0 ? 'diagrama' : 'demonstracao_real'
  };
});
