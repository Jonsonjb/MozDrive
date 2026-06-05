export interface Article {
  number: number;
  title: string;
  text: string;
  category: string;
  rasteiraExame?: string;
  penalties?: string;
}

export const codeArticles: Article[] = [
  {
    number: 1,
    title: "Definições e Âmbito de Aplicação",
    text: "O trânsito de veículos e pessoas nas vias públicas do território moçambicano rege-se pelas disposições deste Código. Considera-se via pública toda a via de comunicação de uso público aberta ao livre trânsito, seja urbana ou interurbana.",
    category: "Geral",
    rasteiraExame: "Cuidado: Vias privadas que estejam abertas ao uso público também estão sujeitas às regras deste Código!"
  },
  {
    number: 10,
    title: "Documentos de Condução Obrigatórios",
    text: "O condutor de veículo automóvel na via pública deve ser portador da sua Carta de Condução, do Bilhete de Identidade (ou DIRE), do Título de Registo de Propriedade (Livrete), do Seguro Obrigatório de Responsabilidade Civil Válido, e do Manifesto do veículo.",
    category: "Documentação",
    penalties: "Conduzir sem documento físico acarreta multa e apreensão temporária do veículo até à apresentação.",
    rasteiraExame: "Copia autenticada não substitui a necessidade da carta física oficial de condução ou formato digital oficial homologado!"
  },
  {
    number: 29,
    title: "Cessão de Passagem na Rotunda",
    text: "O condutor que pretende entrar numa rotunda deve ceder a passagem aos veículos que já nela circulam, independentemente do sentido de onde se aproximem ou da faixa que ocupam.",
    category: "Regras de Passagem",
    rasteiraExame: "Na rotunda por norma NÃO se aplica a regra da via da direita para quem entra. Quem está dentro passa primeiro!"
  },
  {
    number: 45,
    title: "Manobra de Ultrapassagem",
    text: "A ultrapassagem deve efetuar-se pela esquerda. Caso o condutor da frente assinale que vai mudar de direção para a esquerda, a ultrapassagem pode efetuar-se excecionalmente pela direita.",
    category: "Manobras",
    penalties: "Ultrapassar pela direita em circunstâncias proibidas é infracção Muito Grave com suspensão de carta.",
    rasteiraExame: "Lembre-se: Em Moçambique conduzimos no lado esquerdo da via. Portanto, a ultrapassagem natural faz-se pela DIREITA. Mas se o condutor da frente for virar à direita, ultrapassamos pela ESQUERDA!"
  },
  {
    number: 81,
    title: "Utilização do Telemóvel/Celular",
    text: "É proibido ao condutor, durante a marcha do veículo, a utilização de auriculares ou aparelhos radiotelefónicos (telemóvel), exceto se dotados de tecnologia de viva-voz integrada e de única tecla de ativação.",
    category: "Segurança",
    penalties: "Multa pecuniária elevada e subtracção de pontos.",
    rasteiraExame: "Mesmo parado num semáforo vermelho, utilizar o telemóvel na mão é considerado INFRAÇÃO! A marcha do veículo não se considera encerrada em paragens momentâneas."
  },
  {
    number: 110,
    title: "Álcool e Condução Criminosa",
    text: "Conduzir com uma taxa de alcoolemia superior a 1.2 g/l de sangue é considerado condução em estado de embriaguez criminosa. O condutor é imediatamente detido e sujeito a julgamento sumário em tribunal de comarca.",
    category: "Infracções",
    penalties: "Prisão de até 1 ano e cassação imediata do direito de conduzir.",
    rasteiraExame: "Mesmo que decida recusar soprar o balão do teste do álcool, a polícia moçambicana pode levá-lo a um centro de saúde e realizar teste de sangue compulsório ou atestar sobriedade via exame clínico comportamental."
  }
];
