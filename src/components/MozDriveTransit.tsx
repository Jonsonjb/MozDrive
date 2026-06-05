import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Bell, Sparkles, Cpu, AlertTriangle, 
  CheckCircle2, RefreshCw, Smartphone, HeartHandshake, Eye, EyeOff,
  HelpCircle, MessageCircle, DollarSign, BookOpen, Scale, Compass, Volume2,
  ShieldCheck, Check, FileText, Ban, AlertOctagon, Info, Award, Trophy, RotateCcw
} from 'lucide-react';
import { collection, getDocs, doc, setDoc, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase-init';
import { trafficSigns, Sinal } from '../data/sinais';

// Interface oficial de multa para suportar ambos os padrões solicitados
interface Multa {
  id: string;
  nome: string;
  nome_da_infracao: string;
  preco: number;
  preco_meticais: number;
  grupo: string;
  grupo_categoria: string;
  descricao: string;
  artigo?: string; // Novo campo oficial
}

// Interface de Placas de Trânsito Interativas
interface Placa {
  id: string;
  codigo: string;
  nome: string;
  categoria: 'Regulamentação' | 'Perigo' | 'Indicação';
  artigo: string;
  descricao: string;
  simbolo: string;
}

// Lista padrão de infrações em Moçambique para Semeação Activa de Dados
const defaultMultas: Multa[] = [
  {
    id: "infracao_001",
    nome: "Estacionamento Proibido",
    nome_da_infracao: "Estacionamento Proibido",
    preco: 1000,
    preco_meticais: 1000,
    grupo: "Leve",
    grupo_categoria: "Leve",
    descricao: "Parar ou estacionar o veículo em local sinalizado com placa de proibição expressa.",
    artigo: "Artigo 49"
  },
  {
    id: "infracao_002",
    nome: "Falta de Cinto de Segurança",
    nome_da_infracao: "Falta de Cinto de Segurança",
    preco: 2000,
    preco_meticais: 2000,
    grupo: "Média",
    grupo_categoria: "Média",
    descricao: "Não utilização do cinto de segurança obrigatório pelo condutor ou qualquer um dos passageiros.",
    artigo: "Artigo 82"
  },
  {
    id: "infracao_003",
    nome: "Uso de Telemóvel ao Conduzir",
    nome_da_infracao: "Uso de Telemóvel ao Conduzir",
    preco: 2500,
    preco_meticais: 2500,
    grupo: "Grave",
    grupo_categoria: "Grave",
    descricao: "Utilização ou manuseamento de telemóvel durante a marcha do veículo na via pública.",
    artigo: "Artigo 81"
  },
  {
    id: "infracao_004",
    nome: "Excesso de Velocidade dentro das Localidades",
    nome_da_infracao: "Excesso de Velocidade dentro das Localidades",
    preco: 4000,
    preco_meticais: 4000,
    grupo: "Grave",
    grupo_categoria: "Grave",
    descricao: "Exceder os limites gerais ou específicos de velocidade regulamentados para as vias urbanas.",
    artigo: "Artigo 62"
  },
  {
    id: "infracao_005",
    nome: "Desrespeito ao Sinal STOP ou Vermelho",
    nome_da_infracao: "Desrespeito ao Sinal STOP ou Vermelho",
    preco: 4000,
    preco_meticais: 4000,
    grupo: "Grave",
    grupo_categoria: "Grave",
    descricao: "Não imobilizar totalmente o veículo perante um sinal STOP ou avançar sob semáforo luminoso vermelho.",
    artigo: "Artigo 20"
  },
  {
    id: "infracao_006",
    nome: "Falta de Seguro Obrigatório de Responsabilidade Civil",
    nome_da_infracao: "Falta de Seguro de Responsabilidade Civil",
    preco: 5000,
    preco_meticais: 5000,
    grupo: "Grave",
    grupo_categoria: "Grave",
    descricao: "Circular na via pública moçambicana sem seguro de terceiros obrigatório válido.",
    artigo: "Artigo 10"
  },
  {
    id: "infracao_007",
    nome: "Condução sob Efeito de Álcool (Taxa >= 1.2 g/l)",
    nome_da_infracao: "Condução sob o Efeito de Álcool",
    preco: 10000,
    preco_meticais: 10000,
    grupo: "Muito Grave",
    grupo_categoria: "Muito Grave",
    descricao: "Apresentar taxa de álcool no sangue igual ou superior a 1,2 g/l. Constitui crime rodoviário.",
    artigo: "Artigo 110"
  },
  {
    id: "infracao_008",
    nome: "Conduzir sem Carta de Condução",
    nome_da_infracao: "Conduzir sem Carta de Condução",
    preco: 10000,
    preco_meticais: 10000,
    grupo: "Muito Grave",
    grupo_categoria: "Muito Grave",
    descricao: "Não possuir documento legal de habilitação (carta ou licença) válido para a categoria conduzida.",
    artigo: "Artigo 101"
  }
];

// Base Oficial de Placas de Trânsito para Moçambique
const defaultPlacas: Placa[] = [
  {
    id: "placa_stop",
    codigo: "R-1",
    nome: "Paragem Obrigatória (STOP)",
    categoria: "Regulamentação",
    artigo: "Artigo 21",
    descricao: "Obriga o condutor a imobilizar o veículo antes de entrar no cruzamento ou entroncamento e ceder a passagem.",
    simbolo: "STOP"
  },
  {
    id: "placa_lim_60",
    codigo: "C-14",
    nome: "Velocidade Máxima (60 km/h)",
    categoria: "Regulamentação",
    artigo: "Artigo 65",
    descricao: "Proíbe circular a velocidade em km/h superior à indicada. Limite padrão dentro das cidades de Moçambique.",
    simbolo: "60"
  },
  {
    id: "placa_proibido_ultrapassar",
    codigo: "C-15",
    nome: "Proibição de Ultrapassagem",
    categoria: "Regulamentação",
    artigo: "Artigo 31",
    descricao: "Proíbe ultrapassar todos os veículos motorizados que não sejam de duas rodas sem carro lateral.",
    simbolo: "🚫🚗"
  },
  {
    id: "placa_curva_dir",
    codigo: "A-1b",
    nome: "Curva Perigosa à Direita",
    categoria: "Perigo",
    artigo: "Artigo 12",
    descricao: "Adverte para o perigo decorrente de uma curva acentuada à direita, exigindo redução preventiva de marcha.",
    simbolo: "➡️📈"
  },
  {
    id: "placa_rotunda_frente",
    codigo: "A-25",
    nome: "Aproximação de Rotunda",
    categoria: "Perigo",
    artigo: "Artigo 29",
    descricao: "Indica cruzamento em rotunda. O condutor que circula na faixa giratória interior tem prioridade de passagem.",
    simbolo: "🔄"
  },
  {
    id: "placa_socorro",
    codigo: "I-1",
    nome: "Posto de Primeiros Socorros",
    categoria: "Indicação",
    artigo: "Artigo 15",
    descricao: "Informa a proximidade de assistência hospitalar ou posto clínico na beira da estrada nacional.",
    simbolo: "🏥"
  },
  {
    id: "placa_lomba",
    codigo: "A-17",
    nome: "Lomba ou Estrada Deformada",
    categoria: "Perigo",
    artigo: "Artigo 14",
    descricao: "Indica depressão ou lomba acentuada na rodovia que exige diminuição de velocidade extrema.",
    simbolo: "🐫"
  },
  {
    id: "placa_sentido_unico",
    codigo: "I-23",
    nome: "Trânsito em Sentido Único",
    categoria: "Indicação",
    artigo: "Artigo 18",
    descricao: "Informa que a via de estrada nacional à frente comporta tráfego operante apenas numa única direção.",
    simbolo: "⬆️"
  }
];

export function MozDriveTransit() {
  // Multas state lists
  const [multas, setMultas] = useState<Multa[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  // Sub Tab Navigation
  const [activeSubTab, setActiveSubTab] = useState<'multas' | 'placas' | 'flashcards' | 'checklist'>('multas');

  // Pre-Driving Checklist state
  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem('mozdrive_predriving_checklist');
      return stored ? JSON.parse(stored) : {
        'pneus': false,
        'luzes': false,
        'travoes': false,
        'retrovisores': false,
        'oleo': false,
        'combustivel': false,
        'cinto': false,
        'documentaria': false
      };
    } catch {
      return {
        'pneus': false,
        'luzes': false,
        'travoes': false,
        'retrovisores': false,
        'oleo': false,
        'combustivel': false,
        'cinto': false,
        'documentaria': false
      };
    }
  });

  const [tripStarted, setTripStarted] = useState(false);
  const [tripDuration, setTripDuration] = useState(0);
  const [tripSpeed, setTripSpeed] = useState(0);

  // Auto save checklist state
  useEffect(() => {
    localStorage.setItem('mozdrive_predriving_checklist', JSON.stringify(checklist));
  }, [checklist]);

  // Simulated driving effect
  useEffect(() => {
    let interval: any;
    if (tripStarted) {
      interval = setInterval(() => {
        setTripDuration(prev => prev + 1);
        // Vary simulated speed slightly around normal 50-70 km/h block
        setTripSpeed(() => Math.floor(45 + Math.random() * 18));
      }, 1000);
    } else {
      setTripDuration(0);
      setTripSpeed(0);
    }
    return () => clearInterval(interval);
  }, [tripStarted]);

  const toggleChecklistItem = (itemId: string) => {
    setChecklist(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const isChecklistComplete = Object.values(checklist).every(v => v === true);

  const startTrip = () => {
    if (!isChecklistComplete) return;
    setTripStarted(true);
  };

  const endTrip = () => {
    setTripStarted(false);
  };

  const resetChecklist = () => {
    setChecklist({
      'pneus': false,
      'luzes': false,
      'travoes': false,
      'retrovisores': false,
      'oleo': false,
      'combustivel': false,
      'cinto': false,
      'documentaria': false
    });
    setTripStarted(false);
  };
  
  // Flashcards Game & Learning States
  const [flashcardCategory, setFlashcardCategory] = useState<'Todos' | 'Regulamentação' | 'Perigo' | 'Indicação'>('Todos');
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [flashcardMode, setFlashcardMode] = useState<'learn' | 'quiz'>('learn');
  const [knownFlashcards, setKnownFlashcards] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem('mozdrive_known_sinais');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Quiz Mode Options and state
  const [quizOptions, setQuizOptions] = useState<Sinal[]>([]);
  const [quizSelectedId, setQuizSelectedId] = useState<string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizStreak, setQuizStreak] = useState(0);

  // Helper arrays for Flashcards
  const getFilteredSinais = () => {
    return trafficSigns.filter(s => flashcardCategory === 'Todos' || s.type === flashcardCategory);
  };

  const currentFilteredSinais = getFilteredSinais();
  const currentSign = currentFilteredSinais[flashcardIndex] || currentFilteredSinais[0];

  const buildQuizOptions = (correctSign: Sinal, allSinais: Sinal[]) => {
    if (!correctSign || allSinais.length < 4) {
      // Safely fallback to any signs if category has too few questions
      const pool = allSinais.length >= 4 ? allSinais : trafficSigns;
      const distractors = pool.filter(s => s.id !== correctSign?.id);
      const shuffledDistractors = [...distractors].sort(() => 0.5 - Math.random());
      const selectedDistractors = shuffledDistractors.slice(0, 3);
      const options = [correctSign, ...selectedDistractors].sort(() => 0.5 - Math.random());
      setQuizOptions(options);
      return;
    }
    const distractors = allSinais.filter(s => s.id !== correctSign.id);
    const shuffledDistractors = [...distractors].sort(() => 0.5 - Math.random());
    const selectedDistractors = shuffledDistractors.slice(0, 3);
    const options = [correctSign, ...selectedDistractors].sort(() => 0.5 - Math.random());
    setQuizOptions(options);
  };

  useEffect(() => {
    setFlashcardFlipped(false);
    setQuizSelectedId(null);
    setQuizAnswered(false);
  }, [flashcardIndex, flashcardCategory]);

  useEffect(() => {
    if (flashcardMode === 'quiz' && currentSign) {
      buildQuizOptions(currentSign, currentFilteredSinais);
    }
  }, [flashcardIndex, flashcardCategory, flashcardMode]);

  const toggleSinalKnown = (sinalId: string) => {
    const updated = {
      ...knownFlashcards,
      [sinalId]: !knownFlashcards[sinalId]
    };
    setKnownFlashcards(updated);
    localStorage.setItem('mozdrive_known_sinais', JSON.stringify(updated));
  };

  const speakSign = (title: string, description: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = `Placa de trânsito: ${title}. Significado: ${description}`;
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = 'pt-PT';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Placa Filters & Search Query
  const [placaSearch, setPlacaSearch] = useState('');
  const [selectedPlacaCategory, setSelectedPlacaCategory] = useState<'Todos' | 'Regulamentação' | 'Perigo' | 'Indicação'>('Todos');
  const [selectedPlacaDetail, setSelectedPlacaDetail] = useState<Placa | null>(defaultPlacas[0]);

  // Simular Pagamentos de Multas (PWA interactive state map)
  const [paidFines, setPaidFines] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem('mozdrive_paid_fines');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Smart Varredura States (substitutes camera/scanner)
  const [scanInput, setScanInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scannerResult, setScannerResult] = useState<any | null>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState('');

  // Save paid status map
  useEffect(() => {
    localStorage.setItem('mozdrive_paid_fines', JSON.stringify(paidFines));
  }, [paidFines]);

  // 1. Carregar/Semear dados de Multas do Firestore de forma optimizada
  useEffect(() => {
    fetchFines();
  }, []);

  const fetchFines = async () => {
    setLoading(true);
    const pathForGet = 'multas';
    try {
      const q = query(collection(db, pathForGet));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        // Se a coleção estiver vazia, efetua a Semeação Dinâmica para dar vida ao ecossistema
        await seedFines();
      } else {
        const list: Multa[] = [];
        querySnapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Multa);
        });
        setMultas(list);
      }
    } catch (error) {
      console.warn("Falha ao consultar multas do Firestore. Ativando base local offline/gratuita de segurança:", error);
      // Fallback gracioso offline de alta aderência
      setMultas(defaultMultas);
    } finally {
      setLoading(false);
    }
  };

  const seedFines = async () => {
    setSeeding(true);
    const pathForWrite = 'multas';
    try {
      for (const m of defaultMultas) {
        await setDoc(doc(db, pathForWrite, m.id), m);
      }
      setMultas(defaultMultas);
    } catch (error) {
      console.error("Erro na semente de infrações:", error);
      // Fallback reativo
      setMultas(defaultMultas);
    } finally {
      setSeeding(false);
    }
  };

  // Toggle fine payment
  const handleTogglePayment = (fineId: string) => {
    setPaidFines(prev => ({
      ...prev,
      [fineId]: !prev[fineId]
    }));
  };

  // Automated Smart Varredura engine
  const handleSmartVarredura = (termOverride?: string) => {
    const term = (termOverride !== undefined ? termOverride : scanInput).trim();
    if (!term) return;

    // Se houver clique em chip, atualiza o campo de input
    if (termOverride !== undefined) {
      setScanInput(termOverride);
    }

    setScanning(true);
    setScannerResult(null);
    setScanProgress(0);
    setScanStatus('Iniciando varredura por IA...');

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setScanProgress(currentProgress);

      if (currentProgress === 20) {
        setScanStatus('Consultando base oficial / Código da Estrada...');
      } else if (currentProgress === 50) {
        setScanStatus('Varrendo artigos compatíveis e penalidades...');
      } else if (currentProgress === 80) {
        setScanStatus('Consolidando resultados e taxas...');
      } else if (currentProgress >= 100) {
        clearInterval(interval);
        
        // Find match in our dataset
        const q = term.toLowerCase();
        // Matching search query directly
        const matched = defaultMultas.find(m => 
          m.nome.toLowerCase().includes(q) ||
          m.nome_da_infracao.toLowerCase().includes(q) ||
          m.descricao.toLowerCase().includes(q) ||
          (m.artigo && m.artigo.toLowerCase().includes(q)) ||
          m.id.toLowerCase().includes(q)
        );

        if (matched) {
          setScannerResult({
            identified: true,
            id: matched.id,
            type: "Artigo Oficial Concluido",
            label: matched.nome_da_infracao,
            group: matched.grupo_categoria || matched.grupo,
            description: matched.descricao,
            relatedFine: `${(matched.preco_meticais || matched.preco).toLocaleString('pt-MZ')} MT`,
            artigoNum: matched.artigo || "Artigo Geral"
          });
          // Speak article if possible!
          speakArticle(matched.nome_da_infracao, matched.artigo || "Artigo Regulamentar");
        } else {
          setScannerResult({
            identified: false,
            type: "Fim da Varredura",
            label: "Artigo não Encontrado",
            group: "Pesquisa Geral",
            description: `A varredura inteligente do novo Código de Estrada não encontrou um artigo específico de multa regulamentado para o termo "${term}". Recomendamos pesquisar palavras simples como "cinto", "álcool", "velocidade" ou "celular".`,
            relatedFine: "N/A",
            artigoNum: "Sem Artigo"
          });
        }
        setScanning(false);
      }
    }, 120);
  };

  // Text to Speech
  const speakArticle = (text: string, artigo: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = `Atenção condutor Moçambicano. Detetamos infração no ${artigo}. Conduta: ${text}. Dirija com cuidado!`;
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = 'pt-PT';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Filtragem inteligente de Busca (Pesquisa por nome, descrição ou código)
  const filteredMultas = multas.filter(m => {
    const q = searchQuery.toLowerCase();
    return (
      m.nome.toLowerCase().includes(q) ||
      m.nome_da_infracao.toLowerCase().includes(q) ||
      m.grupo.toLowerCase().includes(q) ||
      m.grupo_categoria.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.descricao.toLowerCase().includes(q) ||
      m.preco.toString().includes(q)
    );
  });

  // Placas search filter
  const filteredPlacas = defaultPlacas.filter(p => {
    const isCategoryMatch = selectedPlacaCategory === 'Todos' || p.categoria === selectedPlacaCategory;
    const isSearchMatch = p.nome.toLowerCase().includes(placaSearch.toLowerCase()) || 
                          p.descricao.toLowerCase().includes(placaSearch.toLowerCase()) ||
                          p.codigo.toLowerCase().includes(placaSearch.toLowerCase());
    return isCategoryMatch && isSearchMatch;
  });

  // Visual Road Sign Icon Generator in Vector Mode
  const getRenderPlacaVector = (simbolo: string, categoria: string) => {
    if (categoria === 'Regulamentação') {
      if (simbolo === 'STOP') {
        return (
          <div className="w-16 h-16 bg-red-600 border-2 border-white rounded-lg flex items-center justify-center font-bold font-sans text-xs tracking-tight text-white shadow-md relative group-hover:scale-110 transition-transform duration-300" style={{ clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)' }}>
            STOP
          </div>
        );
      }
      return (
        <div className="w-16 h-16 bg-white border-4 border-red-600 rounded-full flex items-center justify-center font-bold font-sans text-sm text-slate-900 shadow-md group-hover:scale-110 transition-transform duration-300">
          <span className="font-mono text-base font-black">{simbolo}</span>
        </div>
      );
    } else if (categoria === 'Perigo') {
      return (
        <div className="w-16 h-16 bg-yellow-400 border-4 border-red-600 flex items-center justify-center text-xl text-slate-900 shadow-md transform rotate-45 group-hover:scale-110 transition-transform duration-300 overflow-hidden">
          <span className="transform -rotate-45 font-mono text-sm font-black">{simbolo}</span>
        </div>
      );
    } else {
      // Indicação
      return (
        <div className="w-16 h-16 bg-blue-600 border-2 border-white rounded-xl flex items-center justify-center text-2xl text-white shadow-md group-hover:scale-110 transition-transform duration-300">
          <span className="transform font-mono text-sm font-black">{simbolo}</span>
        </div>
      );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner Principal MozDriveTransit */}
      <div className="frosted-glass rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-xl border border-white/5">
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 max-w-xl">
          <div className="w-16 h-16 bg-[#0B132B] rounded-2xl border border-[#00D4B2]/40 shadow-lg flex items-center justify-center shrink-0">
            <Compass className="w-8 h-8 text-[#00D4B2] animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="inline-flex items-center space-x-1.5 bg-[#00D4B2]/10 border border-[#00D4B2]/20 px-3 py-0.5 rounded-full text-[#00D4B2] text-[10px] font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>Módulo Oficial de Trânsito MZ</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight leading-tight">
              MozDrive <span className="text-[#00D4B2]">Trânsito</span>
            </h2>
            <p className="text-gray-300 text-xs leading-relaxed">
              Consulte multas oficiais de Moçambique, aceda ao Varredor Inteligente e explore a Biblioteca Interativa de Placas de Trânsito.
            </p>
          </div>
        </div>

        {/* Focus guidance tag */}
        <div className="hidden md:flex flex-col items-end text-right shrink-0">
          <span className="text-[10px] text-gray-400 uppercase font-mono tracking-wider">Base Regulatória</span>
          <span className="text-[#00D4B2] font-black text-xs uppercase">REVOLUÇÃO DIGITAL v2026</span>
        </div>
      </div>

      {/* SUB TAB CONTROLLERS: MULTAS VS PLACAS VS FLASHCARDS VS CHECKLIST (NATIVE APP TABS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3 bg-[#0B132B]/60 p-1.5 rounded-2xl border border-white/5">
        <button
          onClick={() => setActiveSubTab('multas')}
          className={`py-2.5 md:py-3 px-4 rounded-xl text-[11px] md:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
            activeSubTab === 'multas'
              ? 'bg-[#00D4B2] text-[#0B132B] font-black shadow-lg scale-[1.01]'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>Multas & Varredura IA</span>
        </button>
        <button
          onClick={() => setActiveSubTab('placas')}
          className={`py-2.5 md:py-3 px-4 rounded-xl text-[11px] md:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
            activeSubTab === 'placas'
              ? 'bg-[#00D4B2] text-[#0B132B] font-black shadow-lg scale-[1.01]'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Ban className="w-4 h-4 shrink-0" />
          <span>Placas de Trânsito MZ</span>
        </button>
        <button
          onClick={() => setActiveSubTab('flashcards')}
          className={`py-2.5 md:py-3 px-4 rounded-xl text-[11px] md:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
            activeSubTab === 'flashcards'
              ? 'bg-[#00D4B2] text-[#0B132B] font-black shadow-lg scale-[1.01]'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>Flashcards Sinais</span>
        </button>
        <button
          onClick={() => setActiveSubTab('checklist')}
          className={`py-2.5 md:py-3 px-4 rounded-xl text-[11px] md:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
            activeSubTab === 'checklist'
              ? 'bg-[#00D4B2] text-[#0B132B] font-black shadow-lg scale-[1.01]'
              : 'text-gray-300 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Checklist Preventivo</span>
        </button>
      </div>

      {/* SECTION A: SYSTEM SEARCH FINES & IA SCANNER */}
      {activeSubTab === 'multas' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LADO ESQUERDO: CAMERA LIVE VIEWPORT & RESULTADO */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            
            {/* Caixa de Visualização de Varredura por Texto */}
            <div className="frosted-glass rounded-3xl p-6 flex flex-col space-y-4 relative overflow-hidden">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest flex items-center space-x-1.5">
                  <Cpu className="w-4 h-4 text-[#00D4B2] animate-spin" style={{ animationDuration: '6s' }} />
                  <span>Varredor de Artigos IA</span>
                </span>
                <span className="text-[9px] bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/25 py-0.5 px-2 rounded font-mono font-black uppercase tracking-wider">
                  TEXT SCAN
                </span>
              </div>

              {/* Input Form Box for Fine articles search */}
              <div className="space-y-3 bg-[#0B132B]/50 p-4 rounded-2xl border border-white/5">
                <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest block font-bold">Escreva o Comportamento ou Artigo</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ex: cinto, celular, excesso, Artigo 110, álcool..."
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleSmartVarredura(); }}
                    className="w-full bg-[#0B132B] hover:bg-black/40 text-white placeholder-gray-500 py-3 px-3.5 rounded-xl border border-white/5 focus:border-[#00D4B2]/70 focus:outline-none transition-all text-xs font-semibold"
                  />
                  <button
                    onClick={() => handleSmartVarredura()}
                    disabled={scanning || !scanInput.trim()}
                    className="bg-[#00D4B2] hover:bg-[#00bda0] disabled:opacity-40 text-[#0B132B] font-black text-xs uppercase px-4 rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Varrer</span>
                  </button>
                </div>

                {/* Fast test Pills/Chips triggers */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block">Gatilhos Rápidos:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Uso de Celular', term: 'celular' },
                      { label: 'Sem Cinto', term: 'cinto' },
                      { label: 'Embriaguez', term: 'álcool' },
                      { label: 'Velocidade', term: 'velocidade' },
                      { label: 'Sem Carta', term: 'carta' },
                      { label: 'Artigo 10', term: 'Artigo 10' }
                    ].map((pill, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSmartVarredura(pill.term)}
                        disabled={scanning}
                        className="text-[10px] bg-white/5 hover:bg-[#00D4B2]/15 border border-white/10 hover:border-[#00D4B2]/30 py-1 px-2.5 rounded-lg text-gray-300 hover:text-[#00D4B2] font-semibold transition-colors uppercase font-mono cursor-pointer"
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Viewport simulation */}
              <div className="aspect-video w-full rounded-2xl bg-[#0B132B] relative border border-white/5 overflow-hidden flex items-center justify-center shadow-inner">
                
                {!scannerResult && !scanning && (
                  <div className="text-center p-6 space-y-4 max-w-xs">
                    <div className="w-12 h-12 bg-white/5 border border-white/5 rounded-full flex items-center justify-center text-[#00D4B2]/70 mx-auto">
                      <Search className="w-6 h-6" />
                    </div>
                    <p className="text-xs text-gray-400 font-medium leading-relaxed">
                      Clique em um gatilho rápido acima ou digite uma conduta para simular a varredura do Código Estrada Moçambique.
                    </p>
                  </div>
                )}

                {scanning && (
                  <div className="absolute inset-0 flex flex-col justify-center items-center p-6 bg-[#0B132B]/95 z-10 text-center">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,212,178,0.06)_0%,_transparent_70%)] animate-pulse" />
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#00D4B2] to-transparent shadow-[0_0_15px_#00D4B2] animate-bounce w-full" />
                    
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
                      className="w-12 h-12 rounded-full border-2 border-dashed border-[#00D4B2] flex items-center justify-center text-[#00D4B2]"
                    >
                      <RefreshCw className="w-6 h-6" />
                    </motion.div>
                    
                    <div className="space-y-2 mt-4 z-10">
                      <h4 className="text-xs font-black text-white uppercase tracking-wider font-mono">
                        VARREDURA DIGITAL ACTIVA: {scanProgress}%
                      </h4>
                      <p className="text-[10px] text-gray-400 leading-relaxed font-mono italic max-w-xs">
                        {scanStatus}
                      </p>
                      
                      <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden mx-auto border border-white/10 mt-1">
                        <div 
                          className="h-full bg-gradient-to-r from-[#00D4B2] to-blue-500 transition-all duration-150" 
                          style={{ width: `${scanProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* SCANNER RESULT OUTPUT CARD (HOLOGRAPHIC MODE) */}
                <AnimatePresence>
                  {scannerResult && !scanning && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute inset-0 bg-[#0B132B]/95 rounded-2xl p-5 space-y-3 flex flex-col justify-between overflow-y-auto"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 flex">
                        <div className="w-1/3 h-full bg-[#009739]" />
                        <div className="w-1/3 h-full bg-[#000000]" />
                        <div className="w-1/3 h-full bg-[#FFD200]" />
                      </div>

                      <div className="flex justify-between items-start mt-2">
                        <div>
                          <span className="text-[9px] font-mono text-[#00D4B2]/90 bg-[#00D4B2]/10 border border-[#00D4B2]/20 px-2 py-0.5 rounded uppercase font-black tracking-wider block inline-block">
                            {scannerResult.artigoNum}
                          </span>
                          <h4 className="text-white font-black text-sm uppercase tracking-tight mt-1.5 leading-tight">
                            {scannerResult.label || "Elemento Identificado"}
                          </h4>
                        </div>
                        {scannerResult.relatedFine && scannerResult.relatedFine !== "N/A" && (
                          <span className="bg-red-500/10 text-red-400 text-xs px-2.5 py-1 rounded border border-red-500/20 font-black shrink-0">
                            {scannerResult.relatedFine}
                          </span>
                        )}
                      </div>

                      <div className="border-t border-white/10 pt-2.5 space-y-2 font-sans">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-gray-400 font-medium">Gravidade regulamentar:</span>
                          <strong className="text-white uppercase font-mono tracking-tight text-[#00D4B2] font-black">
                            {scannerResult.group || "Prescrição Geral"}
                          </strong>
                        </div>
                        
                        <div className="text-[11px] text-gray-300 leading-relaxed bg-black/40 p-2.5 rounded-lg border border-white/5 max-h-[75px] overflow-y-auto italic font-sans text-left">
                          "{scannerResult.description || "Nenhuma descrição detalhada disponível."}"
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-1 border-t border-white/5">
                        <button
                          onClick={() => speakArticle(scannerResult.label, scannerResult.artigoNum)}
                          className="text-[10px] bg-[#00D4B2]/10 hover:bg-[#00D4B2]/20 border border-[#00D4B2]/20 text-[#00D4B2] py-1 px-3 rounded-lg font-black uppercase flex items-center space-x-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Dizer Artigo</span>
                        </button>

                        <button
                          onClick={() => setScannerResult(null)}
                          className="text-[10px] text-gray-400 hover:text-white transition-colors flex items-center space-x-1 uppercase font-bold bg-transparent cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Limpar</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>

            </div>

          </div>

          {/* LADO DIREITO: BUSCA DE INFRAÇÕES DE MULTAS COM FIRESTORE */}
          <div className="lg:col-span-7 flex flex-col space-y-6">
            
            {/* Caixa de Pesquisa de Multas */}
            <div className="frosted-glass rounded-3xl p-6.5 flex flex-col space-y-5">
              <div className="space-y-1">
                <h3 className="text-white font-black text-base uppercase tracking-tight flex items-center space-x-2">
                  <Scale className="w-5 h-5 text-[#00D4B2]" />
                  <span>Base Reativa de Infrações & Multas Oficial</span>
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Pesquise por nome, trechos da lei, preços em Meticais ou código de código de estrada para consultar penalidades.
                </p>
              </div>

              {/* Input bar */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Exemplo: 'Estacionamento Proibido', 'Álcool', 'infracao_001', 'Leve'..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0B132B]/70 hover:bg-[#0B132B]/95 text-white placeholder-gray-500 py-3.5 px-11 rounded-xl border border-white/5 focus:border-[#00D4B2]/70 focus:outline-none transition-all text-xs font-semibold"
                />
                <Search className="w-5 h-5 text-gray-500 absolute left-3.5 top-3.5" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-gray-400 hover:text-white absolute right-3.5 top-3.5 uppercase font-bold font-mono cursor-pointer"
                  >
                    Limpar
                  </button>
                )}
              </div>

              {/* Fine records count & loading/seeding handlers */}
              {loading ? (
                <div className="py-20 text-center space-y-4 bg-[#0B132B]/35 rounded-2xl border border-white/5">
                  <RefreshCw className="w-8 h-8 text-[#00D4B2] animate-spin mx-auto" />
                  <p className="text-xs text-gray-400 font-mono">Carregando auto de infrações do plano nacional...</p>
                  
                  {/* Skeletal Visual Effect during loading */}
                  <div className="max-w-md mx-auto space-y-2 px-10">
                    <div className="h-5 bg-white/5 rounded animate-pulse" />
                    <div className="h-3.5 bg-white/5 rounded animate-pulse w-3/4 mx-auto" />
                    <div className="h-3 bg-white/5 rounded animate-pulse w-1/2 mx-auto" />
                  </div>
                </div>
              ) : seeding ? (
                <div className="py-20 text-center space-y-3 bg-[#0B132B]/35 rounded-2xl border border-white/5 animate-pulse">
                  <Cpu className="w-8 h-8 text-[#00D4B2] animate-spin mx-auto" />
                  <p className="text-xs text-gray-400 font-mono">Semeadura inicial ativa no FireStore, aguarde...</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  <div className="flex justify-between items-center text-xs font-mono text-gray-500">
                    <span>DOCUMENTOS EMITIDO DIÁRIO</span>
                    <span className="text-[#00D4B2] font-semibold">{filteredMultas.length} cadastros de {multas.length}</span>
                  </div>

                  {filteredMultas.length === 0 ? (
                    <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-xs text-gray-400">Nenhuma infração regulamentar encontrada com estes parâmetros.</p>
                    </div>
                  ) : (
                    filteredMultas.map((m) => {
                      const isPaid = paidFines[m.id] === true;
                      return (
                        <motion.div
                          layout
                          key={m.id}
                          className="bg-gradient-to-br from-[#0B132B]/80 to-[#1C2541]/85 border border-[#00D4B2]/10 rounded-2xl p-5 transition-all flex flex-col justify-between relative overflow-hidden shadow-lg group hover:border-[#00D4B2]/30"
                        >
                          {/* Top Authentic Watermark Title Frame */}
                          <div className="flex justify-between items-center border-b border-white/10 pb-2.5 mb-3 text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                            <span className="flex items-center gap-1">
                              <FileText className="w-3.5 h-3.5 text-[#00D4B2]" />
                              <span>OFICIAL MZ • AUTO DE CONTRA-ORDENAÇÃO</span>
                            </span>
                            <span className="font-bold text-[#00D4B2]">REF: {m.id.toUpperCase()}</span>
                          </div>

                          <div className="space-y-2.5 text-left">
                            <div className="flex items-center space-x-2.5">
                              <span className="text-[9px] bg-[#00D4B2]/10 border border-[#00D4B2]/20 text-[#00D4B2] py-0.5 px-2 rounded font-mono uppercase font-black">
                                {m.artigo || "Artigo Geral"}
                              </span>
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                                m.grupo_categoria === 'Muito Grave' || m.grupo === 'Muito Grave'
                                  ? 'bg-red-500/10 text-red-400 border border-red-500/25'
                                  : m.grupo_categoria === 'Grave' || m.grupo === 'Grave'
                                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                                    : 'bg-green-500/10 text-green-400 border border-green-500/25'
                              }`}>
                                {m.grupo_categoria || m.grupo}
                              </span>
                            </div>

                            <h4 className="text-white text-sm sm:text-base font-black uppercase tracking-tight leading-snug">
                              {m.nome_da_infracao || m.nome}
                            </h4>
                            <p className="text-xs text-gray-300 leading-relaxed italic max-w-xl bg-black/20 p-2.5 rounded-lg border border-white/5 font-sans">
                              "{m.descricao}"
                            </p>
                          </div>

                          {/* Flag of Mozambique Stamp watermark corner back */}
                          <div className="absolute right-0 bottom-1/2 translate-y-1/2 opacity-[0.03] select-none pointer-events-none transform translate-x-2">
                            <svg className="w-40 h-40" viewBox="0 0 100 100" fill="currentColor">
                              <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="2" fill="none" />
                              <text x="50" y="55" fontSize="10" textAnchor="middle" fontWeight="bold">REPÚBLICA DE MOÇAMBIQUE</text>
                            </svg>
                          </div>

                          <div className="border-t border-white/10 mt-4.5 pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            {/* Fine Price Section */}
                            <div>
                              <span className="text-[10px] text-gray-400 font-mono tracking-wider uppercase block">Penalidade Oficial</span>
                              <div className="text-lg sm:text-2xl font-black text-rose-400 tracking-tight font-mono">
                                {(m.preco_meticais || m.preco).toLocaleString('pt-MZ')} <span className="text-xs">MT</span>
                              </div>
                            </div>

                            {/* Payment simulation and status (The document seal) */}
                            <div className="flex items-center space-x-3 self-end sm:self-auto">
                              {/* Seal Status Icon */}
                              <div className="text-left flex flex-col items-end mr-1">
                                <span className="text-[8.5px] text-gray-500 font-mono uppercase block">Selo Digital</span>
                                <span className={`text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 font-mono ${
                                  isPaid ? 'text-emerald-400' : 'text-rose-500'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${isPaid ? 'bg-emerald-400' : 'bg-rose-500 animate-pulse'}`} />
                                  <span>{isPaid ? 'PAGO / ARQUIVADO' : 'PENDENTE / EM ATRASO'}</span>
                                </span>
                              </div>

                              <button
                                onClick={() => handleTogglePayment(m.id)}
                                className={`text-[10.5px] px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider transition-all cursor-pointer shadow flex items-center space-x-1.5 border ${
                                  isPaid
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-[#0B132B]'
                                    : 'bg-red-500 text-white border-red-600 hover:bg-red-600 shadow-red-500/10 hover:shadow-red-500/25'
                                }`}
                              >
                                {isPaid ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 shrink-0" />
                                    <span>Pagar Outra vez</span>
                                  </>
                                ) : (
                                  <>
                                    <DollarSign className="w-3.5 h-3.5 shrink-0" />
                                    <span>Simular Pagamento</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Dynamic Seed Button fallback for sandbox operators */}
              <div className="flex justify-end pt-1">
                <button
                  onClick={seedFines}
                  disabled={loading || seeding}
                  className="text-[9px] text-gray-500 hover:text-gray-300 font-mono uppercase flex items-center space-x-1 bg-transparent hover:underline cursor-pointer"
                >
                  <span>Sincronizar Banco Multas</span>
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* SECTION B: ROAD SIGNS LIBRARY (PLACAS DE TRÂNSITO PROTAGONISTAS) */}
      {activeSubTab === 'placas' && (
        <div className="space-y-6">
          
          {/* Sign board header and filter controls */}
          <div className="frosted-glass rounded-3xl p-6 space-y-5 text-left border border-white/5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-[#00D4B2] font-mono uppercase tracking-wider font-extrabold block">Acervo Codificado</span>
                <h3 className="text-white font-black text-base uppercase tracking-tight flex items-center gap-2">
                  <Ban className="w-5 h-5 text-red-500" />
                  <span>Sinalização Rodoviária de Moçambique</span>
                </h3>
                <p className="text-xs text-gray-400 leading-relaxed max-w-xl">
                  Selecione as categorias de placas ou digite no buscador para consultar as regias de conformidade exigidas pelo Código de Estrada.
                </p>
              </div>
              
              {/* Reset to see all search input */}
              <div className="relative max-w-xs w-full">
                <input
                  type="text"
                  placeholder="Pesquisar placa ex: STOP, curva, 60..."
                  value={placaSearch}
                  onChange={(e) => setPlacaSearch(e.target.value)}
                  className="w-full bg-[#0B132B]/70 hover:bg-[#0B132B]/95 text-white placeholder-gray-500 py-2.5 px-9 rounded-xl border border-white/5 focus:border-[#00D4B2]/70 focus:outline-none transition-all text-xs font-semibold"
                />
                <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3" />
                {placaSearch && (
                  <button
                    onClick={() => setPlacaSearch('')}
                    className="text-[10px] text-gray-400 hover:text-white absolute right-3 top-3 uppercase font-mono cursor-pointer"
                  >
                    X
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4.5">
              {(['Todos', 'Regulamentação', 'Perigo', 'Indicação'] as const).map((catName) => {
                const isSelected = selectedPlacaCategory === catName;
                return (
                  <button
                    key={catName}
                    onClick={() => {
                      setSelectedPlacaCategory(catName);
                      // Reset details view when category updates to first compatible matched element
                      const matchedFirst = defaultPlacas.find(p => catName === 'Todos' || p.categoria === catName);
                      setSelectedPlacaDetail(matchedFirst || null);
                    }}
                    className={`px-3.5 py-1.5 text-[10.5px] font-bold uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#00D4B2] text-[#0B132B] border-[#00D4B2] font-black shadow'
                        : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {catName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Interactive Layout: Grid of signs (Left/6 cols) & Active visual details inspection card (Right/6 cols) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-left">
            
            {/* Visual plates Selection Track (7 Cols) */}
            <div className="md:col-span-7 bg-[#0B132B]/40 border border-white/5 p-5 rounded-3xl space-y-4 max-h-[500px] overflow-y-auto">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase font-black">Sinalização Encontrada</span>
                <span className="text-[10px] font-mono text-[#00D4B2] font-semibold">{filteredPlacas.length} de {defaultPlacas.length} Placas</span>
              </div>

              {filteredPlacas.length === 0 ? (
                <div className="py-12 text-center text-gray-500 font-sans text-xs">
                  Nenhuma placa encontrada para a categoria ou termo de busca informado.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {filteredPlacas.map((placa) => {
                    const isSelected = selectedPlacaDetail?.id === placa.id;
                    return (
                      <div
                        key={placa.id}
                        onClick={() => setSelectedPlacaDetail(placa)}
                        className={`p-4 rounded-2xl flex flex-col items-center justify-between text-center cursor-pointer transition-all border group relative h-[142px] ${
                          isSelected
                            ? 'bg-gradient-to-br from-[#00D4B2]/10 to-transparent border-[#00D4B2] shadow'
                            : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10 hover:scale-[1.01]'
                        }`}
                      >
                        {/* Render Vectorial SVG */}
                        <div className="py-2">
                          {getRenderPlacaVector(placa.simbolo, placa.categoria)}
                        </div>

                        {/* Title and Identification code */}
                        <div className="space-y-1.5 mt-2">
                          <span className="text-[9px] font-mono font-bold text-[#00D4B2] block">{placa.codigo}</span>
                          <h4 className="text-[10.5px] text-white font-bold uppercase tracking-tight leading-tight line-clamp-1">{placa.nome}</h4>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Active plate Detail Inspection Card (5 Cols) */}
            <div className="md:col-span-5">
              <AnimatePresence mode="wait">
                {selectedPlacaDetail ? (
                  <motion.div
                    key={selectedPlacaDetail.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="frosted-glass rounded-3xl p-6 flex flex-col justify-between h-full space-y-6 relative border border-[#00D4B2]/20 shadow-xl overflow-hidden"
                  >
                    {/* Decorative Top Line of Mozambique colors */}
                    <div className="absolute top-0 left-0 right-0 h-1 flex">
                      <div className="w-1/3 h-full bg-[#009739]" />
                      <div className="w-1/3 h-full bg-[#000000]" />
                      <div className="w-1/3 h-full bg-[#FFD200]" />
                    </div>

                    <div className="space-y-5">
                      {/* Big Interactive Visual representation */}
                      <div className="aspect-square max-w-[160px] mx-auto bg-[#0B132B] rounded-2xl border border-white/10 flex items-center justify-center p-6 shadow-inner relative group">
                        {getRenderPlacaVector(selectedPlacaDetail.simbolo, selectedPlacaDetail.categoria)}
                        
                        <div className="absolute bottom-2 left-2 right-2 text-center">
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-800 text-gray-400 font-bold border border-white/5 uppercase">
                            Código: {selectedPlacaDetail.codigo}
                          </span>
                        </div>
                      </div>

                      {/* Heading and details */}
                      <div className="space-y-2.5">
                        <div className="flex items-center space-x-2.5">
                          <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded ${
                            selectedPlacaDetail.categoria === 'Regulamentação'
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                              : selectedPlacaDetail.categoria === 'Perigo'
                                ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {selectedPlacaDetail.categoria}
                          </span>
                          <span className="text-[9px] bg-white/5 text-gray-400 px-2 py-0.5 rounded font-mono font-bold uppercase">
                            {selectedPlacaDetail.artigo}
                          </span>
                        </div>

                        <h4 className="text-white text-base font-black uppercase tracking-tight leading-snug">
                          {selectedPlacaDetail.nome}
                        </h4>
                        
                        <div className="text-xs text-gray-200 leading-relaxed font-sans bg-black/40 p-3.5 rounded-xl border border-white/5 max-h-[120px] overflow-y-auto italic">
                          "{selectedPlacaDetail.descricao}"
                        </div>
                      </div>
                    </div>

                    {/* Educational Tip and speech caller */}
                    <div className="border-t border-white/10 pt-4 flex items-center justify-between">
                      <button
                        onClick={() => speakArticle(selectedPlacaDetail.nome, selectedPlacaDetail.artigo || "Artigo Regulamentar")}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-gray-200 py-1.5 px-3.5 rounded-xl font-bold uppercase flex items-center space-x-1.5 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Falar Significado</span>
                      </button>

                      <div className="text-right">
                        <span className="text-[8px] text-gray-500 font-mono tracking-wider block">CONFORMIDADE</span>
                        <span className="text-emerald-400 font-mono text-[9px] font-extrabold uppercase">AUTO DE EXAME MZ</span>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <div className="frosted-glass rounded-3xl p-6 text-center text-gray-400 flex flex-col justify-center items-center h-full min-h-[300px]">
                    <Info className="w-8 h-8 text-[#00D4B2]/60 mb-2 animate-bounce" />
                    <p className="text-xs font-medium max-w-xs">Escolha uma placa de trânsito ao lado para simular o auto-exemplo oficial.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>
      )}

      {/* SECTION C: INTERACTIVE FLASHCARDS TRAINING & ACTIVE RECALL */}
      {activeSubTab === 'flashcards' && (
        <div className="space-y-6">
          {/* Header Dashboard section */}
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-[#00D4B2] uppercase tracking-widest flex items-center space-x-1.5">
                  <Trophy className="w-4 h-4 animate-bounce" />
                  <span>Treino Activo de Memorização</span>
                </span>
                <h3 className="text-white font-extrabold text-lg uppercase tracking-tight">
                  Flashcards Interativos de Sinais
                </h3>
                <p className="text-gray-400 text-xs leading-relaxed max-w-2xl">
                  A forma mais rápida de dominar as placas regulamentares, de indicação e de perigo. Alterne entre o estudo livre e o modo de desafio quiz!
                </p>
              </div>

              {/* Mode toggler buttons */}
              <div className="flex bg-[#0B132B] p-1 rounded-xl border border-white/5">
                <button
                  onClick={() => {
                    setFlashcardMode('learn');
                    setFlashcardIndex(0);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 ${
                    flashcardMode === 'learn'
                      ? 'bg-[#00D4B2] text-[#0B132B]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Estudo Livre</span>
                </button>
                <button
                  onClick={() => {
                    setFlashcardMode('quiz');
                    setFlashcardIndex(Math.floor(Math.random() * currentFilteredSinais.length));
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 ${
                    flashcardMode === 'quiz'
                      ? 'bg-[#00D4B2] text-[#0B132B]'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Desafio Quiz</span>
                </button>
              </div>
            </div>

            {/* Filter by Category for Flashcards */}
            <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-4">
              <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider mr-2">Grupo de Sinais:</span>
              {(['Todos', 'Regulamentação', 'Perigo', 'Indicação'] as const).map((cat) => {
                const isSelected = flashcardCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setFlashcardCategory(cat);
                      setFlashcardIndex(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#00D4B2]/10 border-[#00D4B2]/35 text-[#00D4B2]'
                        : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:border-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}

              <div className="ml-auto text-right text-[10px] font-mono text-gray-400">
                Sinais disponíveis: <strong className="text-white">{currentFilteredSinais.length}</strong>
              </div>
            </div>

            {/* Memorization Progress Bar */}
            <div className="bg-[#0B132B]/50 rounded-xl p-3 border border-white/5 flex flex-col sm:flex-row items-center gap-3.5">
              <div className="w-full sm:w-auto shrink-0 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-[11px] font-mono text-gray-300">
                  Progresso: <strong className="text-emerald-400">
                    {currentFilteredSinais.filter(s => knownFlashcards[s.id]).length} / {currentFilteredSinais.length} memorizados
                  </strong>
                </span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ 
                    width: `${currentFilteredSinais.length > 0 
                      ? (currentFilteredSinais.filter(s => knownFlashcards[s.id]).length / currentFilteredSinais.length) * 100 
                      : 0}%` 
                  }}
                />
              </div>
            </div>
          </div>

          {currentFilteredSinais.length === 0 ? (
            <div className="frosted-glass rounded-3xl p-12 text-center border border-white/5 space-y-3">
              <Info className="w-10 h-10 text-gray-500 mx-auto" />
              <h4 className="text-gray-300 font-bold uppercase text-sm">Nenhum sinal encontrado nesta categoria</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto">Tente selecionar outro grupo de sinais de trânsito no menu acima.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              
              {/* LADO ESQUERDO: CENTRAL FLASHCARD FLIPPING / QUIZ DISPLAY (7 cols) */}
              <div className="md:col-span-7 flex flex-col space-y-4">
                
                {flashcardMode === 'learn' ? (
                  /* LEARN MODE CARD */
                  <div className="w-full min-h-[380px] flex flex-col justify-between">
                    <motion.div
                      onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                      className={`relative w-full h-[320px] rounded-3xl cursor-pointer shadow-2xl transition-all duration-500 border ${
                        flashcardFlipped 
                          ? 'bg-[#1C2541]/90 border-[#00D4B2]/20' 
                          : 'bg-[#0B132B]/80 border-white/5 hover:border-white/10'
                      }`}
                      style={{ perspective: '1000px' }}
                    >
                      {/* FRONT OF CARD (Visual signplate and ID) */}
                      {!flashcardFlipped ? (
                        <div className="absolute inset-0 flex flex-col justify-between p-6">
                          <div className="flex justify-between items-center w-full">
                            <span className="text-[10px] font-mono bg-white/5 border border-white/5 px-2.5 py-1 rounded font-bold text-gray-400 group-hover:text-white transition-colors">
                              {currentSign.id} | Regulamento Oficial
                            </span>
                            <span className={`text-[9px] font-mono px-2 py-0.5 rounded uppercase font-black tracking-wider ${
                              currentSign.type === 'Regulamentação' 
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                : currentSign.type === 'Perigo'
                                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                  : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}>
                              {currentSign.type}
                            </span>
                          </div>

                          <div className="flex flex-col items-center justify-center space-y-4 grow py-4">
                            {/* Visual Inline SVG vector */}
                            <div className="w-36 h-36 border border-white/5 bg-slate-950/45 p-4 rounded-3xl flex items-center justify-center drop-shadow-xl hover:scale-105 transition-transform duration-300">
                              <svg 
                                viewBox="0 0 100 100" 
                                className="w-28 h-28" 
                                dangerouslySetInnerHTML={{ __html: currentSign.customSvg }} 
                              />
                            </div>
                          </div>

                          <div className="text-center space-y-1">
                            <span className="text-[9.5px] font-mono font-bold text-[#00D4B2]/70 uppercase tracking-widest block animate-pulse">
                              Clique para Revelar Significado 🔄
                            </span>
                            <span className="text-[8.5px] font-sans text-gray-400 tracking-wide block">
                              Associe o desenho à regra para fixar na memória.
                            </span>
                          </div>
                        </div>
                      ) : (
                        /* BACK OF CARD (Detailed meaning/rules) */
                        <div className="absolute inset-0 flex flex-col justify-between p-6">
                          <div className="space-y-4">
                            <div className="flex justify-between items-center w-full border-b border-white/5 pb-2.5">
                              <div className="space-y-0.5">
                                <span className="text-[8.5px] font-mono text-gray-400 uppercase tracking-tight block">TÍTULO DA PLACA</span>
                                <h4 className="text-white font-extrabold text-[13.5px] uppercase tracking-tight">{currentSign.title}</h4>
                              </div>
                              <span className={`text-[9px] font-mono px-2 py-0.5 rounded uppercase font-black shrink-0 ${
                                currentSign.type === 'Regulamentação' 
                                  ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                  : currentSign.type === 'Perigo'
                                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                    : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                              }`}>
                                {currentSign.type}
                              </span>
                            </div>

                            <div className="space-y-2">
                              <div>
                                <span className="text-[8.5px] font-mono text-gray-400 uppercase block tracking-wider">Descrição Regulamentar:</span>
                                <p className="text-[11px] leading-relaxed text-gray-200 bg-black/30 p-3 rounded-xl border border-white/5 italic">
                                  "{currentSign.description}"
                                </p>
                              </div>

                              {currentSign.exampleScenario && (
                                <div>
                                  <span className="text-[8.5px] font-mono text-[#00D4B2] uppercase block tracking-wider">Contexto Prático Moçambique:</span>
                                  <div className="text-[10px] text-gray-300 font-sans flex items-center space-x-1 mt-0.5">
                                    <span>📍</span>
                                    <span>{currentSign.exampleScenario}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="border-t border-white/5 pt-3 flex items-center justify-between">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                speakSign(currentSign.title, currentSign.description);
                              }}
                              className="text-[9.5px] bg-white/5 hover:bg-white/10 border border-white/5 text-gray-200 py-1.5 px-3.5 rounded-xl font-bold uppercase flex items-center space-x-2 transition-all cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-[#00D4B2]" />
                              <span>Ouvir Regra</span>
                            </button>

                            <div className="text-right">
                              <span className="text-[8px] font-mono text-gray-500 block">AUTO DE APRENDIZAGEM</span>
                              <span className="text-[#00D4B2] font-mono text-[9px] font-black uppercase">SINALIZAÇÃO REGULAMENTADA</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>

                    {/* Step Controls underneath */}
                    <div className="flex items-center justify-between mt-4 gap-2">
                      <button
                        onClick={() => {
                          setFlashcardIndex((prev) => (prev > 0 ? prev - 1 : currentFilteredSinais.length - 1));
                        }}
                        className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/5 font-bold text-xs uppercase flex items-center space-x-2 transition-all"
                      >
                        <span>◀</span>
                        <span>Anterior</span>
                      </button>

                      <button
                        onClick={() => toggleSinalKnown(currentSign.id)}
                        className={`py-2.5 px-4 rounded-xl font-black text-xs uppercase flex items-center space-x-2 transition-all ${
                          knownFlashcards[currentSign.id]
                            ? 'bg-emerald-500 text-slate-950 shadow-lg'
                            : 'bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 text-gray-300 hover:text-emerald-400'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>{knownFlashcards[currentSign.id] ? 'Memorizado' : 'Memorizar'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setFlashcardIndex((prev) => (prev < currentFilteredSinais.length - 1 ? prev + 1 : 0));
                        }}
                        className="py-2.5 px-4 rounded-xl bg-[#00D4B2] hover:bg-[#00D4B2]/90 text-slate-950 font-black text-xs uppercase flex items-center space-x-2 transition-all"
                      >
                        <span>Próximo</span>
                        <span>▶</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* CHALLENGE QUIZ ACTIVE RECALL MODE */
                  <div className="bg-[#0B132B]/50 border border-white/5 rounded-3xl p-6 min-h-[380px] flex flex-col justify-between">
                    <div>
                      {/* Quiz info bar */}
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <div className="flex items-center space-x-2">
                          <Trophy className="w-4 h-4 text-amber-500 fill-amber-500/20 animate-pulse" />
                          <span className="text-[10.5px] font-mono text-gray-300">
                            Sequência Activa: <strong className="text-amber-400">{quizStreak} acertos</strong>
                          </span>
                        </div>
                        <span className="text-[9.5px] font-mono bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/20 px-2 py-0.5 rounded uppercase font-black block">
                          DESAFIO DE ASSOCIAÇÃO
                        </span>
                      </div>

                      {/* Question Core: Visual vector layout */}
                      <div className="flex flex-col items-center justify-center py-4 bg-black/40 rounded-2xl border border-white/5 mb-4">
                        <div className="w-28 h-28 bg-slate-900 border border-white/5 p-3 rounded-2xl flex items-center justify-center shadow-inner">
                          {currentSign && (
                            <svg 
                              viewBox="0 0 100 100" 
                              className="w-22 h-22" 
                              dangerouslySetInnerHTML={{ __html: currentSign.customSvg }} 
                            />
                          )}
                        </div>
                        <span className="text-[10.5px] text-gray-400 font-mono uppercase tracking-widest mt-2 block font-bold">
                          Qual é a designação deste sinal?
                        </span>
                      </div>

                      {/* Multiple choice options */}
                      <div className="grid grid-cols-1 gap-2.5">
                        {quizOptions.map((opt) => {
                          const isSelected = quizSelectedId === opt.id;
                          const isCorrect = opt.id === currentSign?.id;
                          
                          let btnStyle = "bg-[#1C2541]/30 hover:bg-[#1C2541]/60 border-white/5 text-gray-200 hover:text-white";
                          if (quizAnswered) {
                            if (isCorrect) {
                              btnStyle = "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 font-extrabold shadow-lg";
                            } else if (isSelected) {
                              btnStyle = "bg-red-500/25 border-red-500/40 text-red-400 font-bold";
                            } else {
                              btnStyle = "bg-[#1C2541]/10 border-white/5 text-gray-500 opacity-60";
                            }
                          }

                          return (
                            <button
                              key={opt.id}
                              disabled={quizAnswered}
                              onClick={() => {
                                setQuizSelectedId(opt.id);
                                setQuizAnswered(true);
                                if (opt.id === currentSign.id) {
                                  setQuizStreak((prev) => prev + 1);
                                  speakSign(opt.title, "Correcto!");
                                } else {
                                  setQuizStreak(0);
                                  speakSign(currentSign.title, "Incorrecto. A resposta certa era " + currentSign.title);
                                }
                              }}
                              className={`w-full py-2.5 px-4 rounded-xl text-left text-xs font-semibold uppercase tracking-tight border transition-all flex justify-between items-center cursor-pointer ${btnStyle}`}
                            >
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-[9px] text-[#00D4B2] font-black shrink-0">[{opt.id}]</span>
                                <span className="truncate">{opt.title}</span>
                              </div>
                              {quizAnswered && isCorrect && <span className="text-emerald-400 font-bold text-xs shrink-0">✓</span>}
                              {quizAnswered && isSelected && !isCorrect && <span className="text-red-400 font-bold text-xs shrink-0">✗</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quiz actions bottom bar */}
                    {quizAnswered && (
                      <div className="mt-4 pt-3.5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="text-left w-full sm:w-auto">
                          <span className="text-[10px] text-gray-400 uppercase font-mono block">Feedback Técnico:</span>
                          <span className={`text-[11px] font-bold ${quizSelectedId === currentSign.id ? 'text-emerald-400' : 'text-red-400'}`}>
                            {quizSelectedId === currentSign.id 
                              ? '✓ Excelente acerto! Mantenha o ritmo.' 
                              : `✗ Incorreto. Recomenda-se estudar: ${currentSign.title}.`
                            }
                          </span>
                        </div>

                        <button
                          onClick={() => {
                            const nextIndex = Math.floor(Math.random() * currentFilteredSinais.length);
                            setFlashcardIndex(nextIndex);
                          }}
                          className="w-full sm:w-auto py-2 px-5 rounded-xl bg-[#00D4B2] hover:bg-[#00D4B2]/90 text-slate-950 font-black text-xs uppercase flex items-center justify-center space-x-1 cursor-pointer transition-transform"
                        >
                          <span>Próximo Sinal</span>
                          <span>➔</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* LADO DIREITO: STUDY STACK / QUICK SUMMARY PROGRESSION (5 cols) */}
              <div className="md:col-span-5 flex flex-col space-y-4">
                
                {/* Stats Widget */}
                <div className="bg-[#0B132B]/50 border border-white/5 rounded-3xl p-5 space-y-4">
                  <h4 className="text-white text-xs font-black uppercase tracking-wider flex items-center space-x-1.5">
                    <Award className="w-4 h-4 text-[#00D4B2]" />
                    <span>Progresso dos Sinais</span>
                  </h4>

                  <ul className="space-y-3 text-[11px] font-mono text-gray-300">
                    <li className="flex justify-between items-center border-b border-dashed border-white/5 pb-2">
                      <span className="flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-400" />
                        <span>Regulamentação:</span>
                      </span>
                      <strong>
                        {trafficSigns.filter(s => s.type === 'Regulamentação' && knownFlashcards[s.id]).length} / {trafficSigns.filter(s => s.type === 'Regulamentação').length}
                      </strong>
                    </li>

                    <li className="flex justify-between items-center border-b border-dashed border-white/5 pb-2">
                      <span className="flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        <span>Perigo:</span>
                      </span>
                      <strong>
                        {trafficSigns.filter(s => s.type === 'Perigo' && knownFlashcards[s.id]).length} / {trafficSigns.filter(s => s.type === 'Perigo').length}
                      </strong>
                    </li>

                    <li className="flex justify-between items-center border-b border-dashed border-white/5 pb-2">
                      <span className="flex items-center space-x-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-400" />
                        <span>Indicação:</span>
                      </span>
                      <strong>
                        {trafficSigns.filter(s => s.type === 'Indicação' && knownFlashcards[s.id]).length} / {trafficSigns.filter(s => s.type === 'Indicação').length}
                      </strong>
                    </li>
                  </ul>

                  <p className="text-[10px] text-gray-400 leading-relaxed italic border-t border-white/5 pt-2 font-sans">
                    💡 <strong>Dica de Estrada:</strong> Os sinais de Regulamentação obrigam a condutas específicas e a sua infração constitui quebra direta das leis do Código da Estrada de Moçambique!
                  </p>
                </div>

                {/* Signals Mini-Carousel List for Quick Pick */}
                <div className="bg-[#0B132B]/50 border border-white/5 rounded-3xl p-5 flex flex-col grow">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
                      Lista Rápida da Coleção
                    </span>
                    <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded text-[#00D4B2] font-mono font-bold">
                      {flashcardIndex + 1} de {currentFilteredSinais.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[160px] md:max-h-[220px] overflow-y-auto pr-1">
                    {currentFilteredSinais.map((sign, idx) => {
                      const isActive = idx === flashcardIndex;
                      const isKnown = knownFlashcards[sign.id];

                      return (
                        <button
                          key={sign.id}
                          onClick={() => setFlashcardIndex(idx)}
                          className={`aspect-square rounded-xl p-1.5 border flex flex-col items-center justify-center transition-all relative cursor-pointer ${
                            isActive 
                              ? 'bg-[#00D4B2]/10 border-[#00D4B2] scale-102 font-black text-white' 
                              : 'bg-[#1C2541]/10 border-white/5 text-gray-400 hover:border-white/10 hover:bg-slate-800'
                          }`}
                        >
                          <svg 
                            viewBox="0 0 100 100" 
                            className="w-7 h-7" 
                            dangerouslySetInnerHTML={{ __html: sign.customSvg }} 
                          />
                          
                          <span className="text-[8px] font-mono tracking-tight text-center truncate block w-full mt-1">
                            {sign.id}
                          </span>

                          {isKnown && (
                            <span className="absolute top-0.5 right-0.5 text-emerald-400 font-extrabold text-[8px] tracking-tight leading-none">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>
      )}

      {/* SECTION D: PRE-DRIVING CHECKLIST (CHECKLIST DE PRÉ-CONDUÇÃO) */}
      {activeSubTab === 'checklist' && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="space-y-6 text-left"
        >
          {/* Header Card */}
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#00D4B2]/5 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-[#00D4B2] uppercase tracking-widest flex items-center space-x-1.5">
                <ShieldCheck className="w-5 h-5 text-[#00D4B2] animate-pulse" />
                <span>Segurança Preventiva MZ</span>
              </span>
              <h3 className="text-white font-extrabold text-lg uppercase tracking-tight">
                Checklist de Pré-Condução
              </h3>
              <p className="text-gray-300 text-xs leading-relaxed max-w-3xl">
                Realize um exame rápido na viatura antes de arrancar. Marcar todos os itens estimula comportamentos seguros na estrada e reduz em até 80% o risco de falhas mecânicas severas.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* LEFT COLUMN: CHECKLIST ITEMS (7 COLS) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex justify-between items-center bg-[#0B132B]/50 p-4 rounded-2xl border border-white/5">
                <div>
                  <span className="text-[10.5px] font-mono font-bold text-gray-500 uppercase block">ITENS DE INSPEÇÃO</span>
                  <span className="text-xs text-[#00D4B2] font-semibold uppercase">
                    Conclua {Object.values(checklist).filter(Boolean).length} de 8 verificações
                  </span>
                </div>
                <button
                  onClick={resetChecklist}
                  className="text-[10px] bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white px-3 py-1.5 rounded-xl border border-white/10 transition-all font-bold uppercase cursor-pointer"
                >
                  Resetar Lista
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'pneus', name: 'Estado dos Pneus', desc: 'Verifique se não há furos e se a calibragem de pressão está adequada.', icon: '⭕' },
                  { id: 'luzes', name: 'Faróis e Sinalização', desc: 'Acenda faróis, piscas (médios/máximos) e luz de travão.', icon: '💡' },
                  { id: 'travoes', name: 'Testagem dos Travões', desc: 'Verifique se o pedal de travão rígido e o travão de mão respondem.', icon: '🛑' },
                  { id: 'retrovisores', name: 'Retrovisores e Visão', desc: 'Regule espelhos direito, esquerdo e interior contra pontos cegos.', icon: '🔎' },
                  { id: 'oleo', name: 'Níveis & Óleo', desc: 'Controle o líquido lubrificante do cárter e refrigerante do radiador.', icon: '🛢️' },
                  { id: 'combustivel', name: 'Combustível / Carga', desc: 'Garanta reserva suficiente para a sua rota na estrada nacional.', icon: '⛽' },
                  { id: 'cinto', name: 'Cintos de Segurança', desc: 'Instale o cinto com encaixe seguro em todos os ocupantes.', icon: '🦺' },
                  { id: 'documentaria', name: 'Kit Regulamentar', desc: 'Assegure colete reflector, triângulo e documentação regulamentar.', icon: '📄' }
                ].map((item) => {
                  const isChecked = checklist[item.id] === true;
                  return (
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      key={item.id}
                      onClick={() => toggleChecklistItem(item.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer text-left flex items-start space-x-3.5 select-none relative overflow-hidden ${
                        isChecked
                          ? 'bg-emerald-500/5 border-emerald-500/25 shadow-[0_4px_15px_rgba(16,185,129,0.05)]'
                          : 'bg-[#0B132B]/50 border-white/5 hover:border-white/12 hover:bg-white/5'
                      }`}
                    >
                      {/* Left icon wrapper */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        isChecked ? 'bg-emerald-500/10' : 'bg-white/5'
                      }`}>
                        <span>{item.icon}</span>
                      </div>

                      {/* Item context details */}
                      <div className="flex-1 space-y-1 pr-4 min-w-0">
                        <span className={`text-xs uppercase font-black block tracking-tight ${
                          isChecked ? 'text-emerald-400 font-extrabold' : 'text-gray-200'
                        }`}>
                          {item.id === 'pneus' || item.id === 'luzes' || item.id === 'travoes' ? (
                            <span className="flex items-center space-x-1.5">
                              <span>{item.name}</span>
                              <span className="text-[8px] bg-[#00D4B2]/10 text-[#00D4B2] font-mono tracking-widest uppercase py-0.5 px-1 rounded border border-[#00D4B2]/20">Crítico</span>
                            </span>
                          ) : (
                            <span>{item.name}</span>
                          )}
                        </span>
                        <p className="text-[10px] text-gray-400 leading-normal line-clamp-2">
                          {item.desc}
                        </p>
                      </div>

                      {/* Right Checkbox indicator */}
                      <div className={`absolute top-4 right-4 h-4.5 w-4.5 rounded border flex items-center justify-center shrink-0 transition-all ${
                        isChecked ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-[#050B1A]/40'
                      }`}>
                        <div className={`h-2.5 w-2.5 rounded-sm transition-all ${
                          isChecked ? 'bg-emerald-400 scale-100' : 'bg-transparent scale-0'
                        }`} />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT COLUMN: SIMULATION COCKPIT MODULE (5 COLS) */}
            <div className="lg:col-span-5 flex flex-col space-y-6">
              
              <div className="frosted-glass rounded-3xl p-6 border border-white/5 flex flex-col justify-between h-full space-y-6">
                <div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-3.5 mb-4">
                    <span className="text-[10.5px] font-mono text-gray-500 uppercase font-black">Estado de Prontidão</span>
                    <span className={`text-[10.5px] font-mono tracking-wider font-extrabold uppercase px-2 py-0.5 rounded ${
                      isChecklistComplete ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-500'
                    }`}>
                      {isChecklistComplete ? 'VIATURA APTA ✓' : 'INSPEÇÃO PENDENTE ⚠️'}
                    </span>
                  </div>

                  {/* Circle Completion Chart */}
                  <div className="py-6 flex flex-col items-center justify-center space-y-4">
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          className="stroke-white/5 fill-none"
                          strokeWidth="8"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          className="stroke-[#00D4B2] fill-none transition-all duration-500"
                          strokeWidth="8"
                          strokeDasharray={301.6}
                          strokeDashoffset={301.6 - (301.6 * Object.values(checklist).filter(Boolean).length) / 8}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-mono font-black text-white">
                          {Math.round((Object.values(checklist).filter(Boolean).length / 8) * 100)}%
                        </span>
                        <span className="text-[8px] text-gray-400 uppercase font-bold tracking-tight">Inspeccionado</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-gray-300 text-center max-w-xs leading-relaxed font-sans">
                      {isChecklistComplete 
                        ? 'Excelente! Todos os controlos de segurança passivos foram executados. Pressione o botão para arrancar.'
                        : 'Certifique-se de fiscalizar e assinalar todas as 8 componentes preventivas (incluindo pneus, luzes e travões) para obter o selo de viatura apta.'
                      }
                    </p>
                  </div>
                </div>

                {/* TRIP SIMULATION DASHBOARD */}
                {!tripStarted ? (
                  <div className="space-y-3 pt-4 border-t border-white/5 text-center">
                    <button
                      disabled={!isChecklistComplete}
                      onClick={startTrip}
                      className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                        isChecklistComplete
                          ? 'bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] hover:scale-[1.01] active:scale-99'
                          : 'bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <span>INICIAR TRAJETO SEGURO 🚗</span>
                    </button>
                    <span className="block text-center text-[9px] text-gray-500 uppercase tracking-widest font-mono select-none">
                      Segurança Rodoviária Coletiva em Primeiro Lugar
                    </span>
                  </div>
                ) : (
                  <div className="space-y-4 pt-4 border-t border-white/5 text-center">
                    {/* Simulated HUD active travel */}
                    <div className="bg-[#050B1A]/80 border border-[#00D4B2]/30 rounded-2xl p-4.5 space-y-4.5 relative overflow-hidden text-left">
                      <div className="absolute top-2.5 right-2.5 flex items-center space-x-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[8px] font-mono text-emerald-400 font-extrabold uppercase">EM MARCHA ✔️</span>
                      </div>

                      {/* Visual Dashboard Instruments */}
                      <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <span className="text-[8.5px] text-gray-400 uppercase font-mono block">Velocidade Corrente</span>
                          <span className="text-xl sm:text-2xl font-mono font-black text-white">{tripSpeed} <span className="text-xs">km/h</span></span>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <span className="text-[8.5px] text-gray-400 uppercase font-mono block">Tempo em Marcha</span>
                          <span className="text-xl sm:text-2xl font-mono font-black text-white">
                            {Math.floor(tripDuration / 60).toString().padStart(2, '0')}:{(tripDuration % 60).toString().padStart(2, '0')}
                          </span>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5 col-span-2 flex justify-between items-center">
                          <div>
                            <span className="text-[8.5px] text-gray-400 uppercase font-mono block">Distância Estimada</span>
                            <span className="text-lg sm:text-xl font-mono font-black text-[#00D4B2]">
                              {((tripDuration * tripSpeed) / 3600).toFixed(2)} <span className="text-xs">km</span>
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-[8.5px] text-gray-400 uppercase font-mono block">Eficiência de Percurso</span>
                            <span className="text-xs font-mono font-black text-emerald-400 uppercase block tracking-wider">★★★★★ ECO</span>
                          </div>
                        </div>
                      </div>

                      {/* Safety advice advice banner */}
                      <div className="text-[10px] text-emerald-300 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20 text-center font-semibold font-sans">
                        🔒 Condutor Activo e Protegido. O checklist preventivo (com pneus, luzes e travões verificados) blindou o arranque deste trajeto!
                      </div>
                    </div>

                    <button
                      onClick={endTrip}
                      className="w-full py-3 bg-red-650 hover:bg-red-700 text-white rounded-xl font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center space-x-1.5"
                    >
                      <span>CONCLUIR TRAJETO</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          </div>
        </motion.div>
      )}

    </div>
  );
}
