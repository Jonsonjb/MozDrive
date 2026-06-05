import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass, ShieldAlert, BookOpen, Radio, CreditCard, Heart, 
  Settings, Award, Sparkles, LogOut, ChevronRight, Play, Lock, 
  CheckCircle, ArrowRight, UserCheck, HelpCircle, GraduationCap,
  Calendar, Menu, X, Landmark, FileText, MessageSquare, Bot, AlertCircle,
  User as UserIcon, Megaphone, Sun, Gauge, Scale, Smartphone, Check, Printer, Receipt,
  Wifi, WifiOff, Lightbulb, Flame, History, TrendingUp
} from 'lucide-react';

import { User, Lesson, ExamSimulator, QuizQuestion, ExamHistoryEntry } from './types';
import { SplashCockpit } from './components/SplashCockpit';
import { ConversionModal } from './components/ConversionModal';
import { LegislativeModule } from './components/LegislativeModule';
import { RadarDigital } from './components/RadarDigital';
import { CarteiraDigital } from './components/CarteiraDigital';
import { CalculadoraSobriedade } from './components/CalculadoraSobriedade';
import { LimitadorVelocidade } from './components/LimitadorVelocidade';
import { AdminPanel } from './components/AdminPanel';
import { MozDriveTransit } from './components/MozDriveTransit';
import { NetekIA } from './components/NetekIA';
import { NetekMediaDisplay } from './components/NetekMediaDisplay';
import { UserProfile } from './components/UserProfile';
import { RoleDashboards } from './components/RoleDashboards';
import { VoiceGuidancePlayer } from './components/VoiceGuidancePlayer';
import { MozDriveLogo } from './components/MozDriveLogo';

import { mockLessons } from './data/lessons';
import { mockExams } from './data/exams';
import { LimiterService } from './services/limiter';

import { auth, db, handleFirestoreError, OperationType } from './firebase-init';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc, setDoc } from 'firebase/firestore';

const translations = {
  pt: {
    role_dashboard: "Painel Profissional",
    lessons: "Aulas Teóricas",
    exams: "Simulador de Exames",
    legislation: "Código da Estrada",
    radar: "Radar Cívico",
    wallet: "Minha Carteira",
    sobriety: "Prev. Álcool",
    speed: "Limitador de Vel.",
    admin: "Admin Secreto",
    transit: "Multas & Scanner",
    netek_ai: "Assistente IA",
    profile: "Meu Perfil",
    welcome: "Bem-vindo,",
    statusGuest: "Modo Visitante",
    remaining: "restantes",
    pwaTitle: "MOZDRIVE COCKPIT",
  },
  vm: {
    role_dashboard: "Mukhitho Aka",
    lessons: "Ikhula Saasí",
    exams: "Exame Thikitá",
    legislation: "Malamulo Oona",
    radar: "Mapas a Mwalo",
    wallet: "Ipasta Aka",
    sobriety: "Woorari Álco",
    speed: "Sina ya Velosi",
    admin: "Sikirito Admin",
    transit: "MozDrive",
    netek_ai: "Oona Assistente",
    profile: "Ipasta Perfil",
    welcome: "Muryani Oona,",
    statusGuest: "Namukonho Ooyira",
    remaining: "oolihalaka",
    pwaTitle: "MOZDRIVE COCKPIT",
  },
  ch: {
    role_dashboard: "Gabinete ya N’weti",
    lessons: "Tondzo ta Movha",
    exams: "Simuladhori na Prova",
    legislation: "Milawu ya Mapatu",
    radar: "Radar ya Mpfula",
    wallet: "N’weti ya Minjhaka",
    sobriety: "Pimela mabyalwa",
    speed: "Limitador de Vel.",
    admin: "Xihundla xa Admin",
    transit: "MozDrive",
    netek_ai: "Assistente IA",
    profile: "N’weti Perfil",
    welcome: "Amukela Conduto,",
    statusGuest: "Xiyimo xa Muendzi",
    remaining: "lesvigahelaka",
    pwaTitle: "MOZDRIVE COCKPIT",
  },
};

const getLessonQuiz = (lessonId: number) => {
  if (lessonId === 1) {
    return {
      question: "Os animais de tracção sob direcção de um guia na via pública moçambicana são classificados como:",
      options: [
        "Equiparados a peões, sem obrigação de seguir sinais.",
        "Equiparados a condutores para efeitos de trânsito rodoviário.",
        "Veículos agrícolas secundários sem prioridade."
      ],
      correct: 1,
      tip: "De acordo com o Artigo 1, quem guia animais é considerado condutor e deve seguir todas as regras!"
    };
  }
  if (lessonId === 2) {
    return {
      question: "No trânsito de Moçambique, qual é a ordem suprema de prevalência das ordens sobre as vias?",
      options: [
        "As ordens dos Agentes reguladores de trânsito prevalecem sobre toda a sinalização luminosa e gráfica.",
        "Os sinais luminosos têm prioridade absoluta sobre qualquer agente humano.",
        "As marcas rodoviárias pintadas no chão prevalecem sobre os agentes."
      ],
      correct: 0,
      tip: "As ordens dos agentes de trânsito estão no topo da pirâmide hierárquica. Se mandar avançar, avance!"
    };
  }
  if (lessonId === 3) {
    return {
      question: "Ao entrar em uma rotunda não sinalizada, quem goza do direito de prioridade de passagem?",
      options: [
        "O condutor que pretende entrar na rotunda pela via de maior movimento.",
        "Os veículos que já estejam a circular dentro da rotunda.",
        "O veículo de maior cilindrada ou transporte público."
      ],
      correct: 1,
      tip: "Os que circulam por dentro da rotunda têm prioridade. Ceda a prioridade antes de aceder."
    };
  }
  if (lessonId === 4) {
    return {
      question: "Qual o limite máximo geral de velocidade estabelecido para automóveis ligeiros dentro das localidades?",
      options: [
        "50 km/h",
        "40 km/h",
        "60 km/h"
      ],
      correct: 2,
      tip: "O limite padrão dentro de localidades é de 60 km/h para ligeiros, a menos que sinal de menor valor indique."
    };
  }
  
  const optionsList = [
    [
      "Deve abrandar e parar se necessário para dar prioridade.",
      "Deve acelerar para cruzar antes do outro veículo.",
      "Deve apenas buzinar e avançar com cuidado."
    ],
    [
      "Indica proibição absoluta de circular na via.",
      "Indica mera recomendação sem efeitos de contra-ordenação.",
      "Gera paragem obrigatória e cassação imediata se ignorado."
    ]
  ];
  const questionsList = [
    "Perante um sinal de 'Cedência de Passagem', qual deve ser a atitude correcta do condutor?",
    "A sinalização vertical de prescrição em Moçambique tem que efeito prático?"
  ];
  const index = lessonId % 2;
  return {
    question: questionsList[index],
    options: optionsList[index],
    correct: 0,
    tip: "Fique atento ao Código de Estrada de Moçambique! A prudência física poupa multas e vidas."
  };
};

export const MOZ_HIGHWAY_CODE_TIPS = [
  {
    id: 1,
    title: "Regra Geral de Prioridade (Artigo 30º)",
    description: "Nos cruzamentos e entroncamentos de vias públicas de igual categoria, o condutor deve ceder a passagem ao veículo que se apresente pela sua direita.",
    category: "Prioridades",
    article: "Art. 30º"
  },
  {
    id: 2,
    title: "Utilização do Telemóvel (Artigo 84º)",
    description: "É expressamente proibido falar ao telemóvel durante a condução. Só é permitido o uso de auriculares de ouvido único ou sistemas alta-voz integrados no painel.",
    category: "Segurança",
    article: "Art. 84º"
  },
  {
    id: 3,
    title: "Sentido de Trânsito em Moçambique (Artigo 13º)",
    description: "Em Moçambique, a marcha efectua-se pelo lado esquerdo da faixa de rodagem, aproximando-se o mais possível das bermas ou passeios.",
    category: "Circulação",
    article: "Art. 13º"
  },
  {
    id: 4,
    title: "Sinalização de STOP e Paragem Básica",
    description: "O sinal de paragem obrigatória no cruzamento ('STOP') obriga o condutor a imobilizar as rodas do veículo por completo antes de avançar, avaliando cuidadosamente a via.",
    category: "Sinalização",
    article: "Sinal B2"
  },
  {
    id: 5,
    title: "Uso Obrigatório de Cinto de Segurança",
    description: "O condutor e passageiros (bancos dianteiros e traseiros) são obrigados a usar cinto de segurança. A não utilização atrai coimas regulamentadas pelo Codigo de Estrada de Moçambique.",
    category: "Segurança",
    article: "Art. 82º"
  },
  {
    id: 6,
    title: "Condução Sob Efeito de Álcool (Artigo 81º)",
    description: "Conduzir com taxa de álcool no sangue superior a 0,3 g/l (ou 0,0 g/l para condutores de transporte público e pesados) constitui infracção grave sujeita a detenção e apreensão de carta.",
    category: "Infracções",
    article: "Art. 81º"
  },
  {
    id: 7,
    title: "Ultrapassagens Permitidas (Artigo 36º)",
    description: "A ultrapassagem deve ser efectuada sempre pelo lado direito. É estritamente proibida a ultrapassagem em curvas de visibilidade reduzida ou lombas.",
    category: "Ultrapassagens",
    article: "Art. 36º"
  },
  {
    id: 8,
    title: "Limites de Velocidade Gerais (Artigo 27º)",
    description: "Para automóveis ligeiros, os limites regulamentares gerais são 60 km/h dentro das localidades (cidades) e 120 km/h fora das localidades, salvo sinalização regional contrária.",
    category: "Velocidades",
    article: "Art. 27º"
  },
  {
    id: 9,
    title: "Triângulo de Pré-Sinalização",
    description: "Em caso de imobilização forçada por avaria ou acidente, é obrigatório colocar o triângulo vermelho a uma distância mínima de 30 metros da retaguarda do veículo.",
    category: "Emergência",
    article: "Art. 88º"
  },
  {
    id: 10,
    title: "Sinalização de Mudança de Direção (Piscas)",
    description: "A intenção de mudar de direcção ou de faixa de rodagem deve ser assinalada com antecedência mínima através dos indicadores luminosos de direcção do veículo.",
    category: "Comunicação",
    article: "Art. 21º"
  },
  {
    id: 11,
    title: "Cedência de Passagem a Peões (Passadeira)",
    description: "Ao aproximar-se de uma passadeira devidamente assinalada ('zebra'), o condutor é obrigado a reduzir velocidade e parar para ceder passagem aos peões que nela se encontrem.",
    category: "Vulneráveis",
    article: "Art. 103º"
  },
  {
    id: 12,
    title: "Transporte de Crianças de Baixa Idade",
    description: "Crianças com idade inferior a 12 anos devem ser transportadas no banco traseiro utilizando sistemas de retenção (cadeirinhas) adequados à sua altura e peso corporal.",
    category: "Segurança",
    article: "Art. 55º"
  }
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Limiter counts
  const [remainingLessons, setRemainingLessons] = useState(3);
  const [remainingExams, setRemainingExams] = useState(3);
  const [conversionTrigger, setConversionTrigger] = useState<'lesson' | 'exam' | 'manual' | null>(null);

  // Layout tabs
  const [activeTab, setActiveTab] = useState<'lessons' | 'exams' | 'legislation' | 'radar' | 'wallet' | 'sobriety' | 'speed' | 'admin' | 'transit' | 'netek_ai' | 'profile'>('transit');
  const [selectedLanguage, setSelectedLanguage] = useState<'pt' | 'vm' | 'ch'>('pt');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Announcement and Exam Overrides logic
  const [broadcastMessage, setBroadcastMessage] = useState<{ text: string; type: 'info' | 'warn' | 'success' | 'danger'; active: boolean } | null>(null);
  const [customQuestions, setCustomQuestions] = useState<{ [examId: number]: QuizQuestion[] }>({});

  // Dynamic state list (to let the Admin Panel update lessons url on-the-fly)
  const [lessonsList, setLessonsList] = useState<Lesson[]>(mockLessons);

  // Viewed lesson view details
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(mockLessons[0]);

  // Lesson popup study modal details
  const [studyLesson, setStudyLesson] = useState<Lesson | null>(null);
  const [lessonQuizOption, setLessonQuizOption] = useState<number | null>(null);
  const [lessonQuizChecked, setLessonQuizChecked] = useState<boolean>(false);
  const [lessonQuizCorrect, setLessonQuizCorrect] = useState<boolean | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  // Active exam conductor simulator logic
  const [activeExam, setActiveExam] = useState<ExamSimulator | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qIndex: number]: number }>({});
  const [examFinished, setExamFinished] = useState(false);
  const [examScore, setExamScore] = useState(0);

  // Stat parameters
  const [lessonsCompleted, setLessonsCompleted] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem('mozdrive_lessons_completed');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [examsPassed, setExamsPassed] = useState<number[]>([]);
  const [examsHistory, setExamsHistory] = useState<ExamHistoryEntry[]>(() => {
    try {
      const stored = localStorage.getItem('mozdrive_exams_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Daily Study Streak variables
  const [studyStreak, setStudyStreak] = useState<number>(() => {
    const count = Number(localStorage.getItem('mozdrive_streak_count') || '0');
    const date = localStorage.getItem('mozdrive_streak_date') || '';
    if (date) {
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      if (date !== todayStr && date !== yesterdayStr) {
        return 0; // broken streak
      }
    }
    return count;
  });

  // Daily Study Streak variables / Optional Push notifications
  const [isPushEnabled, setIsPushEnabled] = useState<boolean>(() => {
    return localStorage.getItem('mozdrive_push_enabled') === 'true';
  });
  
  const [pushToast, setPushToast] = useState<{ message: string; title: string; type: 'success' | 'info' | 'error' | 'warning' } | null>(null);

  const showPushToast = (message: string, title = "Lembrete MozDrive", type: 'success' | 'info' | 'error' | 'warning' = 'info') => {
    setPushToast({ message, title, type });
  };

  const toggleDailyNotifications = async () => {
    if (isPushEnabled) {
      setIsPushEnabled(false);
      localStorage.setItem('mozdrive_push_enabled', 'false');
      showPushToast("Você desativou os lembretes diários. Lembre-se de manter a sua sequência!", "Lembretes Desativados", "warning");
      triggerHaptic('tap');
      return;
    }

    triggerHaptic('tap');
    
    if (!('Notification' in window)) {
      setIsPushEnabled(true);
      localStorage.setItem('mozdrive_push_enabled', 'true');
      showPushToast("Lembretes diários ativados no aplicativo! Notificações de sistema não são suportadas neste navegador.", "Lembretes Ativados", "info");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setIsPushEnabled(true);
        localStorage.setItem('mozdrive_push_enabled', 'true');
        
        try {
          new Notification("MozDrive - Lembrete de Estudos 🚗", {
            body: "Matenha a sua sequência de estudos de código ativa sempre!",
            icon: "/favicon.ico"
          });
        } catch (err) {
          console.warn("Native Notification blocked:", err);
        }
        
        showPushToast("Notificações diárias ativas! Vamos lembrar você de revisar o código diariamente.", "Notificações Ativas", "success");
      } else {
        setIsPushEnabled(true);
        localStorage.setItem('mozdrive_push_enabled', 'true');
        showPushToast("Lembrete diário ativo no aplicativo! (Notificações do navegador bloqueadas pela sandbox).", "Lembretes Ativados", "info");
      }
    } catch (err) {
      console.warn("Could not setup Notification permission:", err);
      setIsPushEnabled(true);
      localStorage.setItem('mozdrive_push_enabled', 'true');
      showPushToast("Lembretes de estudo ativados em modo de visualização!", "Lembretes Ativados", "info");
    }
  };

  // Automated study reminder simulated triggering
  useEffect(() => {
    if (!isPushEnabled) return;
    
    const date = localStorage.getItem('mozdrive_streak_date') || '';
    const todayStr = new Date().toISOString().split('T')[0];
    if (date === todayStr) return; // already studied today, no prompt needed

    const timer = setTimeout(() => {
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification("🚨 Alerta de Sequência MozDrive", {
            body: "Atenção! Pratique um simulado ou assista a uma lição hoje para não perder sua sequência diária de estudos.",
            icon: "/favicon.ico",
            tag: "mozdrive-streak-reminder-auto"
          });
        } catch (e) {}
      }
      
      showPushToast(
        "Atenção candidato! Conclua pelo menos uma aula ou simulação hoje para manter ativa a sua sequência de estudos.",
        "🔥 Salve sua Sequência!",
        "warning"
      );
      triggerHaptic('speedAlert');
    }, 15000);

    return () => clearTimeout(timer);
  }, [isPushEnabled]);

  // Auto-dismiss push notifications toasts
  useEffect(() => {
    if (!pushToast) return;
    const timer = setTimeout(() => {
      setPushToast(null);
    }, 7500);
    return () => clearTimeout(timer);
  }, [pushToast]);

  // --- MOZDRIVE NEW ROBUST FEATURES: SPEEED ALERT, DONATION, & DIURNAL/STREET MAP THEMES ---
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('mozdrive_theme') as 'dark' | 'light') || 'dark';
  });

  const [learnerProfileClass, setLearnerProfileClass] = useState<'B' | 'C' | 'D'>(() => {
    return (localStorage.getItem('mozdrive_learner_profile') as 'B' | 'C' | 'D') || 'B';
  });

  const [workspaceMode, setWorkspaceMode] = useState<'student' | 'instructor'>('student');
  
  const [currentSpeed, setCurrentSpeed] = useState<number>(0);
  const [speedLimit, setSpeedLimit] = useState<number>(60);
  const [gpsActive, setGpsActive] = useState<boolean>(false);

  const [showDonatePopup, setShowDonatePopup] = useState<boolean>(false);
  const [showDonateModal, setShowDonateModal] = useState<boolean>(false);
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState<boolean>(false);
  const [infoModalTab, setInfoModalTab] = useState<'sobre' | 'termos' | 'privacidade' | null>(null);
  const [sequentialLockError, setSequentialLockError] = useState<string | null>(null);
  const [premiumModalCode, setPremiumModalCode] = useState<string>('');
  const [premiumModalError, setPremiumModalError] = useState<string>('');
  const [donationAmount, setDonationAmount] = useState<number>(100);
  const [donationPhone, setDonationPhone] = useState<string>('');
  const [isProcessingDonation, setIsProcessingDonation] = useState<boolean>(false);
  const [isDonationDone, setIsDonationDone] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'emola' | 'mkesh'>('mpesa');
  const [paymentPin, setPaymentPin] = useState<string>('');
  const [paymentPhase, setPaymentPhase] = useState<'details' | 'ussd_input' | 'processing' | 'receipt' | 'referral'>('details');
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);

  // Referral and invitation statistics for VIP buy discounts
  const [referralsCount, setReferralsCount] = useState<number>(() => {
    return Number(localStorage.getItem('mozdrive_referrals') || '0');
  });

  // Haptic Feedback & Rich Sound States
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    return localStorage.getItem('mozdrive_sound_enabled') !== 'false';
  });
  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(() => {
    return localStorage.getItem('mozdrive_vibration_enabled') !== 'false';
  });

  // Rich sound generator with Web Audio API for interactive simulation engagement
  const playExamChime = (type: 'correct' | 'incorrect' | 'fanfare' | 'fail' | 'select' | 'tick') => {
    if (!soundEnabled) return;
    if (!('AudioContext' in window || '(webkitAudioContext)' in window)) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      
      if (type === 'tick') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } else if (type === 'select') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(550, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'correct') {
        // High-pitched bright cheerful chord (C5 -> E5)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, ctx.currentTime); 
        osc1.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); 
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        gain1.gain.setValueAtTime(0.06, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(783.99, ctx.currentTime + 0.04); 
        osc2.frequency.setValueAtTime(1046.50, ctx.currentTime + 0.12); 
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        gain2.gain.setValueAtTime(0.03, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.3);
        osc2.stop(ctx.currentTime + 0.35);
      } else if (type === 'incorrect') {
        // Disappointment slide / low pitch buzzer
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'fanfare') {
        // Full majestic arpeggio brass triad
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; 
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + (idx * 0.06));
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          const startTime = ctx.currentTime + (idx * 0.06);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.setValueAtTime(0.04, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.5);
          
          osc.start(startTime);
          osc.stop(startTime + 0.52);
        });
      } else if (type === 'fail') {
        const frequencies = [220, 196, 164, 110];
        frequencies.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + (idx * 0.15));
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          const startTime = ctx.currentTime + (idx * 0.15);
          gain.gain.setValueAtTime(0.05, startTime);
          gain.gain.linearRampToValueAtTime(0.001, startTime + 0.2);
          
          osc.start(startTime);
          osc.stop(startTime + 0.22);
        });
      }
    } catch (_) {}
  };

  // Enhanced Vibrational Feedback Engine (Haptic Patterns)
  const triggerHaptic = (type: 'tap' | 'correct' | 'incorrect' | 'complete' | 'pass' | 'fail' | 'speedAlert' | 'successCeleb') => {
    if (!vibrationEnabled || !('vibrate' in navigator)) return;
    try {
      switch (type) {
        case 'tap':
          navigator.vibrate(15);
          break;
        case 'correct':
          navigator.vibrate([60, 40, 60, 40, 80]);
          break;
        case 'incorrect':
          navigator.vibrate(250);
          break;
        case 'complete':
          navigator.vibrate([80, 50, 120, 50, 180]);
          break;
        case 'pass':
          navigator.vibrate([100, 50, 100, 50, 300, 100, 300]);
          break;
        case 'fail':
          navigator.vibrate([350, 150, 350]);
          break;
        case 'speedAlert':
          navigator.vibrate([400, 200, 400, 200, 400]);
          break;
        case 'successCeleb':
          navigator.vibrate([150, 50, 80, 50, 150, 50, 250]);
          break;
        default:
          navigator.vibrate(50);
      }
    } catch (_) {}
  };

  // Offline Mode state with automatic fallback check and manual override persistence
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(() => {
    const forced = localStorage.getItem('mozdrive_forced_offline') === 'true';
    return forced || (typeof navigator !== 'undefined' && !navigator.onLine);
  });

  // Tip Index state that checks for 24 hours (86,400,000 ms) rotation
  const [tipIndex, setTipIndex] = useState<number>(() => {
    const storedIdx = localStorage.getItem('mozdrive_tip_index');
    const storedTime = localStorage.getItem('mozdrive_tip_time');
    if (storedIdx && storedTime) {
      const diff = Date.now() - Number(storedTime);
      const dayMs = 24 * 60 * 60 * 1000;
      if (diff < dayMs) {
        return Number(storedIdx);
      }
    }
    const newIdx = Math.floor(Math.random() * MOZ_HIGHWAY_CODE_TIPS.length);
    localStorage.setItem('mozdrive_tip_index', String(newIdx));
    localStorage.setItem('mozdrive_tip_time', String(Date.now()));
    return newIdx;
  });

  // Handle manual or timed rotation of tips
  const handleRotateTip = () => {
    let nextIdx = (tipIndex + 1) % MOZ_HIGHWAY_CODE_TIPS.length;
    if (MOZ_HIGHWAY_CODE_TIPS.length > 2) {
      while (nextIdx === tipIndex) {
        nextIdx = Math.floor(Math.random() * MOZ_HIGHWAY_CODE_TIPS.length);
      }
    }
    setTipIndex(nextIdx);
    localStorage.setItem('mozdrive_tip_index', String(nextIdx));
    localStorage.setItem('mozdrive_tip_time', String(Date.now()));
    playExamChime('tick');
  };

  // Synchronise streak daily increments on successful lesson progress or passing / completing exams
  const handleIncrementStreak = async () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const storedDate = localStorage.getItem('mozdrive_streak_date') || '';
    const storedStreak = Number(localStorage.getItem('mozdrive_streak_count') || '0');

    if (storedDate === todayStr) {
      // Already studied today!
      return;
    }

    let newStreak = 1;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (storedDate === yesterdayStr) {
      newStreak = storedStreak + 1;
    } else {
      newStreak = 1; // start new streak
    }

    setStudyStreak(newStreak);
    localStorage.setItem('mozdrive_streak_count', String(newStreak));
    localStorage.setItem('mozdrive_streak_date', todayStr);

    if (currentUser) {
      const updatedUser: User = {
        ...currentUser,
        studyStreakCount: newStreak,
        lastStudyDate: todayStr
      };
      setCurrentUser(updatedUser);
      localStorage.setItem('mozdrive_user', JSON.stringify(updatedUser));

      const pathForWrite = 'users';
      try {
        await setDoc(doc(db, pathForWrite, currentUser.id), {
          studyStreakCount: newStreak,
          lastStudyDate: todayStr
        }, { merge: true });
        console.log("Study streak updated in Firestore with count:", newStreak);
      } catch (err) {
        console.warn("Falha ao gravar streak no Firestore:", err);
      }
    }
  };

  // Synchronise completed exam entries to keep a historic report of all preparation results
  const handleRecordExamResult = async (examId: number, examTitle: string, score: number, totalQuestions: number, passed: boolean) => {
    const newEntry: ExamHistoryEntry = {
      id: `history_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      examId,
      examTitle,
      score,
      totalQuestions,
      passed,
      completedAt: new Date().toISOString()
    };

    const updatedHistory = [newEntry, ...examsHistory].slice(0, 30); // Keep last 30 entries to avoid bloating local storage/firestore
    setExamsHistory(updatedHistory);
    localStorage.setItem('mozdrive_exams_history', JSON.stringify(updatedHistory));

    if (currentUser) {
      const updatedUser: User = {
        ...currentUser,
        examsHistory: updatedHistory
      };
      setCurrentUser(updatedUser);
      localStorage.setItem('mozdrive_user', JSON.stringify(updatedUser));

      const pathForWrite = 'users';
      try {
        await setDoc(doc(db, pathForWrite, currentUser.id), {
          examsHistory: updatedHistory
        }, { merge: true });
        console.log("Histórico de exames gravado com sucesso no Firebase.");
      } catch (err) {
        console.warn("Falha ao sincronizar histórico de exames no Firebase:", err);
      }
    }
  };

  // Sync navigator online/offline event listeners
  useEffect(() => {
    const handleConnectivityChange = () => {
      const forced = localStorage.getItem('mozdrive_forced_offline') === 'true';
      setIsOfflineMode(forced || !navigator.onLine);
    };
    window.addEventListener('online', handleConnectivityChange);
    window.addEventListener('offline', handleConnectivityChange);
    return () => {
      window.removeEventListener('online', handleConnectivityChange);
      window.removeEventListener('offline', handleConnectivityChange);
    };
  }, []);

  // INATRO realistic exam portal states
  const [examAccessCode, setExamAccessCode] = useState<string>('');
  const [isExamRoomUnlocked, setIsExamRoomUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('mozdrive_exam_unlocked') === 'true';
  });
  const [candidateName, setCandidateName] = useState<string>(() => {
    try {
      const stored = localStorage.getItem('mozdrive_user');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.name || 'Armando Tembe';
      }
    } catch {}
    return 'Armando Tembe';
  });
  const [candidateCategory, setCandidateCategory] = useState<'Ligeiro' | 'Pesado' | 'Profissional' | 'Reciclagem'>('Ligeiro');
  const [isCandidateConfirmed, setIsCandidateConfirmed] = useState<boolean>(false);
  const [examLockErrorMessage, setExamLockErrorMessage] = useState<string | null>(null);
  const [questionTimeLeft, setQuestionTimeLeft] = useState<number>(30);

  const getPassThreshold = () => {
    return (candidateCategory === 'Pesado' || candidateCategory === 'Profissional') ? 22 : 21;
  };

  // Scroll listener to activate header opacity after 50px
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Auto-trigger PWA donation popafter 8 seconds if user is not premium
  useEffect(() => {
    const isPremiumAnon = localStorage.getItem('mozdrive_premium_anon') === 'true';
    if (!currentUser?.isPremium && !isPremiumAnon) {
      const timer = setTimeout(() => {
        setShowDonatePopup(true);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [currentUser]);

  // Sync theme selection to HTML body or local Storage
  useEffect(() => {
    localStorage.setItem('mozdrive_theme', theme);
  }, [theme]);

  // Speed Tracker Geolocation watcher
  useEffect(() => {
    let watchId: number | null = null;
    if (gpsActive) {
      if ('geolocation' in navigator) {
        // Request notification permission during GPS boot to notify on lock screen
        if ('Notification' in window && Notification.permission === 'default') {
          Notification.requestPermission();
        }
        watchId = navigator.geolocation.watchPosition(
          (position) => {
            if (position.coords.speed !== null && position.coords.speed !== undefined) {
              const kmh = Math.round(position.coords.speed * 3.6);
              setCurrentSpeed(kmh);
            }
          },
          (err) => {
            console.warn("GPS Speedometer Watcher Error:", err);
          },
          { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
      } else {
        alert("A geolocalização por satélite não é suportada neste telemóvel.");
        setGpsActive(false);
      }
    } else {
      setCurrentSpeed(0);
    }
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [gpsActive]);

  // Speed Limit warning trigger
  useEffect(() => {
    if (currentSpeed > speedLimit) {
      const now = Date.now();
      const lastWarning = (window as any).lastSpeedWarningVal || 0;
      if (now - lastWarning > 8000) {
        (window as any).lastSpeedWarningVal = now;

        // Visual flash vibration effect if supported
        triggerHaptic('speedAlert');

        // Voice instruction Synthesis in Portuguese
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const speechMsg = `Atenção condutor! Está circulando a ${currentSpeed} quilómetros por hora, excedendo o limite de segurança de ${speedLimit} quilómetros por hora. Reduza de imediato!`;
          const utterance = new SpeechSynthesisUtterance(speechMsg);
          utterance.lang = 'pt-PT';
          utterance.rate = 1.0;
          window.speechSynthesis.speak(utterance);
        }

        // Foreground Native OS Alert
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification("🚨 VELOCIDADE EXTREMA DETECTADA!", {
            body: `Velocidade: ${currentSpeed} km/h (Limite: ${speedLimit} km/h). Diminua a marcha agora!`,
            tag: 'speed-alert-warning',
            requireInteraction: true
          });
        }
      }
    }
  }, [currentSpeed, speedLimit]);

  const isPremiumUser = currentUser?.isPremium || localStorage.getItem('mozdrive_premium_anon') === 'true';

  const handleConfirmDonation = async () => {
    const trimmed = donationPhone.trim();
    if (!trimmed || trimmed.length < 9) {
      setPremiumModalError("Por favor, introduza um número de telemóvel de Moçambique válido (9 dígitos).");
      return;
    }
    setPremiumModalError("");
    setPaymentPhase('ussd_input');
    setPaymentPin('');
  };

  const handleFinalizePayment = async () => {
    if (paymentPin.length < 4) {
      setPremiumModalError("É necessário introduzir o PIN de 4 dígitos para autorizar.");
      return;
    }
    setPremiumModalError("");
    setPaymentPhase('processing');
    
    // Simulate real communication delay with banking nodes in Maputo
    setTimeout(async () => {
      // Upgrade User to PREMIUM in real-time!
      const isAnon = !currentUser;
      if (currentUser) {
        const updatedUser = { ...currentUser, isPremium: true };
        setCurrentUser(updatedUser);
        localStorage.setItem('mozdrive_user', JSON.stringify(updatedUser));
        
        // Write to Firestore as well!
        try {
          const { doc, updateDoc } = await import('firebase/firestore');
          await updateDoc(doc(db, 'users', currentUser.id), { isPremium: true });
        } catch (e) {
          console.warn("Could not save premium to db, fallback to local:", e);
        }
      } else {
        // Fallback for anonymous users: store in localStorage
        localStorage.setItem('mozdrive_premium_anon', 'true');
      }

      setPaymentPhase('receipt');
      setIsDonationDone(true);

      // Play native audio beep alert
      if ('AudioContext' in window || '(webkitAudioContext)' in window) {
        try {
          const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          gain.gain.setValueAtTime(0.1, ctx.currentTime);
          osc.start();
          osc.stop(ctx.currentTime + 0.3);
        } catch (_) {}
      }

      // Speak success congratulation message
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const sentence = `Transação autorizada com sucesso! Obrigado pelo seu apoio de ${donationAmount} Meticais. A sua licença Premium do MozDrive está ativada. Bons estudos!`;
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.lang = 'pt-PT';
        window.speechSynthesis.speak(utterance);
      }
    }, 3200);
  };

  // Reset payment states when opening the donation portal
  useEffect(() => {
    if (showDonateModal) {
      setPaymentPhase('details');
      setPaymentPin('');
      setPremiumModalError('');
      setIsDonationDone(false);
    }
  }, [showDonateModal]);

  const handleModalCodeVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setPremiumModalError('');

    const trimmed = premiumModalCode.trim().toUpperCase();
    if (!trimmed) return;

    if (trimmed.length >= 6) {
      setIsProcessingDonation(true);
      setTimeout(async () => {
        setIsProcessingDonation(false);
        setIsDonationDone(true);
        
        // Upgrade User to PREMIUM!
        if (currentUser) {
          const updatedUser = { ...currentUser, isPremium: true };
          setCurrentUser(updatedUser);
          localStorage.setItem('mozdrive_user', JSON.stringify(updatedUser));
          
          try {
            const { doc, updateDoc } = await import('firebase/firestore');
            await updateDoc(doc(db, 'users', currentUser.id), { isPremium: true });
          } catch (e) {
            console.warn("Could not save to Firestore:", e);
          }
        } else {
          localStorage.setItem('mozdrive_premium_anon', 'true');
        }

        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance("Muito obrigado pela sua contribuição! O seu estatuto premium foi ativado. Bons estudos!");
          utterance.lang = 'pt-PT';
          window.speechSynthesis.speak(utterance);
        }
      }, 600);
    } else {
      setPremiumModalError('Código inválido ou curto demais. Mínimo 6 caracteres.');
    }
  };

  // Synchronise remaining trial attempts dynamically
  useEffect(() => {
    setRemainingLessons(LimiterService.getRemainingLessons(currentUser !== null, isPremiumUser));
    setRemainingExams(LimiterService.getRemainingExams(currentUser !== null, isPremiumUser));
  }, [currentUser, isPremiumUser]);

  // Escuta global de autenticação reativa do Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const pathForGet = `users/${firebaseUser.uid}`;
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as User;
            setCurrentUser(userData);
            if (userData.studyStreakCount !== undefined) {
              setStudyStreak(userData.studyStreakCount);
              localStorage.setItem('mozdrive_streak_count', String(userData.studyStreakCount));
            }
            if (userData.lastStudyDate) {
              localStorage.setItem('mozdrive_streak_date', userData.lastStudyDate);
            }
            if (userData.examsHistory !== undefined) {
              setExamsHistory(userData.examsHistory);
              localStorage.setItem('mozdrive_exams_history', JSON.stringify(userData.examsHistory));
            }
          } else {
            const placeholderUser: User = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || 'Condutor Moçambicano',
              province: 'Maputo Cidade',
              email: firebaseUser.email || 'condutor@mozdrive.mz',
              role: 'user',
              createdAt: new Date().toISOString()
            };
            setCurrentUser(placeholderUser);
          }
        } catch (error) {
          const fallbackUser: User = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Condutor',
            province: 'Maputo Cidade',
            email: firebaseUser.email || 'condutor@mozdrive.mz',
            role: 'user',
            createdAt: new Date().toISOString()
          };
          setCurrentUser(fallbackUser);
        }
      } else {
        const stored = localStorage.getItem('mozdrive_user');
        if (stored) {
          try {
            setCurrentUser(JSON.parse(stored));
          } catch {
            setCurrentUser(null);
          }
        } else {
          setCurrentUser(null);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Sincronização em tempo real das configurações de lições/imagens customizadas via Firebase
  useEffect(() => {
    const pathForOnSnapshot = 'lesson_configs';
    const unsubscribe = onSnapshot(collection(db, pathForOnSnapshot), (snapshot) => {
      const overrides: { [id: number]: { videoUrl?: string; imageUrl?: string } } = {};
      snapshot.forEach(docSnap => {
        const d = docSnap.data();
        if (d.id !== undefined) {
          overrides[Number(d.id)] = {
            videoUrl: d.videoUrl,
            imageUrl: d.imageUrl
          };
        }
      });
      if (Object.keys(overrides).length > 0) {
        setLessonsList(prev => prev.map(lesson => {
          if (overrides[lesson.id]) {
            return { 
              ...lesson, 
              videoUrl: overrides[lesson.id].videoUrl ?? lesson.videoUrl,
              imageUrl: overrides[lesson.id].imageUrl ?? lesson.imageUrl
            };
          }
          return lesson;
        }));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, pathForOnSnapshot);
    });
    return () => unsubscribe();
  }, []);

  // Sync limits on-the-fly
  useEffect(() => {
    const isAuthed = currentUser !== null;
    setRemainingLessons(LimiterService.getRemainingLessons(isAuthed));
    setRemainingExams(LimiterService.getRemainingExams(isAuthed));
  }, [currentUser]);

  // Live listener for system-wide broadcast banner alerts
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'system_config', 'broadcast'), (docSnap) => {
      if (docSnap.exists()) {
        const d = docSnap.data();
        setBroadcastMessage({
          text: d.text || '',
          type: d.type || 'info',
          active: !!d.active
        });
      } else {
        setBroadcastMessage(null);
      }
    });
    return () => unsub();
  }, []);

  // Live listener for custom exam questions written by Administrator Panel
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'exam_configs'), (snapshot) => {
      const qMap: { [examId: number]: QuizQuestion[] } = {};
      snapshot.forEach(docSnap => {
        const d = docSnap.data();
        const examId = Number(docSnap.id);
        if (d.questions && Array.isArray(d.questions)) {
          qMap[examId] = d.questions;
        }
      });
      setCustomQuestions(qMap);
    });
    return () => unsub();
  }, []);

  // Merge custom questions into our exams mapped list dynamically
  const mappedExams = mockExams.map((exam) => {
    if (customQuestions[exam.id]) {
      const existingIds = new Set(exam.questions.map(q => q.id));
      const filteredCustom = customQuestions[exam.id].filter(q => !existingIds.has(q.id));
      const questionsMerged = [...exam.questions, ...filteredCustom];
      return {
        ...exam,
        questions: questionsMerged,
        questionsCount: questionsMerged.length
      };
    }
    return exam;
  });

  // Toggle user role in Admin sandbox testing
  const handleToggleUserRole = async (newRole: 'user' | 'admin' | 'operator') => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, role: newRole };
    setCurrentUser(updatedUser);
    localStorage.setItem('mozdrive_user', JSON.stringify(updatedUser));
    
    // Sincroniza alteração de papel/role no Firestore
    const pathForWrite = 'users';
    try {
      await setDoc(doc(db, pathForWrite, currentUser.id), updatedUser);
    } catch (fsErr) {
      handleFirestoreError(fsErr, OperationType.WRITE, `${pathForWrite}/${currentUser.id}`);
    }
  };

  // Callback on conversion modal registration success
  const handleRegisterSuccess = (registeredUser: User) => {
    setCurrentUser(registeredUser);
    localStorage.setItem('mozdrive_user', JSON.stringify(registeredUser));
    setConversionTrigger(null);
    if (['escola', 'instrutor', 'examinador'].includes(registeredUser.role)) {
      setActiveTab('role_dashboard');
    } else {
      setActiveTab('lessons');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Falha ao desconectar do Firebase Auth:", e);
    }
    setCurrentUser(null);
    localStorage.removeItem('mozdrive_user');
    LimiterService.resetAccess();
    setLessonsCompleted([]);
    setExamsPassed([]);
    setExamsHistory([]);
    localStorage.removeItem('mozdrive_exams_history');
    setActiveTab('lessons');
  };

  // Accessing a Lesson action
  const handleViewLesson = (lesson: Lesson) => {
    // 1. Strict Sequential check (Estudar um-por-um até desbloquear o seguinte)
    if (lesson.id > 1 && !lessonsCompleted.includes(lesson.id - 1)) {
      setSequentialLockError(`⚠️ AULA BLOQUEADA! Você precisa concluir a aula anterior (#AULA ${lesson.id - 1}) antes de poder aceder a esta lição.`);
      return;
    }

    // 2. Free Limit Upgrade check (Max 3 free lessons, then update to service premium)
    const isAuthed = currentUser !== null;
    const hasAlreadyAccessed = lessonsCompleted.includes(lesson.id);
    const freeLimitReached = !isPremiumUser && lessonsCompleted.length >= 3 && !hasAlreadyAccessed;

    if (freeLimitReached) {
      setShowDonateModal(true);
      return;
    }

    // 3. Normal Access Flow
    setActiveLesson(lesson);
    setStudyLesson(lesson);
    setLessonQuizOption(null);
    setLessonQuizChecked(false);
    setLessonQuizCorrect(null);

    // Persist completed lessons progress
    if (!hasAlreadyAccessed) {
      const newList = [...lessonsCompleted, lesson.id];
      setLessonsCompleted(newList);
      localStorage.setItem('mozdrive_lessons_completed', JSON.stringify(newList));
      triggerHaptic('complete');
    }
    // Update Daily study streak
    handleIncrementStreak();
  };

  // Launching an Exam Simulator
  const handleStartExam = (exam: ExamSimulator) => {
    const isAuthed = currentUser !== null;
    const allowed = LimiterService.canAccessExam(exam.id, isAuthed, isPremiumUser);

    if (!allowed) {
      setConversionTrigger('exam');
      return;
    }

    LimiterService.trackExamAccess(exam.id, isAuthed);
    setRemainingExams(LimiterService.getRemainingExams(isAuthed, isPremiumUser));

    setActiveExam(exam);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setExamFinished(false);
    setExamScore(0);
  };

  // Handle answering question
  const handleSelectAnswer = (optIdx: number) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIdx]: optIdx
    });
    // Play select hover sound
    playExamChime('select');
    triggerHaptic('tap');
  };

  // Advance or evaluate exam
  const handleNextQuestion = () => {
    if (!activeExam) return;

    // Check correctness for immediate auditory/tactile feedback on current question
    const studentAns = selectedAnswers[currentQuestionIdx];
    const correctAns = activeExam.questions[currentQuestionIdx].correctAnswer;
    const isCorrect = studentAns === correctAns;

    if (isCorrect) {
      playExamChime('correct');
      triggerHaptic('correct');
    } else {
      playExamChime('incorrect');
      triggerHaptic('incorrect');
    }

    if (currentQuestionIdx < activeExam.questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      // Finished! Evaluate answers
      let score = 0;
      activeExam.questions.forEach((q, idx) => {
        const actualAns = idx === currentQuestionIdx ? studentAns : selectedAnswers[idx];
        if (actualAns === q.correctAnswer) {
          score++;
        }
      });
      setExamScore(score);
      setExamFinished(true);
      handleIncrementStreak();

      const passThreshold = getPassThreshold();
      handleRecordExamResult(activeExam.id, activeExam.title, score, activeExam.questions.length, score >= passThreshold);
      if (score >= passThreshold) {
        if (!examsPassed.includes(activeExam.id)) {
          setExamsPassed([...examsPassed, activeExam.id]);
        }
        playExamChime('fanfare');
        triggerHaptic('pass');
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(`Excelente candidato! Foi considerado APTO para condução na categoria profissional de Moçambique com ${score} de ${activeExam.questions.length} respostas correctas.`);
          utterance.lang = 'pt-PT';
          window.speechSynthesis.speak(utterance);
        }
      } else {
        playExamChime('fail');
        triggerHaptic('fail');
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(`Candidato reprovado. Obteve apenas ${score} respostas correctas. É aconselhável estudar mais as regras do código.`);
          utterance.lang = 'pt-PT';
          window.speechSynthesis.speak(utterance);
        }
      }
    }
  };

  // Timer-triggered advance which auto-registers -1 (unanswered) if student timed out
  const handleNextQuestionByTimer = () => {
    if (!activeExam) return;

    // Timeout represents incorrect
    playExamChime('incorrect');
    triggerHaptic('incorrect');

    setSelectedAnswers((prev) => {
      const updated = { ...prev };
      if (updated[currentQuestionIdx] === undefined) {
        updated[currentQuestionIdx] = -1; // timed out
      }
      return updated;
    });

    if (currentQuestionIdx < activeExam.questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      // Finished! Evaluate answers carefully accounting for the current question index which may be blank
      let score = 0;
      activeExam.questions.forEach((q, idx) => {
        const studentAns = idx === currentQuestionIdx && selectedAnswers[idx] === undefined ? -1 : (selectedAnswers[idx] ?? -1);
        if (studentAns === q.correctAnswer) {
          score++;
        }
      });
      setExamScore(score);
      setExamFinished(true);
      handleIncrementStreak();

      const passThreshold = getPassThreshold();
      handleRecordExamResult(activeExam.id, activeExam.title, score, activeExam.questions.length, score >= passThreshold);
      if (score >= passThreshold) {
        if (!examsPassed.includes(activeExam.id)) {
          setExamsPassed([...examsPassed, activeExam.id]);
        }
        playExamChime('fanfare');
        triggerHaptic('pass');
      } else {
        playExamChime('fail');
        triggerHaptic('fail');
      }
    }
  };

  // 30 Seconds Question Timer Countdown
  useEffect(() => {
    if (!activeExam || examFinished) {
      return;
    }

    setQuestionTimeLeft(30);

    const timerInterval = setInterval(() => {
      setQuestionTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval);
          // Advance safely in next execution frame to prevent state race conditions
          setTimeout(() => {
            handleNextQuestionByTimer();
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [activeExam, currentQuestionIdx, examFinished]);

  if (showSplash) {
    return <SplashCockpit onComplete={() => setShowSplash(false)} />;
  }

  const t = translations[selectedLanguage];

  // Dynamic statistics progress percentages
  const studiedRatio = lessonsCompleted.length / 50;
  const examsRatio = examsPassed.length / 40;
  const globalCompletion = (studiedRatio + examsRatio) / 2;

  return (
    <div className={`min-h-screen font-sans flex flex-col justify-between selection:bg-[#00D4B2]/30 selection:text-white relative overflow-x-hidden transition-colors duration-300 ${
      theme === 'dark' 
        ? 'bg-[#0B132B] text-[#E0E0E0]' 
        : 'bg-[#F4F6F9] text-[#1C2541]'
    }`}>
      
      {/* Background Mesh Orbs (Visual depth matching Frosted Glass theme) */}
      <div className="absolute top-[-100px] right-[-100px] w-96 h-96 bg-[#00D4B2] opacity-10 rounded-full blur-[130px] pointer-events-none z-0" />
      <div className="absolute bottom-[20%] left-[-100px] w-80 h-80 bg-blue-600 opacity-5 rounded-full blur-[110px] pointer-events-none z-0" />
      <div className="absolute top-[40%] right-[-50px] w-96 h-96 bg-emerald-500 opacity-[0.03] rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Conversion modal Stepper interactive wall */}
      <ConversionModal
        isOpen={conversionTrigger !== null}
        triggerType={conversionTrigger || 'lesson'}
        isForced={conversionTrigger === 'lesson' || conversionTrigger === 'exam'}
        onRegisterSuccess={handleRegisterSuccess}
        onClose={() => setConversionTrigger(null)}
      />

      {/* GLOWING PWA-STYLE FLOAT DONATE PROMPT BAR */}
      <AnimatePresence>
        {showDonatePopup && !isPremiumUser && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            className="fixed bottom-24 left-4 right-4 md:left-auto md:right-6 md:w-96 z-40 bg-gradient-to-r from-indigo-950/90 to-[#0B132B]/95 border border-amber-500/40 backdrop-blur-md rounded-2xl p-5 shadow-[0_12px_45px_-5px_rgba(245,158,11,0.25)] flex flex-col space-y-3.5"
          >
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl relative">
                  <Sparkles className="w-5 h-5 animate-bounce" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00D4B2] absolute top-px right-px animate-ping" />
                </div>
                <div>
                  <h4 className="text-white text-xs font-black uppercase tracking-wider font-mono leading-none">CARTEIRA PRO PREMIUM</h4>
                  <p className="text-[11px] text-gray-300 mt-1">Desbloqueie todas as lições e simulados!</p>
                </div>
              </div>
              <button
                onClick={() => setShowDonatePopup(false)}
                className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-[10px] text-gray-400 leading-relaxed font-sans block">
              Apoie o desenvolvimento local de Moçambique! Faça um apoio simbólico para libertar o código, áudios offline, IA, exames completos e ganhe o prémio de condutor exemplar.
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => setShowDonatePopup(false)}
                className="text-gray-400 hover:text-white text-[11px] font-bold uppercase rounded-xl border border-white/5 hover:bg-white/5 py-2 transition-all text-center"
              >
                Pular
              </button>
              <button
                onClick={() => {
                  setShowDonatePopup(false);
                  setShowDonateModal(true);
                  setIsDonationDone(false);
                }}
                className="bg-gradient-to-r from-amber-500 via-[#00D4B2] to-blue-600 hover:scale-[1.01] text-[#0B132B] text-[11px] font-black uppercase rounded-xl py-2 transition-all text-center flex items-center justify-center space-x-1 cursor-pointer"
              >
                <span>APOIAR & ATIVAR 💎</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PREMIUM DONATION MODAL (M-PESA / E-MOLA SIMULATOR & ACTUAL ENABLER) */}
      <AnimatePresence>
        {showDonateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B1A]/95 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 30 }}
              className={`border border-white/10 rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] w-full max-w-md p-6 relative overflow-hidden flex flex-col ${
                theme === 'dark' ? 'bg-[#1C2541]' : 'bg-white text-gray-900 border-gray-200 shadow-xl'
              }`}
            >
              {/* Top brand colors edge */}
              <div className="absolute top-0 left-0 right-0 h-1.5 flex">
                <div className="w-1/3 h-full bg-[#E51212]" />
                <div className="w-1/3 h-full bg-[#0091FF]" />
                <div className="w-1/3 h-full bg-[#FFBC00]" />
              </div>

              {/* Header */}
              <div className="flex justify-between items-start pt-2 mb-4">
                <div>
                  <span className="text-[9px] font-mono text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded uppercase font-black tracking-wider block inline-block">
                    {paymentPhase === 'receipt' ? 'TRANSAÇÃO CONCLUÍDA' : 'PAGAMENTO SEGURO MZN'}
                  </span>
                  <h3 className={`font-black text-base mt-1.5 uppercase tracking-wide leading-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {paymentPhase === 'receipt' ? 'Fatura & Licença VIP' : 'Ativar Condutor Premium'}
                  </h3>
                </div>
                {paymentPhase !== 'processing' && (
                  <button
                    onClick={() => setShowDonateModal(false)}
                    className="p-1.5 bg-white/5 border border-white/5 hover:border-white/10 rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Phase implementation */}
              {paymentPhase === 'details' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-[#00D4B2]/10 to-[#3B82F6]/5 border border-[#00D4B2]/15 p-3 rounded-2xl flex items-start space-x-2.5">
                    <Sparkles className="w-4.5 h-4.5 text-[#00D4B2] shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <p className={`text-[11px] font-semibold leading-snug ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                        Estudos ilimitados e Suporte VIP!
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                        Desbloqueie todo o conteúdo: 50 aulas guiadas, 40 simuladores de exames oficiais de trânsito, banco completo de multas, áudios com guias de voz inteligentes e assistência via IA.
                      </p>
                    </div>
                  </div>

                  {/* SELECT PROVIDER & PAYMENT OPTIONS */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] text-[#00D4B2] font-mono uppercase tracking-wider block font-black">Selecione uma Opção de Activação VIP:</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('mpesa');
                          setPaymentPhase('ussd_input');
                          setPaymentPin('');
                          setPremiumModalError('');
                        }}
                        className={`py-3 px-1.5 text-[10px] font-black rounded-xl transition-all cursor-pointer border flex flex-col items-center justify-center gap-1.5 bg-rose-600/10 border-rose-500/20 text-rose-500 hover:bg-rose-600/20 hover:border-rose-500 hover:scale-[1.02] duration-150`}
                      >
                        <span className="text-[8px] bg-rose-600 text-white font-mono rounded px-1.5 py-0.5 font-black uppercase">OPÇÃO 1</span>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
                          <span className="font-extrabold text-[11px]">M-Pesa</span>
                        </div>
                        <span className="text-[7.5px] text-gray-400">Vodacom • USSD Automático</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('emola');
                          setPaymentPhase('ussd_input');
                          setPaymentPin('');
                          setPremiumModalError('');
                        }}
                        className={`py-3 px-1.5 text-[10px] font-black rounded-xl transition-all cursor-pointer border flex flex-col items-center justify-center gap-1.5 bg-orange-500/10 border-orange-500/20 text-orange-500 hover:bg-orange-500/20 hover:border-orange-500 hover:scale-[1.02] duration-150`}
                      >
                        <span className="text-[8px] bg-orange-500 text-white font-mono rounded px-1.5 py-0.5 font-black uppercase">OPÇÃO 2</span>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                          <span className="font-extrabold text-[11px]">e-Mola</span>
                        </div>
                        <span className="text-[7.5px] text-gray-400">Movitel • USSD Automático</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('mkesh');
                          setPaymentPhase('ussd_input');
                          setPaymentPin('');
                          setPremiumModalError('');
                        }}
                        className={`py-3 px-1.5 text-[10px] font-black rounded-xl transition-all cursor-pointer border flex flex-col items-center justify-center gap-1.5 bg-amber-400/10 border-amber-400/20 text-amber-500 hover:bg-amber-400/20 hover:border-amber-400 hover:scale-[1.02] duration-150`}
                      >
                        <span className="text-[8px] bg-amber-500 text-[#1C2541] font-mono rounded px-1.5 py-0.5 font-black uppercase">OPÇÃO 3</span>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                          <span className="font-extrabold text-[11px]">mKesh</span>
                        </div>
                        <span className="text-[7.5px] text-gray-400">TMCel • USSD Automático</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaymentPhase('referral');
                          setPremiumModalError('');
                        }}
                        className={`py-3 px-1.5 text-[10px] font-black rounded-xl transition-all cursor-pointer border flex flex-col items-center justify-center gap-1.5 bg-cyan-500/10 border-[#00D4B2]/30 text-[#00D4B2] hover:bg-cyan-500/10 hover:border-[#00D4B2] hover:scale-[1.02] duration-150`}
                      >
                        <span className="text-[8.5px] bg-[#00D4B2] text-[#0B132B] font-mono rounded px-1.5 py-0.5 font-black uppercase">OPÇÃO 4</span>
                        <div className="flex items-center space-x-1">
                          <Sparkles className="w-3.5 h-3.5 text-[#00D4B2] shrink-0" />
                          <span className="font-extrabold text-[10.5px]">Convidar Amigo</span>
                        </div>
                        <span className="text-[7.5px] font-medium text-[#00D4B2]">Ganha Percentagens %</span>
                      </button>
                    </div>
                  </div>

                  {/* CHOOSE AMOUNT */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-[#00D4B2] font-mono uppercase tracking-wider block font-black">Preçário / Plano de Licença VIP</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { amount: 100, label: 'Licença Básica' },
                        { amount: 250, label: 'Super Teórica' },
                        { amount: 500, label: 'Completo VIP 24h' }
                      ].map((item) => {
                        const finalPrice = item.amount === 500 ? Math.max(0, 500 - (referralsCount * 125)) : item.amount;
                        return (
                          <button
                            key={item.amount}
                            type="button"
                            onClick={() => setDonationAmount(finalPrice)}
                            className={`py-2 px-1 text-center rounded-xl transition-all cursor-pointer border flex flex-col justify-center items-center ${
                              donationAmount === finalPrice
                                ? 'bg-[#00D4B2]/15 border-[#00D4B2] text-[#00D4B2]'
                                : 'bg-black/5 border-white/5 text-gray-400'
                            }`}
                          >
                            <span className="text-xs font-black font-mono">
                              {finalPrice} MT
                            </span>
                            <span className="text-[7px] font-mono font-bold uppercase tracking-tight text-gray-400 mt-0.5">
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {referralsCount > 0 && (
                      <p className="text-[8px] text-center text-[#00D4B2] font-mono uppercase font-bold animate-pulse">
                        💡 {referralsCount * 25}% de Desconto aplicado no Completo VIP através dos seus Convites!
                      </p>
                    )}
                  </div>

                  <div className="bg-black/10 border border-white/5 p-3 rounded-2xl space-y-1">
                    <p className="text-[8.5px] font-mono text-gray-400 uppercase tracking-widest text-center">🔐 PROCESSAMENTO ENCRIPTADO</p>
                    <p className="text-[10px] text-gray-500 text-center leading-normal">
                      Clique numa das opções acima para prosseguir para o terminal interativo de pagamento ou partilha de convites.
                    </p>
                  </div>
                </div>
              )}

              {/* USSD PUSH PIN SIMULATOR INTERFACE */}
              {paymentPhase === 'ussd_input' && (
                <div className="space-y-4 animate-fade-in flex flex-col">
                  {/* SELECT THE METHOD IN USSD HEADER */}
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-black">Operador:</span>
                    <div className="flex gap-1.5">
                      {['mpesa', 'emola', 'mkesh'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(m as 'mpesa' | 'emola' | 'mkesh');
                            setPremiumModalError('');
                          }}
                          className={`px-2 py-0.5 rounded text-[8.5px] font-mono font-black uppercase border transition-all ${
                            paymentMethod === m
                              ? m === 'mpesa'
                                ? 'bg-rose-500/10 text-rose-500 border-rose-500/40'
                                : m === 'emola'
                                ? 'bg-orange-500/10 text-orange-500 border-orange-500/40'
                                : 'bg-amber-400/10 text-amber-500 border-amber-400/40'
                              : 'bg-transparent border-transparent text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          {m === 'emola' ? 'e-Mola' : m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CHOOSE AMOUNT IN USSD FOR CONVENIENCE */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[9.5px] text-[#00D4B2] font-mono uppercase tracking-wider block font-black">Valor Selecionado:</span>
                      <strong className="text-yellow-400 font-mono text-xs font-black">{donationAmount} MZN</strong>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[100, 250, 500].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setDonationAmount(val)}
                          className={`py-1.5 text-[10px] font-mono font-bold rounded-lg transition-all border ${
                            donationAmount === val
                              ? 'bg-[#00D4B2]/10 border-[#00D4B2] text-[#00D4B2] font-extrabold'
                              : 'bg-black/10 border-white/5 text-gray-400 hover:text-white'
                          }`}
                        >
                          {val} MT
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* OPTION 1: USSD SIMULATOR SCREEN */}
                  <div className="bg-[#0C1221] border-2 border-slate-700/60 rounded-2xl p-4 shadow-inner relative space-y-3 font-mono">
                    <div className="absolute top-2 right-3 flex space-x-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </div>

                    <div className="text-gray-400 text-[8.5px] font-bold border-b border-white/5 pb-1 flex justify-between uppercase">
                      <span>{paymentMethod === 'mpesa' ? 'Vodacom M-Pesa' : paymentMethod === 'emola' ? 'Movitel e-Mola' : 'TMcel mKesh'}</span>
                      <span className="text-amber-500">PUSH SECURE //</span>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[9px] text-center text-slate-300">
                        Insira os seus dados de cliente para simular o recebimento automático de USSD Flash Pop-Up:
                      </p>

                      <div className="space-y-1.5">
                        <span className="text-[8px] text-[#00D4B2] uppercase font-bold">Seu Número de Telemóvel</span>
                        <div className="relative">
                          <span className="absolute left-2.5 top-1.5 text-[10px] text-gray-500 font-bold">+258</span>
                          <input
                            type="tel"
                            maxLength={9}
                            value={donationPhone}
                            onChange={(e) => {
                              setDonationPhone(e.target.value.replace(/\D/g, ''));
                              setPremiumModalError('');
                            }}
                            placeholder="84XXXXXXX"
                            className="w-full bg-black/40 text-white font-mono text-[10.5px] py-1.5 pl-12 pr-2.5 rounded-lg border border-white/10 focus:border-[#00D4B2] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[8px] text-[#00D4B2] uppercase font-bold">Insira PIN (4 dígitos simulados)</span>
                        <div className="flex justify-center space-x-2 py-1 bg-slate-950/45 rounded-lg border border-white/5">
                          {[0, 1, 2, 3].map((idx) => (
                            <div 
                              key={idx}
                              className={`w-3.5 h-3.5 rounded-full border-2 transition-all flex items-center justify-center ${
                                paymentPin.length > idx 
                                  ? 'bg-[#00D4B2] border-[#00D4B2] scale-110 shadow-sm' 
                                  : 'border-slate-800 bg-slate-900'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {premiumModalError && (
                      <p className="text-[8.5px] text-rose-400 font-bold font-mono text-center leading-normal animate-pulse">{premiumModalError}</p>
                    )}

                    {/* VIRTUAL KEYPAD GRID */}
                    <div className="grid grid-cols-3 gap-1 pt-1 border-t border-white/5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            if (paymentPin.length < 4) {
                              setPaymentPin(prev => prev + num);
                              setPremiumModalError('');
                            }
                          }}
                          className="py-1 bg-slate-900 hover:bg-slate-800 text-[10px] text-white font-bold rounded transition-all active:scale-95 cursor-pointer"
                        >
                          {num}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentPin('');
                          setPremiumModalError('');
                        }}
                        className="py-1 bg-rose-950/40 hover:bg-rose-950/70 text-[8px] text-rose-400 font-bold rounded transition-all active:scale-95 uppercase cursor-pointer"
                      >
                        Limpar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (paymentPin.length < 4) {
                            setPaymentPin(prev => prev + '0');
                            setPremiumModalError('');
                          }
                        }}
                        className="py-1 bg-slate-900 hover:bg-slate-800 text-[10px] text-white font-bold rounded transition-all active:scale-95 cursor-pointer"
                      >
                        0
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (paymentPin.length > 0) {
                            setPaymentPin(prev => prev.slice(0, -1));
                            setPremiumModalError('');
                          }
                        }}
                        className="py-1 bg-slate-800 hover:bg-slate-700 text-[10px] text-gray-300 font-bold rounded transition-all active:scale-95 cursor-pointer"
                      >
                        ←
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-white/5">
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentPhase('details');
                          setPaymentPin('');
                          setPremiumModalError('');
                        }}
                        className="py-1.5 bg-slate-950/80 border border-white/10 hover:bg-slate-900 text-gray-300 font-bold text-[8.5px] uppercase tracking-wide rounded-lg transition-all cursor-pointer text-center"
                      >
                        Mudar Operador
                      </button>
                      <button
                        type="button"
                        onClick={handleFinalizePayment}
                        className="py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[8.5px] uppercase tracking-wide rounded-lg transition-all active:scale-98 shadow-md cursor-pointer flex justify-center items-center space-x-1"
                      >
                        <span>Confirmar PIN ✓</span>
                      </button>
                    </div>
                  </div>

                  {/* OPTION 2 & 3: DIRECT MANUAL TRANSFER ACCOUNTS FOR BACKEND DEPOSITS */}
                  <div className="bg-gradient-to-br from-amber-500/10 to-blue-500/5 border border-amber-500/20 rounded-2xl p-4.5 space-y-3.5">
                    <div className="flex items-center space-x-2">
                       <Smartphone className="w-4 h-4 text-amber-500 shrink-0" />
                       <h4 className="text-[10.5px] font-black text-amber-400 uppercase tracking-wide">
                         Opção Real 2 & 3: Transferência Direta
                       </h4>
                    </div>

                    <p className={`text-[10px] leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      Para pagamentos e doações reais, envie por favor o valor correspondente para a conta oficial do proprietário e gestor de sistemas do <strong>MozDrive</strong>:
                    </p>

                    {/* Official Numbers Box lists exactly as requested */}
                    <div className="bg-[#050B1A]/80 border border-white/5 p-3 rounded-xl space-y-2 font-mono text-[10.5px]">
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400 text-[9px] uppercase font-bold">M-Pesa (Vodacom):</span>
                        <div className="flex items-center space-x-1.5">
                          <strong className="text-rose-400 font-black">856803837</strong>
                          <span className="text-[7.5px] text-gray-500 bg-white/5 px-1 rounded uppercase">Real</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400 text-[9px] uppercase font-bold">E-Mola (Movitel):</span>
                        <div className="flex items-center space-x-1.5">
                          <strong className="text-orange-400 font-black">874786943</strong>
                          <span className="text-[7.5px] text-gray-500 bg-white/5 px-1 rounded uppercase">Real</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pb-0.5">
                        <span className="text-gray-400 text-[9px] uppercase font-bold">mKesh (TMCel):</span>
                        <div className="flex items-center space-x-1.5">
                          <strong className="text-amber-400 font-black">835109190</strong>
                          <span className="text-[7.5px] text-gray-500 bg-white/5 px-1 rounded uppercase">Real</span>
                        </div>
                      </div>

                      <div className="border-t border-dashed border-white/10 pt-1.5 flex justify-between text-[9px]">
                        <span className="text-gray-400 uppercase">Titular / Beneficiário:</span>
                        <strong className="text-white font-extrabold uppercase">Peniel Mu...ele</strong>
                      </div>
                    </div>

                    {/* Copy to system Clipboard Helper */}
                    <button
                      type="button"
                      onClick={() => {
                        const targetNum = paymentMethod === 'mpesa' ? '856803837' : paymentMethod === 'emola' ? '874786943' : '835109190';
                        navigator.clipboard.writeText(targetNum);
                        setCopiedStatus(true);
                        setTimeout(() => setCopiedStatus(false), 2000);
                      }}
                      className="w-full py-2 bg-[#1C2541] border border-white/10 hover:border-[#00D4B2] text-xs text-gray-300 hover:text-[#00D4B2] transition-colors rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <span>{copiedStatus ? '✓ Número Copiado!' : `Copiar Número Oficial para Transferência`}</span>
                    </button>

                    {/* Guidelines policy text */}
                    <div className="bg-amber-500/5 border border-dashed border-amber-500/20 p-3 rounded-xl">
                      <p className="text-[9.5px] text-amber-500/90 leading-snug">
                        💡 <strong>Regra de Ativação:</strong> Por favor, efetue a transferência e envie o respetivo comprovante por WhatsApp. De seguida, o Peniel enviará o seu código VIP de ativação na mesma conversa do WhatsApp.
                      </p>
                    </div>

                    {/* Direct Dynamic WhatsApp Dispatcher */}
                    <a
                      href={`https://wa.me/258${
                        paymentMethod === 'mpesa' ? '856803837' : paymentMethod === 'emola' ? '874786943' : '835109190'
                      }?text=${encodeURIComponent(
                        `Olá Peniel! Gostaria de efetuar a ativação VIP do MozDrive. Fiz a transferência de ${donationAmount} MT via ${paymentMethod === 'mpesa' ? 'M-Pesa' : paymentMethod === 'emola' ? 'e-Mola' : 'mKesh'} para a sua conta oficial ${
                          paymentMethod === 'mpesa' ? '856803837' : paymentMethod === 'emola' ? '874786943' : '835109190'
                        }. Segue em anexo o comprovante impresso. Por favor, ative a minha conta neste número de telemóvel: +258 ${donationPhone || '_____'}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#1CAB5C] hover:bg-[#159a4f] text-white font-black text-[11px] uppercase py-3 rounded-xl transition-all shadow-md hover:scale-[1.01] flex items-center justify-center space-x-2 cursor-pointer text-center duration-150"
                    >
                      <span>Mandar Comprovativo ao Peniel no WhatsApp 💬</span>
                    </a>

                    {/* ENTER MANUAL RECEIVED VIP CODE FROM PENIEL */}
                    <div className="border-t border-dashed border-white/10 pt-3.5 space-y-2">
                      <span className="text-[10px] text-amber-400 font-mono uppercase tracking-wider block font-black">Já recebeu o Código do Peniel? Introduza e Ative:</span>
                      <form onSubmit={handleModalCodeVerify} className="flex gap-2">
                        <input
                          type="text"
                          placeholder="EX: VIP-CART-9932"
                          value={premiumModalCode}
                          onChange={(e) => {
                            setPremiumModalCode(e.target.value);
                            setPremiumModalError('');
                          }}
                          className={`flex-1 bg-black/30 font-mono text-xs px-3 py-2 rounded-xl focus:outline-none uppercase border ${
                            premiumModalError ? 'border-red-500/40' : 'border-white/5 focus:border-[#00D4B2]'
                          } ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
                        />
                        <button
                          type="submit"
                          disabled={isProcessingDonation || !premiumModalCode.trim()}
                          className="bg-amber-400 hover:bg-amber-500 disabled:opacity-30 text-[#090D1A] font-black text-xs uppercase px-4 py-2 rounded-xl cursor-pointer shrink-0 transition-all active:scale-95"
                        >
                          Ativar VIP 💎
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {/* PROCESSING STATE WITH CHANGING CUES */}
              {paymentPhase === 'processing' && (
                <div className="py-10 flex flex-col items-center text-center space-y-4 animate-fade-in font-mono">
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-slate-800 rounded-full" />
                    <div className="absolute inset-0 border-4 border-t-[#00D4B2] border-r-transparent rounded-full animate-spin" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-black text-[#00D4B2] uppercase tracking-widest">
                      A processar débito seguro
                    </h4>
                    
                    {/* Mimic a cycle of database/cellular stages progress */}
                    <p className="text-[10px] text-gray-400 animate-pulse transition-all leading-normal">
                      A ligar com a rede telemática móvel de Moçambique...<br />
                      <span className="text-[8.5px] text-slate-500">Transação de transferência em processamento seguro</span>
                    </p>
                  </div>
                </div>
              )}

              {/* THE ULTIMATE DETAILED INVOICE RECEIPT SCREEN */}
              {paymentPhase === 'receipt' && (
                <div className="space-y-4.5 animate-fade-in flex flex-col items-center">
                  <div className="w-14 h-14 bg-[#00D4B2]/10 border border-[#00D4B2]/25 rounded-full flex items-center justify-center text-[#00D4B2] animate-bounce shrink-0">
                    <CheckCircle className="w-7 h-7" />
                  </div>

                  <div className="text-center space-y-1">
                    <h4 className="text-[#00D4B2] font-black text-sm uppercase tracking-wider font-mono">MOZDRIVE PREMIUM ATIVADO!</h4>
                    <p className={`text-[11px] leading-relaxed max-w-xs mx-auto ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                      Parabéns candidato! O seu status PREMIUM foi sincronizado de forma vitalícia no seu navegador e na base de dados do MozDrive.
                    </p>
                  </div>

                  {/* LUXURY CONTINUOUS PAPER BILL RECEIPT */}
                  <div className="w-full bg-[#FAFAFA] text-[#0f172a] rounded-2xl border border-slate-300 p-4 shadow-lg font-mono text-[10.5px] relative overflow-hidden flex flex-col space-y-2 select-all leading-relaxed">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-[#00D4B2] to-amber-500" />
                    
                    {/* Ticket Header */}
                    <div className="border-b border-dashed border-slate-300 pb-2 text-center">
                      <h5 className="font-extrabold text-xs uppercase text-slate-900 tracking-wide">RECIBO DE MATRÍCULA PREMIUM</h5>
                      <p className="text-[8.5px] text-slate-500 uppercase font-black tracking-wider mt-0.5">MozDrive Moz • Netek Services</p>
                    </div>

                    {/* Ticket Fields */}
                    <div className="space-y-1.5 py-1 text-[10px]">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Nº Recibo:</span>
                        <strong className="text-slate-900 uppercase">REC-MZ-2026-{donationPhone.slice(5) || '856'}{donationAmount}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Candidato ID:</span>
                        <strong className="text-slate-900">{currentUser?.id || 'ANON-CART-MZN'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Telemóvel:</span>
                        <strong className="text-slate-900">+258 {donationPhone || '856803837'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Método:</span>
                        <strong className="text-slate-900 uppercase">{paymentMethod} (Push Aut.)</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Titular do Sistema:</span>
                        <strong className="text-slate-900">Peniel Mu...ele</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Data/Hora:</span>
                        <strong className="text-slate-900">2026-06-04 12:12 UTC</strong>
                      </div>
                      <div className="flex justify-between border-t border-dashed border-slate-300 pt-1.5 font-bold">
                        <span className="text-slate-900 uppercase">Total Pago:</span>
                        <span className="text-emerald-600 text-xs font-black">{donationAmount}.00 MT</span>
                      </div>
                    </div>

                    {/* Ticket Footnote */}
                    <div className="border-t border-dashed border-slate-300 pt-2 text-center text-[7.5px] text-slate-500 leading-normal">
                      Este documento digital serve como recibo oficial de ativação no registo do MozDrive IP para as 50 aulas estruturadas e 40 exames sequenciais.
                    </div>
                  </div>

                  {/* ACTION COMBOS */}
                  <div className="w-full flex flex-col gap-2 pt-1 border-t border-white/5">
                    <button
                      onClick={() => {
                        window.print();
                      }}
                      className="w-full bg-[#1C2541]/80 hover:bg-[#1C2541] border border-white/10 text-white font-extrabold text-[10px] uppercase py-2 rounded-xl transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir / Ver Comprovante PDF</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowDonateModal(false);
                        setIsDonationDone(false); // Reset
                      }}
                      className="w-full bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black text-xs uppercase tracking-wider py-2.5 rounded-xl transition-all cursor-pointer text-center"
                    >
                      Excelente, Aceder Já!
                    </button>
                  </div>
                </div>
              )}

              {paymentPhase === 'referral' && (
                <div className="space-y-4 animate-fade-in text-sans text-xs">
                  <div className="bg-gradient-to-br from-[#00D4B2]/15 to-[#3B82F6]/5 border border-[#00D4B2]/20 p-4 rounded-2xl space-y-2">
                    <span className="text-[8.5px] bg-[#00D4B2] text-[#0B132B] font-mono rounded px-1.5 py-0.5 font-black tracking-widest uppercase">CONVITES ATIVOS & DESCONTO COCKPIT</span>
                    <h4 className="text-white font-extrabold text-sm uppercase tracking-tight flex items-center space-x-1">
                      <span>Convide Colegas ou Família</span>
                    </h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed font-sans">
                      Apoie a nossa comunidade moçambicana de condutores! Ganhe <strong className="text-[#00D4B2]">25% de desconto acumulado</strong> no pacote VIP 2026 por cada inscrição de colega ou familiar. Com 4 convidados, você tem 100% (VIP Gratuito de forma vitalícia com todas as aulas e exames de 2026)!
                    </p>
                  </div>

                  {/* PROGRESS ROAD MAP BAR */}
                  <div className="bg-black/25 border border-white/5 p-4 rounded-2xl space-y-3 font-mono">
                    <div className="flex justify-between text-[11px] items-center">
                      <span className="text-gray-400">Progresso do Desconto:</span>
                      <strong className="text-[#00D4B2] font-black text-xs">{referralsCount * 25}% de Desconto</strong>
                    </div>

                    <div className="relative w-full h-3 bg-[#0B132B] rounded-full overflow-hidden border border-white/10">
                      <div 
                        className="h-full bg-gradient-to-r from-[#00D4B2] via-cyan-400 to-blue-500 rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, referralsCount * 25)}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[8px] text-gray-500">
                      <span>0 Convidados (0%)</span>
                      <span>1 (25%)</span>
                      <span>2 (50%)</span>
                      <span>3 (75%)</span>
                      <span>4 (100% GRÁTIS!)</span>
                    </div>

                    <div className="bg-[#050B1A]/80 p-2.5 rounded-xl border border-white/5 text-[11px] space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Convidados:</span>
                        <strong className="text-white">{referralsCount} de 4 amigos</strong>
                      </div>
                      <div className="flex justify-between border-t border-white/5 pt-1 mt-1">
                        <span className="text-gray-400">Preço Atual do VIP 2026:</span>
                        <strong className="text-yellow-400 text-xs font-black">
                          {Math.max(0, 500 - (referralsCount * 125))} MZN
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* INDIVIDUAL UNIQUE INVITE CODE DESIGN */}
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-white/10 space-y-2.5">
                    <span className="text-[10px] text-[#00D4B2] font-mono uppercase tracking-wider block font-bold">Seu Código de Convite de Candidato:</span>
                    <div className="flex items-center justify-between bg-black/40 px-3.5 py-3 rounded-xl border border-white/5 font-mono">
                      <span className="text-white font-black tracking-widest text-sm select-all">
                        {currentUser ? `MOZDRIVE-INVITE-${currentUser.id.slice(-4).toUpperCase()}` : 'MOZDRIVE-INVITE-VISITANTE'}
                      </span>
                      <button
                        onClick={() => {
                          const code = currentUser ? `MOZDRIVE-INVITE-${currentUser.id.slice(-4).toUpperCase()}` : 'MOZDRIVE-INVITE-VISITANTE';
                          const message = `Olá colega! Estou a estudar para passar no Exame de Código Oficial com o aplicativo MozDrive! Baixa aqui e usa o meu código de convite para me ajudares a ganhar saldo e tu também desbloqueares aulas atualizadas para o ano letivo de 2026! Código: ${code}`;
                          navigator.clipboard.writeText(message);
                          setCopiedStatus(true);
                          setTimeout(() => setCopiedStatus(false), 2000);
                        }}
                        className="text-[10px] uppercase font-bold text-[#00D4B2] hover:text-white transition-colors cursor-pointer"
                      >
                        {copiedStatus ? 'Copiado!' : 'Copiar Mensagem'}
                      </button>
                    </div>
                  </div>

                  {/* MANUAL CODES OR SIMULATION CONTROLS */}
                  <div className="grid grid-cols-2 gap-2 pb-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (referralsCount < 4) {
                          const newCount = referralsCount + 1;
                          setReferralsCount(newCount);
                          localStorage.setItem('mozdrive_referrals', String(newCount));
                          
                          // Audible success feed
                          if ('speechSynthesis' in window) {
                            window.speechSynthesis.cancel();
                            window.speechSynthesis.speak(new SpeechSynthesisUtterance(`Sucesso! Introduziu o código de convite de um colega. Ganhou mais 25% de desconto para comprar ou ativar o pacote VIP 2026.`));
                          }
                        }
                      }}
                      className="py-2.5 bg-[#00D4B2]/15 border border-[#00D4B2]/20 hover:bg-[#00D4B2]/25 text-[#00D4B2] font-bold text-[10px] uppercase tracking-wide rounded-xl transition-all cursor-pointer text-center"
                    >
                      🗣️ Simular Convidado (+1)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setReferralsCount(0);
                        localStorage.setItem('mozdrive_referrals', '0');
                      }}
                      className="py-2.5 bg-red-400/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-bold text-[10px] uppercase tracking-wide rounded-xl transition-all cursor-pointer text-center"
                    >
                      🔄 Reiniciar Convites
                    </button>
                  </div>

                  {/* ACTIVE VIP SYSTEM IF THEY GAIN 100% OR DESIRE TO BUY WITH DISCOUNTED VALUE */}
                  <div className="pt-2 border-t border-white/5 space-y-2">
                    {referralsCount >= 4 ? (
                      <button
                        type="button"
                        onClick={async () => {
                          setPaymentPhase('processing');
                          setTimeout(async () => {
                            if (currentUser) {
                              const updatedUser = { ...currentUser, isPremium: true };
                              setCurrentUser(updatedUser);
                              localStorage.setItem('mozdrive_user', JSON.stringify(updatedUser));
                              try {
                                const { doc, updateDoc } = await import('firebase/firestore');
                                await updateDoc(doc(db, 'users', currentUser.id), { isPremium: true });
                              } catch (e) {
                                  console.warn("Firestore save fallback:", e);
                              }
                            } else {
                              localStorage.setItem('mozdrive_premium_anon', 'true');
                            }
                            setPaymentPhase('receipt');
                            setIsDonationDone(true);
                            if ('speechSynthesis' in window) {
                              window.speechSynthesis.cancel();
                              window.speechSynthesis.speak(new SpeechSynthesisUtterance("Parabéns candidato! O seu Pacote VIP 2026 Vitalício foi ativado de forma 100% gratuita através dos seus convites de família e colegas. Bons estudos!"));
                            }
                          }, 2000);
                        }}
                        className="w-full py-3 bg-gradient-to-r from-amber-500 to-[#00D4B2] text-[#0B132B] font-black text-xs uppercase tracking-wider rounded-xl transition-all active:scale-95 shadow-lg flex items-center justify-center space-x-1.5 animate-pulse"
                      >
                        <Sparkles className="w-4.5 h-4.5" />
                        <span>Ativar VIP 2026 Grátis (Desconto Completo!) 💎</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          // Change amount to discounted value
                          const discountedAmt = 500 - (referralsCount * 125);
                          setDonationAmount(discountedAmt);
                          setPaymentPhase('details');
                        }}
                        className="w-full py-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black text-xs uppercase tracking-wider rounded-xl transition-all active:scale-95 shadow-md flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        <span>Comprar c/ Desconto Atual ({500 - (referralsCount * 125)} MT) • Próximo ➜</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setPaymentPhase('details')}
                      className="w-full py-2 bg-slate-950/60 border border-white/5 hover:bg-slate-900 text-gray-400 font-bold text-[10px] uppercase rounded-xl transition-all cursor-pointer text-center"
                    >
                      Voltar ao Menu Principal
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SEQUENTIAL STUDY STEP BY STEP MODAL OVERLAY */}
      <AnimatePresence>
        {sequentialLockError && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B1A]/95 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={`border rounded-3xl p-6 max-w-sm w-full shadow-[0_20px_50px_rgba(245,158,11,0.15)] flex flex-col items-center text-center ${
                theme === 'dark' ? 'bg-[#1C2541] border-white/5' : 'bg-white text-gray-900 border-gray-200 shadow-xl'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-500 mb-4 animate-bounce shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm uppercase tracking-wide text-amber-500 mb-2">Lição Trancada! 🔒</h4>
              <p className={`text-xs leading-relaxed mb-5 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {sequentialLockError}
                <span className="block mt-2.5 text-[10px] font-mono text-gray-400">
                  O MozDrive foi estruturado para o preparar passo-a-passo. É necessário concluir o estudo ordenadamente para reter as competências recomendadas pelas autoridades reguladoras de trânsito para a sua segurança de trânsito.
                </span>
              </p>
              <button
                onClick={() => setSequentialLockError(null)}
                className="w-full bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black text-xs uppercase py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
              >
                Compreendido, Vamos Estudar!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* INFO COMPLIANCE MODAL (Sobre, Condições de Uso, Privacidade, Recolha de Dados) */}
      <AnimatePresence>
        {infoModalTab !== null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B1A]/95 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`border rounded-3xl p-6 max-w-lg w-full shadow-2xl flex flex-col relative ${
                theme === 'dark' ? 'bg-[#1C2541] border-white/5 text-white' : 'bg-white text-gray-900 border-gray-200'
              }`}
            >
              <button
                onClick={() => setInfoModalTab(null)}
                className="absolute top-4 right-4 p-1.5 bg-white/5 rounded-xl text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Tab selector */}
              <div className="flex border-b border-white/10 pb-3 mb-4 space-x-4 text-[10px] sm:text-xs font-mono font-black uppercase shrink-0">
                <button
                  onClick={() => setInfoModalTab('sobre')}
                  className={`pb-1 border-b-2 transition-all cursor-pointer ${infoModalTab === 'sobre' ? 'border-[#00D4B2] text-[#00D4B2]' : 'border-transparent text-gray-400'}`}
                >
                  Sobre Nós
                </button>
                <button
                  onClick={() => setInfoModalTab('termos')}
                  className={`pb-1 border-b-2 transition-all cursor-pointer ${infoModalTab === 'termos' ? 'border-[#00D4B2] text-[#00D4B2]' : 'border-transparent text-gray-400'}`}
                >
                  Condições de Uso
                </button>
                <button
                  onClick={() => setInfoModalTab('privacidade')}
                  className={`pb-1 border-b-2 transition-all cursor-pointer ${infoModalTab === 'privacidade' ? 'border-[#00D4B2] text-[#00D4B2]' : 'border-transparent text-gray-400'}`}
                >
                  Privacidade & Recolha
                </button>
              </div>

              {/* Contents scroll area */}
              <div className="max-h-[350px] overflow-y-auto pr-1 text-xs leading-relaxed space-y-3 font-sans">
                {infoModalTab === 'sobre' && (
                  <>
                    <h5 className="font-extrabold text-[#00D4B2] uppercase tracking-wide">Preparação Completa com o MozDrive Moz</h5>
                    <p>
                      Nós preparamos o aluno de forma integral para o exame de condução oficial, realizamos campanhas estruturadas para reciclagem de motoristas, direção defensiva, legislação rodoviária de Moçambique de ponta e desenvolvimento cívico.
                    </p>
                    <p>
                      O MozDrive Moz é o cockpit educacional digital pioneiro no país, focado na prevenção ativa de acidentes rodoviários e no domínio conceitual rigoroso das regras de trânsito em Moçambique.
                    </p>
                  </>
                )}

                {infoModalTab === 'termos' && (
                  <>
                    <h5 className="font-extrabold text-[#00D4B2] uppercase tracking-wide">Condições Gerais de Utilização</h5>
                    <p>
                      1. O utilizador do MozDrive Moz concorda que todas as simulações, simulados de exames teóricos e áudios de suporte do cockpit destinam-se estritamente ao aprimoramento didático e pedagógico pessoal.
                    </p>
                    <p>
                      2. Nosso compromisso é de plantão permanente na disponibilização de dados atualizados da legislação de trânsito. Contudo, as validações e testes formais finais competem exclusivamente às autoridades nacionais regulamentadoras oficiais.
                    </p>
                    <p>
                      3. Os códigos VIP promocionais ou adquiridos por apoio são de caráter pessoal e intransmissível para uso exclusivo no respetivo dispositivo cadastrado.
                    </p>
                  </>
                )}

                {infoModalTab === 'privacidade' && (
                  <>
                    <h5 className="font-extrabold text-[#00D4B2] uppercase tracking-wide">Direito à Privacidade & Recolha de Dados Mínima</h5>
                    <p>
                      Em conformidade estrita com as leis de privacidade, garantimos transparência total acerca das informações registadas:
                    </p>
                    <ul className="list-disc pl-4 space-y-2">
                      <li>
                        <strong>Recolha de Dados</strong>: Registamos e processamos apenas dados necessários para acompanhar o progresso estudantil do utilizador, tais como pontuação média nos simulador de exames, lições lidas no cockpit de estudo e nome/WhatsApp fornecidos opcionalmente no registo.
                      </li>
                      <li>
                        <strong>Censura e Proteção contra Terceiros</strong>: Todos os dados sensíveis como números de telemóvel e correio eletrónico (emails) são guardados de forma altamente restrita e integralmente censurados (como am***@gma**.com) para salvaguarda total de privacidade perante terceiros e visualizações externas. No banco de dados, os acessos são geridos por ID restrito.
                      </li>
                      <li>
                        <strong>Exclusão de Dados</strong>: O utilizador pode solicitar a revogação de dados locais ou redefinição total dos registos de progresso acedendo às definições de perfil a qualquer momento.
                      </li>
                    </ul>
                  </>
                )}
              </div>

              <button
                onClick={() => setInfoModalTab(null)}
                className="w-full mt-5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black text-xs uppercase py-2.5 rounded-xl transition-all shadow-md cursor-pointer shrink-0"
              >
                Voltar ao Cockpit
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic system broadcast tickers */}
      {broadcastMessage && broadcastMessage.active && (
        <div className={`w-full py-2.5 px-6 border-b z-40 relative font-mono text-xs text-center font-extrabold ${
          broadcastMessage.type === 'danger'
            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-md'
            : broadcastMessage.type === 'warn'
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-md'
              : broadcastMessage.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-md'
                : 'bg-cyan-500/10 text-[#00D4B2] border-cyan-500/20 shadow-md'
        }`}>
          <div className="max-w-7xl mx-auto flex items-center justify-center space-x-2 animate-pulse">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span className="uppercase tracking-wider">MENSAGEM: {broadcastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Fixed Sticky Header Wrapper */}
      <div className={`fixed top-0 left-0 right-0 z-45 w-full backdrop-blur-md border-b transition-all duration-300 ${
        scrolled
          ? theme === 'dark' 
            ? 'bg-[#0B132B]/95 border-white/10 shadow-lg' 
            : 'bg-white/95 border-gray-200 shadow-md'
          : theme === 'dark'
            ? 'bg-[#0B132B]/90 border-white/5' 
            : 'bg-[#F4F6F9]/90 border-gray-200/50'
      }`}>
        <header className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => setActiveTab('transit')}>
            <MozDriveLogo size={42} animated={true} />
            <div>
              <h1 className="text-white font-black tracking-tight text-xs sm:text-sm uppercase leading-none">
                MOZDRIVE MZ
              </h1>
              <span className="text-[9px] text-[#00D4B2] font-black tracking-widest uppercase font-mono leading-none block mt-0.5">
                PAINEL INSTRUTOR COCKPIT
              </span>
            </div>
          </div>

          {/* Desktop Controls */}
          <div className="hidden lg:flex items-center space-x-4">
            
            {/* Day/Night Theme toggler button */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-1.5 px-3 rounded-xl transition-all border text-xs font-mono font-bold uppercase cursor-pointer flex items-center space-x-1.5 ${
                theme === 'dark'
                  ? 'bg-white/5 border-white/10 text-yellow-400 hover:bg-white/10'
                  : 'bg-white border-gray-200 text-[#1C2541] hover:bg-gray-100 shadow-sm'
              }`}
              title={theme === 'dark' ? 'Mudar para Modo Diurno (Estudos à Luz)' : 'Mudar para Modo Noturno'}
            >
              <span>{theme === 'dark' ? '☀️ DIURNO' : '🌙 NOTURNO'}</span>
            </button>

            {/* Language selection dropdown */}
            <div className="relative">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as any)}
                className="bg-[#0B132B] text-xs text-gray-300 py-1.5 px-2.5 rounded border border-gray-700 focus:outline-none focus:border-[#00D4B2]"
              >
                <option value="pt">🇵🇹 Português (PT)</option>
                <option value="vm">🇲🇿 Emakhuwa (VM)</option>
                <option value="ch">🇲🇿 Changana (CH)</option>
              </select>
            </div>

            {/* Guest badge with attempt count indicators */}
            {currentUser ? (
              <div 
                onClick={() => setActiveTab('profile')}
                className="flex items-center space-x-3.5 bg-[#0B132B] px-3 py-1.5 rounded-lg border border-[#00D4B2]/30 text-xs cursor-pointer hover:bg-[#0B132B]/80 transition-all select-none"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#00D4B2]" />
                <span className="text-white font-medium">{t.welcome} <strong className="text-[#00D4B2]">{currentUser.name}</strong></span>
                <span className="text-[10px] bg-cyan-950 px-2 py-0.5 rounded text-gray-400 font-mono font-bold uppercase tracking-widest">{currentUser.role}</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleLogout(); }} 
                  className="text-red-400 hover:text-white transition-colors cursor-pointer pl-1.5"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3 bg-[#0B132B]/70 px-3 py-1.5 rounded-lg border border-yellow-500/30 text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 animate-pulse" />
                <span className="text-gray-300 font-medium">Modo Visitante</span>
                <span className="h-4 w-px bg-gray-700" />
                <span className="text-gray-400 mr-1.5">Tentativas: 📚<strong className="text-white font-mono">{remainingLessons}</strong> / 📝<strong className="text-white font-mono">{remainingExams}</strong></span>
                <div className="flex items-center space-x-1 border-l border-white/10 pl-2">
                  <button
                    onClick={() => setConversionTrigger('manual')}
                    className="bg-transparent hover:text-white text-gray-400 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider cursor-pointer font-mono"
                  >
                    Entrar
                  </button>
                  <button
                    onClick={() => setConversionTrigger('manual')}
                    className="bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] text-[10px] font-black px-2.5 py-1 rounded uppercase tracking-wider cursor-pointer font-mono"
                  >
                    Registar-se
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Mobile controls bar */}
          <div className="lg:hidden flex items-center space-x-3">
            
            {/* Theme Switcher for Mobile */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-1.5 rounded-lg border text-[10px] font-bold cursor-pointer ${
                theme === 'dark'
                  ? 'bg-white/5 border-white/10 text-yellow-400'
                  : 'bg-white border-gray-200 text-[#1C2541]'
              }`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>

            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value as any)}
              className="bg-[#0B132B] text-[10px] text-gray-300 p-1.5 rounded border border-gray-700"
            >
              <option value="pt">PT</option>
              <option value="vm">VM</option>
              <option value="ch">CH</option>
            </select>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1 p-2 rounded text-white bg-[#0B132B] hover:bg-[#1C2541]/80 border border-gray-700 shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile nav menu drop drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden fixed top-[74px] left-0 right-0 z-40 bg-[#1C2541]/95 backdrop-blur-md border-b border-[#00D4B2]/30 flex flex-col p-4 space-y-3 shadow-2xl overflow-hidden font-sans"
          >
            {currentUser ? (
              <div 
                onClick={() => {
                  setActiveTab('profile');
                  setMobileMenuOpen(false);
                }}
                className="flex flex-col space-y-1 bg-[#0B132B] p-2.5 rounded-lg border border-[#00D4B2]/20 cursor-pointer hover:bg-[#0B132B]/80"
              >
                <span className="text-xs text-white">Logado como: <strong>{currentUser.name}</strong></span>
                <span className="text-[10px] text-gray-400">Credencial: {currentUser.id}</span>
                <div className="flex items-center space-x-1.5 text-xs text-amber-400 mt-1 font-mono">
                  <Flame className={`w-3.5 h-3.5 ${studyStreak > 0 ? 'text-amber-500 fill-amber-500 animate-pulse' : 'text-gray-500'}`} />
                  <span>Sequência Diária: <strong className="text-white bg-amber-500/20 px-1.5 py-0.5 rounded ml-0.5">{studyStreak} {studyStreak === 1 ? 'dia' : 'dias'}</strong></span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleLogout(); }} 
                  className="text-left text-xs text-red-400 font-bold pt-2.5 flex items-center space-x-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair da Sessão</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2 bg-[#0B132B] p-3 rounded-xl border border-yellow-500/20 text-xs">
                <div className="flex items-center justify-between text-gray-300">
                  <span className="text-[#00D4B2] font-semibold">Modo Visitante Activo</span>
                  <span>📚{remainingLessons} / 📝{remainingExams}</span>
                </div>
                <div className="flex items-center space-x-1.5 text-[11px] text-amber-400 font-mono py-1 border-t border-dashed border-white/5 mt-0.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500 animate-pulse" />
                  <span>Sua Sequência: <strong>{studyStreak} {studyStreak === 1 ? 'dia' : 'dias'}</strong></span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setConversionTrigger('manual');
                    }}
                    className="bg-[#1C2541] text-white border border-white/5 font-extrabold py-2 rounded text-center uppercase text-[10px] tracking-wider"
                  >
                    Entrar
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setConversionTrigger('manual');
                    }}
                    className="bg-[#00D4B2] text-[#0B132B] font-extrabold py-2 rounded text-center uppercase text-[10px] tracking-wider"
                  >
                    Registar-se
                  </button>
                </div>
              </div>
            )}

            {/* Mobile Workspace Toggle */}
            <div className="flex bg-[#0B132B] p-1 rounded-xl border border-white/5 space-x-1">
              <button
                onClick={() => {
                  setWorkspaceMode('student');
                  setActiveTab('lessons');
                }}
                className={`flex-1 py-2 text-center rounded-lg text-[9px] font-extrabold uppercase tracking-wider ${
                  workspaceMode === 'student' ? 'bg-[#00D4B2] text-[#0B132B]' : 'text-gray-400'
                }`}
              >
                Candidato
              </button>
              <button
                onClick={() => {
                  setWorkspaceMode('instructor');
                  if (currentUser?.role === 'admin') {
                    setActiveTab('admin');
                  } else {
                    setActiveTab('speed');
                  }
                }}
                className={`flex-1 py-2 text-center rounded-lg text-[9px] font-extrabold uppercase tracking-wider ${
                  workspaceMode === 'instructor' ? 'bg-amber-500 text-[#0B132B]' : 'text-gray-400'
                }`}
              >
                Professor
              </button>
            </div>

            {/* Mobile License Class Selection */}
            <div className="flex space-x-1 pr-1">
              <span className="text-[9px] text-gray-400 uppercase tracking-widest self-center shrink-0">Carta:</span>
              <div className="flex-1 grid grid-cols-3 gap-1 bg-[#0B132B]/60 p-0.5 rounded-lg border border-white/5">
                {(['B', 'C', 'D'] as const).map((cat) => {
                  const isActive = learnerProfileClass === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setLearnerProfileClass(cat);
                        localStorage.setItem('mozdrive_learner_profile', cat);
                      }}
                      className={`py-1 text-center font-black text-[9px] rounded ${
                        isActive ? 'bg-[#00D4B2] text-[#0B132B]' : 'text-gray-500'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-[1px] bg-white/5 my-1" />

            {/* Mobile Active Links */}
            {(workspaceMode === 'student'
              ? (currentUser && ['escola', 'instrutor', 'examinador'].includes(currentUser.role)
                  ? (['role_dashboard', 'lessons', 'exams', 'legislation', 'transit', 'netek_ai', 'profile'] as const)
                  : (['lessons', 'exams', 'legislation', 'transit', 'netek_ai', 'profile'] as const))
              : (['admin', 'speed', 'radar', 'sobriety', 'wallet'] as const)
            )
              .filter((tab) => tab !== 'admin' || currentUser?.role === 'admin')
              .map((tab) => {
              const isActive = activeTab === tab;
              const term = t[tab as keyof typeof t] || tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left p-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                    isActive 
                      ? 'bg-[#00D4B2] text-[#0B132B] font-black' 
                      : 'hover:bg-[#0B132B]/50 text-gray-300'
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container Content */}
      <main className="w-full max-w-7xl mx-auto flex-1 px-4 pt-24 pb-24 lg:pt-26 lg:pb-6 z-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Standard Navigation Rails & Statistics (Dashboard Principal) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          
          {/* Workspace Mode toggler card: Student vs Instructor */}
          <div className={`p-1.5 rounded-2xl flex border transition-all duration-300 ${
            theme === 'dark' ? 'bg-[#0B132B]/85 border-white/5 shadow-xl' : 'bg-gray-100 border-gray-200 shadow-md'
          }`}>
            <button
              onClick={() => {
                setWorkspaceMode('student');
                setActiveTab('lessons');
              }}
              className={`flex-1 py-2.5 px-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider text-center transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                workspaceMode === 'student'
                  ? 'bg-[#00D4B2] text-[#0B132B] font-black shadow-sm'
                  : theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Estudar (Estudante)</span>
            </button>
            <button
              onClick={() => {
                setWorkspaceMode('instructor');
                if (currentUser?.role === 'admin') {
                  setActiveTab('admin');
                } else {
                  setActiveTab('speed');
                }
              }}
              className={`flex-1 py-2.5 px-2 rounded-xl text-[10px] font-extrabold uppercase tracking-wider text-center transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
                workspaceMode === 'instructor'
                  ? 'bg-amber-500 text-[#0B132B] font-black shadow-sm'
                  : theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/5' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Controle (Professor)</span>
            </button>
          </div>

          {/* New 3 dynamic license options toggler: Categoria de Condução */}
          <div className={`rounded-3xl p-5 border transition-all duration-300 flex flex-col space-y-3 ${
            theme === 'dark' ? 'frosted-glass border-white/5' : 'bg-white border text-gray-900 border-gray-200 shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
          }`}>
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-[#00D4B2]/10 flex items-center justify-center text-[#00D4B2]">
                <Compass className="w-4 h-4" />
              </div>
              <span className={`text-[10px] font-extrabold uppercase tracking-wider font-sans ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Categoria da Carta</span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 bg-black/25 rounded-xl border border-white/5">
              {(['B', 'C', 'D'] as const).map((cat) => {
                const isActive = learnerProfileClass === cat;
                const label = cat === 'B' ? 'Ligeiros' : cat === 'C' ? 'Pesados' : 'Públicos';
                
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setLearnerProfileClass(cat);
                      localStorage.setItem('mozdrive_learner_profile', cat);
                      if (soundEnabled && 'speechSynthesis' in window) {
                        const classSpoken = cat === 'B' ? 'Ligeiros de Categoria B' : cat === 'C' ? 'Pesados de Carga Categoria C' : 'Serviços Públicos de Categoria D';
                        window.speechSynthesis.cancel();
                        window.speechSynthesis.speak(new SpeechSynthesisUtterance(`Perfil alterado para ${classSpoken}`));
                      }
                    }}
                    className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col items-center justify-center border ${
                      isActive
                        ? 'bg-[#00D4B2]/15 border-[#00D4B2]/45 text-[#00D4B2] font-black'
                        : 'border-transparent text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="text-xs font-black font-sans leading-none">{cat}</span>
                    <span className="text-[7.5px] font-bold opacity-80 mt-1 uppercase leading-none">{label}</span>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-gray-400 leading-normal leading-relaxed font-sans">
              {learnerProfileClass === 'B' && "Focado em automóveis ligeiros (Classe B). Limite de 60km/h nas vilas e cidades de Moçambique."}
              {learnerProfileClass === 'C' && "Pesados de mercadorias (Classe C). Simulador de travagem calcula inércia e massa adicionais (+60%)."}
              {learnerProfileClass === 'D' && "Serviço público, autocarros e táxis colectivos (Classe D/E). Activa tolerância zero ao álcool."}
            </p>
          </div>

          {/* Dashboard Premium Circular Progress & Stats Box with Frosted Glass */}
          <div className={`rounded-3xl p-6 flex flex-col items-center border transition-all duration-300 ${
            theme === 'dark' ? 'frosted-glass border-white/5' : 'bg-white border text-gray-900 border-gray-200 shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
          }`}>
            <h3 className={`text-[10px] font-extrabold uppercase tracking-wider mb-4 text-center font-sans ${theme === 'dark' ? 'text-[#00D4B2]' : 'text-[#1C2541]'}`}>Progresso de Estudo</h3>
            
            {/* Gradient Circular Progress Dial */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r="52"
                  stroke={theme === 'dark' ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"}
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="72"
                  cy="72"
                  r="52"
                  stroke="url(#progressGrad)"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - globalCompletion)}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#00D4B2" />
                    <stop offset="100%" stopColor="#3B82F6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center select-none">
                <span className={`text-3xl font-black font-sans tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{Math.round(globalCompletion * 100)}%</span>
                <span className="text-[9px] text-[#00D4B2] font-sans uppercase tracking-widest font-black">Geral</span>
              </div>
            </div>

            {/* Complete ratios list */}
            <div className={`w-full border-t mt-5 pt-4 space-y-2.5 text-xs ${theme === 'dark' ? 'border-white/10 text-white/80' : 'border-gray-100 text-gray-700'}`}>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">📚 Aulas Concluídas:</span>
                <span className={`font-sans font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{lessonsCompleted.length} / 50</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400">📝 Simuladores Passados:</span>
                <span className={`font-sans font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-950'}`}>{examsPassed.length} / 40</span>
              </div>
              <div className={`flex justify-between items-center border-t border-dashed pt-2 ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'}`}>
                <span className="text-gray-400 flex items-center space-x-1">
                  <Flame className={`w-3.5 h-3.5 ${studyStreak > 0 ? 'text-amber-500 fill-amber-500 animate-pulse' : 'text-gray-400'}`} />
                  <span>Sequência Diária:</span>
                </span>
                <span className={`font-sans font-bold ${
                  studyStreak > 0 
                    ? (theme === 'dark' ? 'text-amber-400' : 'text-amber-600 font-extrabold') 
                    : 'text-gray-500'
                }`}>
                  {studyStreak} {studyStreak === 1 ? 'dia' : 'dias'}
                </span>
              </div>
              <div className={`flex justify-between items-center border-t pt-2 text-[10px] font-sans ${theme === 'dark' ? 'border-white/5 text-gray-500' : 'border-gray-100 text-gray-500'}`}>
                <span>REQUISITO EXAME OFICIAL:</span>
                <span className="text-[#00D4B2] font-black uppercase">100% APTO</span>
              </div>

              {/* Optional Push notifications option integrated here */}
              <div className={`border-t pt-3 mt-1 w-full space-y-2 ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'}`}>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-400 flex items-center space-x-1.5 font-bold uppercase tracking-wider text-[10px]">
                    <Radio className={`w-3.5 h-3.5 shrink-0 ${isPushEnabled ? 'text-[#00D4B2] animate-pulse' : 'text-gray-500'}`} />
                    <span>Lembrete de Estudo</span>
                  </span>
                  <button
                    onClick={toggleDailyNotifications}
                    id="btn-toggle-daily-notif"
                    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isPushEnabled ? 'bg-[#00D4B2]' : theme === 'dark' ? 'bg-slate-800' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        isPushEnabled ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                
                {isPushEnabled && (
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-wider font-sans font-bold text-emerald-400 bg-emerald-500/5 py-1 px-1.5 rounded border border-emerald-500/10 animate-fade-in">
                    <span>🔔 Notificações Diárias Ativas</span>
                    <button 
                      onClick={() => {
                        triggerHaptic('tap');
                        showPushToast(
                          "Ótimo! Você receberá lembretes diários para manter a sua sequência de estudos ativa e passar no exame!",
                          "Lembrete Diário de Estudos",
                          "success"
                        );
                      }}
                      id="btn-test-notif"
                      className="hover:underline hover:text-emerald-300 font-extrabold cursor-pointer shrink-0 text-white bg-[#00D4B2]/20 hover:bg-[#00D4B2]/35 px-1.5 py-0.5 rounded text-[8px] transition-all"
                    >
                      Testar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Left Rail Sidebar list filtered dynamically by active Workspace Mode */}
          <nav className="hidden lg:flex flex-col frosted-glass rounded-2xl p-4.5 space-y-1.5 animate-fade-in">
            <span className="text-[9px] text-gray-500 tracking-wider font-sans px-3 mb-2 uppercase font-extrabold">
              {workspaceMode === 'student' ? 'Módulos de Estudo' : 'Módulos de Gerência'}
            </span>
            {(workspaceMode === 'student'
              ? (currentUser && ['escola', 'instrutor', 'examinador'].includes(currentUser.role)
                  ? (['role_dashboard', 'lessons', 'exams', 'legislation', 'transit', 'netek_ai', 'profile'] as const)
                  : (['lessons', 'exams', 'legislation', 'transit', 'netek_ai', 'profile'] as const))
              : (['admin', 'speed', 'radar', 'sobriety', 'wallet'] as const)
            )
              .filter((tab) => tab !== 'admin' || currentUser?.role === 'admin')
              .map((tab) => {
              const isActive = activeTab === tab;
              const term = t[tab as keyof typeof t] || tab;
              
              // Map icons statically
              const iconsMock = {
                role_dashboard: GraduationCap,
                transit: ShieldAlert,
                netek_ai: Bot,
                lessons: BookOpen,
                exams: Award,
                legislation: BookOpen,
                radar: Radio,
                wallet: CreditCard,
                sobriety: Heart,
                speed: Gauge,
                profile: UserIcon,
                admin: Settings
              };
              
              const TabIcon = iconsMock[tab as keyof typeof iconsMock] || GraduationCap;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all text-xs font-semibold tracking-wide uppercase cursor-pointer ${
                    isActive
                      ? 'frosted-tab-active text-white font-extrabold shadow-[0_4px_12px_rgba(0,0,0,0.15)] bg-white/10'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <TabIcon className="w-4 h-4 text-[#00D4B2]" />
                  <span>{term}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Side / Middle Viewport area */}
        <section className="lg:col-span-9 space-y-6">
          
          {/* Persistent Dica do Dia & Offline Status Console Banner */}
          <div className="frosted-glass rounded-2xl border border-white/5 p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
            {/* Left Box: Tip container */}
            <div className="flex items-start space-x-3.5 w-full md:w-auto flex-1">
              <div className="p-2 sm:p-2.5 bg-[#00D4B2]/10 rounded-xl border border-[#00D4B2]/20 text-[#00D4B2] shrink-0 mt-0.5 animate-pulse">
                <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-[#00D4B2]" />
              </div>
              <div className="space-y-1 text-left flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black text-[#00D4B2] uppercase tracking-wider font-mono">
                    💡 DICA DO CÓDIGO DA ESTRADA
                  </span>
                  <span className="text-[8px] bg-cyan-950/80 text-[#00D4B2] px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-widest border border-cyan-800/20">
                    {MOZ_HIGHWAY_CODE_TIPS[tipIndex].category}
                  </span>
                  <span className="text-[8px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded font-mono font-bold">
                    {MOZ_HIGHWAY_CODE_TIPS[tipIndex].article}
                  </span>
                </div>
                <h4 className="text-white text-xs font-bold font-sans">
                  {MOZ_HIGHWAY_CODE_TIPS[tipIndex].title}
                </h4>
                <p className="text-gray-300 text-[10.5px] leading-relaxed select-text font-medium font-sans">
                  {MOZ_HIGHWAY_CODE_TIPS[tipIndex].description}
                </p>
                <button
                  type="button"
                  onClick={handleRotateTip}
                  className="text-[9.5px] text-gray-400 hover:text-[#00D4B2] hover:bg-[#00D4B2]/10 px-2 py-0.5 rounded border border-white/5 font-bold transition-all mt-1 cursor-pointer inline-flex items-center space-x-1 font-mono"
                >
                  <span>🔄 Próxima Dica (Gira em 24h)</span>
                </button>
              </div>
            </div>

            {/* Right Box: Offline detector & manual toggle switch */}
            <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 border-white/5 pt-3 md:pt-0 w-full md:w-auto shrink-0 md:pl-4 md:border-l space-x-4 md:space-x-0 md:space-y-2.5">
              <div className="flex items-center space-x-2">
                <span className="relative flex h-2 w-2">
                  {isOfflineMode ? (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  ) : (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D4B2] opacity-75"></span>
                  )}
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isOfflineMode ? 'bg-amber-400' : 'bg-[#00D4B2]'}`}></span>
                </span>
                
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${isOfflineMode ? 'text-amber-400' : 'text-[#00D4B2]'}`}>
                  {isOfflineMode ? 'Offline Ativo' : 'Online Ativo'}
                </span>
              </div>

              <div className="text-[9px] text-gray-400 font-mono text-left md:text-right hidden sm:block max-w-[170px] leading-tight">
                {isOfflineMode 
                  ? "Estudo off-grid habilitado! Todas as 50 aulas & simulados funcionam sem dados de internet."
                  : "Sincronizado na nuvem. Alternar para simular sem internet."}
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextVal = !localStorage.getItem('mozdrive_forced_offline') || localStorage.getItem('mozdrive_forced_offline') === 'false';
                  localStorage.setItem('mozdrive_forced_offline', String(nextVal));
                  setIsOfflineMode(nextVal || !navigator.onLine);
                  playExamChime('select');
                  if (vibrationEnabled && 'vibrate' in navigator) {
                    navigator.vibrate(nextVal ? [100, 50, 100] : 60);
                  }
                }}
                className={`py-1 px-2.5 rounded-lg border text-[9px] font-black tracking-wide transition-all uppercase cursor-pointer font-mono flex items-center space-x-1 ${
                  isOfflineMode
                    ? 'bg-amber-400/10 border-amber-400 text-amber-400 hover:bg-amber-400/20'
                    : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
                title={isOfflineMode ? "Desligar teste de modo offline" : "Forçar simulação de modo offline"}
              >
                {isOfflineMode ? <WifiOff className="w-3 h-3 shrink-0" /> : <Wifi className="w-3 h-3 shrink-0" />}
                <span>{isOfflineMode ? 'Conectar Via 4G/Wifi' : 'Forçar Modo Offline'}</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
            >
              
              {/* Tab 1: LESSONS BLOCK */}
              {activeTab === 'lessons' && (
                <div className="space-y-6">
                  {/* Dashboard Header Banner with instructions */}
                  <div className="frosted-glass rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden">
                    <div className="absolute top-[-30px] right-[-30px] w-48 h-48 bg-[#00D4B2]/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="space-y-2 max-w-xl">
                      <div className="inline-flex items-center space-x-2 bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/20 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider">
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Módulo Teórico Oficial de Código</span>
                      </div>
                      <h2 className="text-white text-xl font-black uppercase tracking-tight leading-tight">Plataforma de Aulas Teóricas de Código</h2>
                      <p className="text-xs text-gray-400">
                        Navegue pelas 50 lições didáticas divididas por tópicos essenciais. <strong className="text-white">Clique sobre qualquer aula</strong> para abrir a Sala de Estudos Imersiva em Pop-up com ilustrações reais de Moçambique, leitor por voz em tempo real e testes rápidos interactivos.
                      </p>
                    </div>
                    <div className="shrink-0 bg-[#0B132B]/60 p-4 border border-white/5 rounded-2xl text-center min-w-[150px]">
                      <div className="text-2xl font-black text-[#00D4B2] font-mono">{lessonsCompleted.length}/50</div>
                      <span className="text-[9px] text-gray-500 font-mono uppercase tracking-wider block mt-1">Aulas Concluídas</span>
                      <div className="w-full bg-[#1C2541] h-1.5 rounded-full mt-2 overflow-hidden">
                        <div className="bg-[#00D4B2] h-full transition-all duration-500" style={{ width: `${(lessonsCompleted.length / 50) * 100}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Cockpit de Ferramentas Digitais e Acessibilidade */}
                  <div className="bg-[#0B132B]/50 border border-white/5 p-4 rounded-3xl space-y-3">
                    <span className="text-[10px] text-[#00D4B2] font-mono tracking-widest uppercase block font-black">
                      Cockpit de Ferramentas Digitais
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {[
                        { tab: 'netek_ai', name: 'Assistente IA', icon: Bot, color: 'text-[#00D4B2] bg-[#00D4B2]/5 border-[#00D4B2]/10 hover:border-[#00D4B2]/20' },
                        { tab: 'legislation', name: 'Código Estrada', icon: BookOpen, color: 'text-indigo-400 bg-indigo-500/5 border-indigo-500/10 hover:border-indigo-500/20' },
                        { tab: 'radar', name: 'Radar Cívico', icon: Radio, color: 'text-rose-400 bg-rose-500/5 border-rose-500/10 hover:border-rose-500/20' },
                        { tab: 'sobriety', name: 'Bafómetro Sim', icon: Heart, color: 'text-amber-400 bg-amber-500/5 border-amber-500/10 hover:border-amber-500/20' },
                        { tab: 'speed', name: 'Velocidade', icon: Gauge, color: 'text-cyan-400 bg-cyan-500/5 border-cyan-500/10 hover:border-cyan-500/20' },
                        { tab: 'wallet', name: 'Carteira Doc', icon: CreditCard, color: 'text-emerald-400 bg-emerald-500/5 border-emerald-500/10 hover:border-emerald-500/20' }
                      ].map((item) => {
                        const isActive = activeTab === item.tab;
                        return (
                          <button
                            key={item.tab}
                            onClick={() => {
                              setActiveTab(item.tab as any);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center border transition-all cursor-pointer hover:scale-[1.02] ${
                              item.color
                            } ${isActive ? 'ring-2 ring-[#00D4B2] border-[#00D4B2]/50' : ''}`}
                          >
                            <item.icon className="w-5 h-5 shrink-0 mb-1" />
                            <span className="text-[10px] font-bold tracking-tight text-white leading-tight line-clamp-1">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Horizontal Categories Filter Track */}
                  <div className="overflow-x-auto pb-2 scrollbar-none flex items-center space-x-2">
                    {[
                      'Todos',
                      'Regras de Trânsito',
                      'Sinalização de Trânsito',
                      'Prioridades de Passagem',
                      'Velocidades e Ultrapassagens',
                      'Mecânica Básica e Segurança',
                      'Condução Defensiva',
                      'Infracções e Coimas'
                    ].map((cat) => {
                      const isSelected = selectedCategory === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                            isSelected
                              ? 'bg-[#00D4B2] text-[#0B132B] border-[#00D4B2] font-black shadow-md'
                              : 'bg-white/5 border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {/* Complete 50 Lessons interactive grid */}
                  <div className="frosted-glass rounded-3xl p-6.5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono text-white/90">
                        {selectedCategory === 'Todos' ? 'Matriz Completa de Ensino' : `Aulas sobre "${selectedCategory}"`}
                      </h3>
                      <span className="text-[10px] text-gray-500 font-mono">
                        Exibindo {lessonsList.filter(l => selectedCategory === 'Todos' || l.category === selectedCategory).length} de 50 Aulas
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[600px] overflow-y-auto pr-2">
                      {lessonsList
                        .filter((lesson) => selectedCategory === 'Todos' || lesson.category === selectedCategory)
                        .map((lesson) => {
                          const isStudied = lessonsCompleted.includes(lesson.id);
                          const isSequentiallyLocked = lesson.id > 1 && !lessonsCompleted.includes(lesson.id - 1);
                          const isFreeLimitLocked = !isPremiumUser && lessonsCompleted.length >= 3 && !isStudied;

                          return (
                            <div
                              key={lesson.id}
                              onClick={() => handleViewLesson(lesson)}
                              className={`rounded-2xl border transition-all cursor-pointer flex flex-col overflow-hidden group/card ${
                                isSequentiallyLocked
                                  ? 'bg-[#050B1A]/80 border-slate-900 opacity-40 hover:opacity-50 hover:border-slate-800'
                                  : isFreeLimitLocked
                                    ? 'bg-gradient-to-br from-amber-500/5 to-transparent border-amber-500/20 hover:border-amber-500/50 hover:scale-[1.01]'
                                    : 'bg-[#1C2541]/40 border-white/5 hover:border-[#00D4B2]/40 hover:bg-white/10 hover:scale-[1.01]'
                              }`}
                            >
                              {/* Card Image Thumbnail */}
                              <div className="relative h-28 w-full overflow-hidden bg-[#0B132B]">
                                {lesson.imageUrl ? (
                                  <img
                                    src={lesson.imageUrl}
                                    alt={lesson.title}
                                    referrerPolicy="no-referrer"
                                    className={`w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110 ${
                                      isSequentiallyLocked ? 'grayscale opacity-30' : ''
                                    }`}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-600 bg-[#0B132B]">
                                    <GraduationCap className="w-8 h-8 opacity-30" />
                                  </div>
                                )}
                                
                                <div className="absolute inset-0 bg-gradient-to-t from-[#1C2541] via-transparent to-black/55" />

                                <div className="absolute top-2.5 left-2.5 z-10">
                                  <span className="text-[9px] bg-black/60 backdrop-blur-md text-gray-300 px-2 py-0.5 rounded-md font-bold font-mono tracking-wide uppercase">
                                    #AULA {lesson.id}
                                  </span>
                                </div>

                                <div className="absolute top-2.5 right-2.5 z-10">
                                  {isSequentiallyLocked ? (
                                    <span className="text-[9px] bg-slate-900/95 text-slate-400 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1.5 backdrop-blur-sm border border-white/5">
                                      <Lock className="w-2.5 h-2.5 shrink-0" />
                                      <span>Bloqueada</span>
                                    </span>
                                  ) : isFreeLimitLocked ? (
                                    <span className="text-[9px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded font-black uppercase animate-pulse">
                                      💎 PREMIUM
                                    </span>
                                  ) : (
                                    <span className="text-[9px] bg-emerald-500/80 text-white px-2 py-0.5 rounded font-extrabold uppercase">
                                      Livre
                                    </span>
                                  )}
                                </div>

                                <div className="absolute bottom-2 left-2.5 z-10">
                                  <span className="text-[8px] bg-[#00D4B2]/15 backdrop-blur-md text-[#00D4B2] border border-[#00D4B2]/30 px-2 py-0.5 rounded-md font-black uppercase tracking-wider font-mono">
                                    {lesson.category}
                                  </span>
                                </div>
                              </div>

                              {/* Card Body content */}
                              <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                                <h4 className={`font-bold text-xs leading-snug line-clamp-2 uppercase tracking-wide group-hover/card:text-[#00D4B2] transition-colors ${
                                  isSequentiallyLocked ? 'text-gray-500' : 'text-white'
                                }`}>
                                  {lesson.title}
                                </h4>

                                <div className="flex justify-between items-center border-t border-white/5 pt-2 mt-auto">
                                  {isSequentiallyLocked ? (
                                    <span className="text-gray-600 text-[9px] font-mono">Requer Aula #{lesson.id - 1}</span>
                                  ) : isStudied ? (
                                    <span className="text-[#00D4B2] text-[10px] font-bold flex items-center space-x-1">
                                      <CheckCircle className="w-3.5 h-3.5 text-[#00D4B2] shrink-0" />
                                      <span>Concluído</span>
                                    </span>
                                  ) : isFreeLimitLocked ? (
                                    <span className="text-amber-500 text-[10px] font-bold font-mono">Upgrade Requerido</span>
                                  ) : (
                                    <span className="text-gray-400 text-[10px] font-semibold flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#00D4B2] animate-pulse" />
                                      <span>Pendente</span>
                                    </span>
                                  )}
                                  
                                  {!isSequentiallyLocked && (
                                    <span className="text-[9px] text-[#00D4B2]/90 font-mono uppercase font-black hover:text-[#00D4B2] transition-all flex items-center gap-0.5">
                                      <span>Estudar</span>
                                      <span>➔</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: EXAM QUIZ SIMULATOR BLOCK */}
              {activeTab === 'exams' && (
                <div className="space-y-6">
                  {!isExamRoomUnlocked ? (
                    <div className="frosted-glass rounded-3xl p-6.5 md:p-8 space-y-6 max-w-2xl mx-auto animate-fade-in text-left">
                      <div className="text-center space-y-2.5 border-b border-white/10 pb-5">
                        <div className="inline-flex items-center space-x-2 bg-amber-500/10 text-amber-500 border border-amber-500/25 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider">
                          <Landmark className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                          <span>SISTEMA DE SIMULADOS • Centro de Exames de Trânsito Moz</span>
                        </div>
                        <h2 className="text-lg font-black text-white uppercase tracking-tight">
                          Virtual Exam Center terminal
                        </h2>
                        <p className="text-xs text-gray-400">
                          Aceda ao seu terminal oficial de exame teórico multimédia de Moçambique utilizando o seu código de candidatura.
                        </p>
                      </div>

                      {/* Access code inputs */}
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wide block">
                            Código de Acesso do Estudante (Nacional)
                          </label>
                          <input
                            type="text"
                            value={examAccessCode}
                            onChange={(e) => {
                              const val = e.target.value;
                              setExamAccessCode(val);
                              // Auto parse category
                              const lower = val.toLowerCase();
                              if (lower.includes('pesado')) {
                                setCandidateCategory('Pesado');
                              } else if (lower.includes('prof')) {
                                setCandidateCategory('Profissional');
                              } else if (lower.includes('recicla')) {
                                setCandidateCategory('Reciclagem');
                              } else if (lower.includes('ligeiro')) {
                                setCandidateCategory('Ligeiro');
                              }
                            }}
                            placeholder="Insira o código de candidato..."
                            className="w-full bg-[#0B132B]/50 border border-white/15 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#00D4B2] font-mono whitespace-nowrap"
                          />
                        </div>

                        {/* Presets and template indicators */}
                        <div className="bg-[#0B132B]/50 p-4 border border-white/5 rounded-2xl space-y-2">
                          <span className="text-[9.5px] font-mono text-gray-400 font-bold block uppercase tracking-wider">
                            Códigos Oficiais de Simulação (Clique para preencher):
                          </span>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { code: 'MOZ-LIGEIRO-2026', label: 'B - Ligeiro' },
                              { code: 'MOZ-PESADO-2026', label: 'C - Pesado' },
                              { code: 'MOZ-PROFISSIONAL-2026', label: 'D - Profissional' },
                              { code: 'MOZ-RECICLAGEM-2026', label: 'Reciclagem' }
                            ].map((preset) => (
                              <button
                                key={preset.code}
                                onClick={() => {
                                  setExamAccessCode(preset.code);
                                  if (preset.code.includes('PESADO')) setCandidateCategory('Pesado');
                                  else if (preset.code.includes('PROFISSIONAL')) setCandidateCategory('Profissional');
                                  else if (preset.code.includes('RECICLAGEM')) setCandidateCategory('Reciclagem');
                                  else setCandidateCategory('Ligeiro');
                                }}
                                type="button"
                                className="bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-[10px] text-gray-300 font-medium py-1.5 px-2 rounded-lg text-left truncate cursor-pointer font-mono"
                              >
                                🔑 {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Candidate info elements */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wide block">
                              Nome Completo do Candidato
                            </label>
                            <input
                              type="text"
                              value={candidateName}
                              onChange={(e) => setCandidateName(e.target.value)}
                              placeholder="Insira o seu nome..."
                              className="w-full bg-[#0B132B]/50 border border-white/15 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#00D4B2]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wide block">
                              Categoria do Exame Pretendida
                            </label>
                            <select
                              value={candidateCategory}
                              onChange={(e) => setCandidateCategory(e.target.value as any)}
                              className="w-full bg-[#0B132B]/70 border border-white/15 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#00D4B2] font-semibold"
                            >
                              <option value="Ligeiro">Categoria B (Ligeiro Amadores)</option>
                              <option value="Pesado">Categoria C (Pesados e Carga)</option>
                              <option value="Profissional">Categoria D (Serviços Públicos/Profissional)</option>
                              <option value="Reciclagem">Reciclagem de Motoristas</option>
                            </select>
                          </div>
                        </div>

                        {/* Dynamic metadata ticket */}
                        {examAccessCode.length >= 4 && (
                          <div className="bg-[#00D4B2]/5 border border-[#00D4B2]/10 rounded-2xl p-4.5 space-y-2.5 animate-fade-in">
                            <div className="flex justify-between items-center text-[9px] font-mono text-[#00D4B2] tracking-wider">
                              <span className="font-extrabold">CANDIDATURA RECONHECIDA NO SISTEMA DE SIMULADOS</span>
                              <span>ID: MOZ-2026-{examAccessCode.length * 133}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <span className="text-gray-500 block text-[8.5px] font-mono uppercase">Candidato</span>
                                <strong className="text-white text-xs">{candidateName}</strong>
                              </div>
                              <div>
                                <span className="text-gray-500 block text-[8.5px] font-mono uppercase">Tipo de Aprendizagem</span>
                                <strong className="text-[#00D4B2] text-xs">Exame para {candidateCategory}</strong>
                              </div>
                              <div>
                                <span className="text-gray-500 block text-[8.5px] font-mono uppercase">Delegação</span>
                                <span className="text-gray-300">Maputo Central (Moçambique)</span>
                              </div>
                              <div>
                                <span className="text-gray-500 block text-[8.5px] font-mono uppercase">Estado de Aptidão</span>
                                <span className="text-emerald-400 font-bold">● Apto para Início</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Active ready check box */}
                        <div className="flex items-start space-x-3 bg-white/5 border border-white/5 rounded-xl p-4">
                          <input
                            id="confirm-apto"
                            type="checkbox"
                            checked={isCandidateConfirmed}
                            onChange={(e) => setIsCandidateConfirmed(e.target.checked)}
                            className="mt-0.5 rounded border-white/20 bg-[#0B132B] text-[#00D4B2] focus:ring-0 w-4 h-4 cursor-pointer"
                          />
                          <label htmlFor="confirm-apto" className="text-[11.5px] text-gray-400 leading-normal select-none cursor-pointer">
                            Declaro sob compromisso de honra que preencho todos os pré-requisitos físicos e psicológicos coletados pela escola de condução, encontrando-me <strong className="text-white font-black">APTO</strong> para realizar esta prova regulamentada oficial.
                          </label>
                        </div>
                      </div>

                      {/* Action trigger portal entry */}
                      <button
                        onClick={() => {
                          if (examAccessCode.length < 4 || !candidateName.trim() || !isCandidateConfirmed) return;
                          setIsExamRoomUnlocked(true);
                          localStorage.setItem('mozdrive_exam_unlocked', 'true');
                        }}
                        disabled={examAccessCode.length < 4 || !candidateName.trim() || !isCandidateConfirmed}
                        className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 shadow-md ${
                          examAccessCode.length >= 4 && candidateName.trim() && isCandidateConfirmed
                            ? 'bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] cursor-pointer hover:scale-[1.01]'
                            : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <UserCheck className="w-4 h-4 animate-pulse" />
                        <span>CONFIRMAR DADOS E ENTRAR NO COMPARTIMENTO DE EXAME</span>
                      </button>
                    </div>
                  ) : activeExam ? (
                    /* Active Quiz Conductor Dashboard Room */
                    <div className="frosted-glass rounded-3xl p-6.5 space-y-6 animate-fade-in text-left">
                      
                      {/* Top stats header */}
                      <div className="flex justify-between items-center border-b border-white/10 pb-4">
                        <div>
                          <span className="text-[10px] bg-white/5 px-2.5 py-1 rounded text-[#00D4B2] uppercase font-mono font-bold tracking-wider">
                            {activeExam.title} ({candidateCategory})
                          </span>
                          <h3 className="text-white font-black text-base mt-2.5 uppercase tracking-wide">Sala de Exame Virtual</h3>
                        </div>
                        <div className="flex flex-col sm:flex-row items-baseline sm:items-center gap-2.5">
                          {/* Rich Feedback Control Panel */}
                          <div className="flex items-center space-x-2">
                            {/* Rich Sound On/Off Status */}
                            <button
                              type="button"
                              onClick={() => {
                                const nextVal = !soundEnabled;
                                setSoundEnabled(nextVal);
                                localStorage.setItem('mozdrive_sound_enabled', String(nextVal));
                                if (nextVal) {
                                  // Quick audio feedback test play
                                  if ('AudioContext' in window || '(webkitAudioContext)' in window) {
                                    try {
                                      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
                                      const ctx = new AudioCtx();
                                      const osc = ctx.createOscillator();
                                      const gain = ctx.createGain();
                                      osc.connect(gain);
                                      gain.connect(ctx.destination);
                                      osc.frequency.setValueAtTime(600, ctx.currentTime);
                                      gain.gain.setValueAtTime(0.04, ctx.currentTime);
                                      osc.start();
                                      osc.stop(ctx.currentTime + 0.08);
                                    } catch (_) {}
                                  }
                                }
                              }}
                              title="Efeitos Sonoros e Áudio"
                              className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-black transition-all cursor-pointer flex items-center space-x-1.5 font-mono uppercase ${
                                soundEnabled 
                                  ? 'bg-[#00D4B2]/15 border-[#00D4B2] text-[#00D4B2]' 
                                  : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/10'
                              }`}
                            >
                              <span>{soundEnabled ? '🔊 Som Ativo' : '🔇 Som Mudo'}</span>
                            </button>

                            {/* Vibration On/Off Status */}
                            <button
                              type="button"
                              onClick={() => {
                                const nextVal = !vibrationEnabled;
                                setVibrationEnabled(nextVal);
                                localStorage.setItem('mozdrive_vibration_enabled', String(nextVal));
                                if (nextVal && 'vibrate' in navigator) {
                                  navigator.vibrate(60); // quick soft rumble to confirm tactile is enabled
                                }
                              }}
                              title="Feedback Vibratório"
                              className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-black transition-all cursor-pointer flex items-center space-x-1.5 font-mono uppercase ${
                                vibrationEnabled 
                                  ? 'bg-amber-400/15 border-amber-400 text-amber-400' 
                                  : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/10'
                              }`}
                            >
                              <span>{vibrationEnabled ? '📳 Tacto Ativo' : '📴 Tacto Desat'}</span>
                            </button>
                          </div>

                          <button
                            onClick={() => setActiveExam(null)}
                            className="text-xs text-gray-400 hover:text-red-400 transition-colors cursor-pointer bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 animate-fade-in"
                          >
                            Cancelar Exame
                          </button>
                        </div>
                      </div>

                      {!examFinished ? (
                        /* Question view */
                        <div className="space-y-6">
                          
                          {/* Progress meter & Premium Circular Timer progress bar */}
                          <div className="space-y-2">
                            <div className="flex justify-between items-center text-xs font-mono text-gray-400">
                              <span>Pergunta {currentQuestionIdx + 1} de {activeExam.questions.length}</span>
                              
                              {/* 30 Seconds Circular Progress Timer */}
                              <div className="flex items-center space-x-2 bg-black/40 border border-white/5 py-1 px-3 rounded-full">
                                <span className="text-[10px] uppercase font-bold text-gray-400">Tempo de Resposta:</span>
                                <div className="relative flex items-center justify-center w-8 h-8">
                                  <svg className="w-full h-full -rotate-90">
                                    <circle
                                      cx="16"
                                      cy="16"
                                      r="11"
                                      className="text-white/10"
                                      strokeWidth="2.5"
                                      stroke="currentColor"
                                      fill="transparent"
                                    />
                                    <circle
                                      cx="16"
                                      cy="16"
                                      r="11"
                                      className={`${questionTimeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-[#00D4B2]'} transition-all`}
                                      strokeWidth="2.5"
                                      strokeDasharray={2 * Math.PI * 11}
                                      strokeDashoffset={2 * Math.PI * 11 - (questionTimeLeft / 30) * 2 * Math.PI * 11}
                                      strokeLinecap="round"
                                      stroke="currentColor"
                                      fill="transparent"
                                    />
                                  </svg>
                                  <span className="absolute text-[10px] font-mono font-black text-white">{questionTimeLeft}s</span>
                                </div>
                              </div>

                              <span className="text-[#00D4B2] font-semibold">Exame: {candidateCategory}</span>
                            </div>
                            <div className="w-full h-5.5 bg-[#0B132B]/80 rounded-full px-1.5 flex items-center border border-white/10 relative overflow-hidden shadow-inner">
                              <motion.div
                                className="h-2.5 bg-gradient-to-r from-emerald-400 via-[#00D4B2] to-blue-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${((currentQuestionIdx + 1) / activeExam.questions.length) * 100}%` }}
                                transition={{ type: "spring", stiffness: 80, damping: 12 }}
                              />
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="text-[9px] font-black text-white uppercase tracking-widest font-mono">
                                  Progresso: {currentQuestionIdx + 1} / {activeExam.questions.length} ({Math.round(((currentQuestionIdx + 1) / activeExam.questions.length) * 100)}%)
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Mídia Ilustrativa (Consistência de trânsito) */}
                          <NetekMediaDisplay
                            src={activeExam.questions[currentQuestionIdx].asset_url}
                            alt={activeExam.questions[currentQuestionIdx].question}
                            type={activeExam.questions[currentQuestionIdx].asset_type || 'diagrama'}
                            questionId={activeExam.questions[currentQuestionIdx].id}
                          />

                          {/* Question theme */}
                          <div className="bg-[#0B132B]/50 font-bold rounded-2xl p-5 text-sm sm:text-base text-white leading-relaxed font-sans border border-white/10 shadow-inner">
                            {activeExam.questions[currentQuestionIdx].question}
                          </div>

                          {/* Options list */}
                          <div className="space-y-3">
                            {activeExam.questions[currentQuestionIdx].options.map((opt, oIdx) => {
                              const isSelected = selectedAnswers[currentQuestionIdx] === oIdx;
                              return (
                                <button
                                  key={oIdx}
                                  onClick={() => handleSelectAnswer(oIdx)}
                                  className={`w-full text-left p-4 rounded-xl border text-xs font-semibold transition-all flex items-center space-x-3.5 cursor-pointer ${
                                    isSelected
                                      ? 'bg-gradient-to-r from-[#00D4B2]/15 to-blue-500/5 border-[#00D4B2] text-white shadow-[0_4px_15px_rgba(0,212,178,0.1)]'
                                      : 'bg-white/5 border-white/5 hover:border-white/20 text-gray-300 hover:bg-white/10'
                                  }`}
                                >
                                  <span className={`w-6 h-6 rounded-full border flex items-center justify-center font-mono text-xs shrink-0 ${
                                    isSelected ? 'border-[#00D4B2] bg-[#00D4B2] text-[#0B132B] font-black' : 'border-gray-600 text-gray-400'
                                  }`}>
                                    {String.fromCharCode(65 + oIdx)}
                                  </span>
                                  <span className="leading-snug">{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Action Button */}
                          <div className="flex justify-end pt-2">
                            <button
                              onClick={handleNextQuestion}
                              disabled={selectedAnswers[currentQuestionIdx] === undefined}
                              className={`py-3 px-6 rounded-xl text-xs font-black shadow flex items-center space-x-2.5 uppercase transition-all ${
                                selectedAnswers[currentQuestionIdx] !== undefined
                                  ? 'bg-[#00D4B2] text-[#0B132B] hover:bg-[#00bda0] cursor-pointer hover:scale-[1.02] shadow-[#00D4B2]/20 shadow-md'
                                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                              }`}
                            >
                              <span>{currentQuestionIdx === activeExam.questions.length - 1 ? 'Finalizar e Avaliar' : 'Próxima Pergunta'}</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Exam results block */
                        <div className="text-center py-8 space-y-6">
                          <div className="inline-flex items-center justify-center p-5 rounded-full bg-[#00D4B2]/10 text-[#00D4B2] select-none border border-[#00D4B2]/20 font-black text-xl font-mono">
                            {examScore >= getPassThreshold() ? "APTO ✓" : "REPROVADO ✗"}
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-xl font-black text-white uppercase tracking-tight">Resultado Final: {examScore} de {activeExam.questions.length} Correctas</h4>
                            <p className="text-sm text-gray-400 font-mono">Pontuação Média: <strong className="text-white">{Math.round((examScore / activeExam.questions.length) * 100)}%</strong></p>
                          </div>

                          {/* Status and pass feedback */}
                          {examScore >= getPassThreshold() ? (
                            <div className="bg-[#00D4B2]/10 border border-[#00D4B2]/30 rounded-2xl p-5 max-w-md mx-auto text-[#00D4B2] text-xs font-bold leading-relaxed shadow-lg">
                              🎉 PARABÉNS! Foi considerado APTO para Condução Rodoviária da categoria {candidateCategory} neste módulo simulador. Continue a praticar com este nível de excelência!
                            </div>
                          ) : (
                            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 max-w-md mx-auto text-red-400 text-xs font-bold leading-relaxed shadow-lg">
                              ❌ REPROVADO! Precisa de pelo menos {getPassThreshold()} respostas correctas para passar. Recomendamos rever as Aulas Teóricas!
                            </div>
                          )}

                          <button
                            onClick={() => setActiveExam(null)}
                            className="py-3 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-bold transition-all hover:scale-[1.01] cursor-pointer inline-flex items-center space-x-2"
                          >
                            <span>Voltar à Lista de Exames</span>
                          </button>
                        </div>
                      )}

                    </div>
                  ) : (
                    /* General 40 simulators list mapping with Locked constraints and candidate identification */
                    <div className="frosted-glass rounded-3xl p-6.5 space-y-5 animate-fade-in text-left">
                      
                      {/* Interactive Candidate Identification Header Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white/5 border border-white/5 rounded-2xl p-4 gap-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00D4B2] to-blue-500 flex items-center justify-center font-black text-xs text-[#0B132B] shrink-0">
                            {candidateName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="text-[9px] text-gray-500 uppercase font-mono block leading-none">Candidato Autenticado</span>
                            <span className="text-white text-sm font-extrabold block mt-0.5">{candidateName}</span>
                            <span className="text-[10px] text-[#00D4B2] font-semibold mt-0.5 block">Exame {candidateCategory} • ID: INA-2026-{(examAccessCode.length * 133)%9999}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setIsExamRoomUnlocked(false);
                            localStorage.removeItem('mozdrive_exam_unlocked');
                          }}
                          className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/15 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer self-start sm:self-center"
                        >
                          Sair do Terminal
                        </button>
                      </div>

                      {/* Header title */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-black text-white flex items-center space-x-2.5 uppercase tracking-tight">
                            <div className="w-9 h-9 bg-gradient-to-br from-[#00D4B2] to-[#3B82F6] rounded-xl flex items-center justify-center shadow-lg shrink-0">
                              <Award className="w-5 h-5 text-white" />
                            </div>
                            <span>Simuladores de Exame Sequenciais ({candidateCategory})</span>
                          </h2>
                          <p className="text-xs text-gray-400 font-mono mt-1.5">CONCLUA CADA SIMULADOR COM SUCESSO PARA DESBLOQUEAR O SEGUINTE (REGULAMENTO DE TRÂNSITO)</p>
                        </div>
                        
                        {/* Exams passed status count */}
                        <div className="bg-[#0B132B] px-3.5 py-1 rounded-xl border border-white/5 text-right font-mono text-[10px] shrink-0">
                          <span className="text-gray-400 block tracking-tight uppercase leading-none">Aprovados</span>
                          <strong className="text-[#00D4B2] text-sm font-black block mt-0.5">{examsPassed.length} / 40</strong>
                        </div>
                      </div>

                      {/* Floating Lock Error Banner if any */}
                      {examLockErrorMessage && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-red-400 text-xs font-bold leading-relaxed flex items-center justify-between animate-bounce">
                          <span>{examLockErrorMessage}</span>
                          <button onClick={() => setExamLockErrorMessage(null)} className="font-extrabold text-[#ffffff] px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-[10px] cursor-pointer">OK</button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[550px] overflow-y-auto pr-2">
                        {mappedExams.map((exam) => {
                          const isPassed = examsPassed.includes(exam.id);
                          // Sequential Locking: Exam X is locked if we haven't finished Exam X - 1
                          const isSequentiallyLocked = exam.id > 1 && !examsPassed.includes(exam.id - 1);
                          const examThumbnail = exam.questions[0]?.asset_url || 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=600&q=80';

                          return (
                            <div
                              key={exam.id}
                              onClick={() => {
                                if (isSequentiallyLocked) {
                                  setExamLockErrorMessage(`⚠️ EXAME BLOQUEADO! Você deve passar no Simulador #${exam.id - 1} primeiro (aproveitamento >= 70%) para desbloquear este simulador.`);
                                  return;
                                }
                                handleStartExam(exam);
                              }}
                              className={`rounded-2xl border transition-all cursor-pointer flex flex-col overflow-hidden group/card ${
                                isSequentiallyLocked
                                  ? 'bg-[#050B1A]/80 border-slate-900 opacity-45 cursor-not-allowed'
                                  : 'bg-[#1C2541]/40 border border-white/5 hover:border-white/20 cursor-pointer hover:scale-[1.01] hover:bg-white/10'
                              }`}
                            >
                              {/* Exam Card Thumbnail */}
                              <div className="relative h-28 w-full overflow-hidden bg-[#0B132B]">
                                <img
                                  src={examThumbnail}
                                  alt={exam.title}
                                  referrerPolicy="no-referrer"
                                  className={`w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110 ${
                                    isSequentiallyLocked ? 'grayscale opacity-25' : ''
                                  }`}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#1C2541] via-transparent to-black/55" />

                                {/* Badges */}
                                <div className="absolute top-2.5 left-2.5 z-10">
                                  <span className="text-[9px] bg-black/60 backdrop-blur-md text-gray-300 px-2 py-0.5 rounded-md font-bold font-mono tracking-wide uppercase">
                                    Simulador #{exam.id}
                                  </span>
                                </div>

                                <div className="absolute top-2.5 right-2.5 z-10 flex items-center space-x-1.5">
                                  {isSequentiallyLocked ? (
                                    <span className="text-[9px] bg-slate-900/95 text-slate-500 px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1 backdrop-blur-sm border border-white/5">
                                      <Lock className="w-2.5 h-2.5 shrink-0" />
                                      <span>Bloqueado</span>
                                    </span>
                                  ) : (
                                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-black uppercase ${
                                      exam.difficulty === 'Difícil' 
                                        ? 'bg-rose-500/80 text-white' 
                                        : exam.difficulty === 'Médio' 
                                          ? 'bg-amber-500 text-slate-950' 
                                          : 'bg-emerald-500/80 text-white'
                                    }`}>
                                      {exam.difficulty}
                                    </span>
                                  )}
                                </div>

                                <div className="absolute bottom-2.5 left-2.5 z-10">
                                  {isSequentiallyLocked ? (
                                    <span className="text-[8.5px] bg-slate-900/80 text-gray-500 px-1.5 py-0.5 rounded uppercase font-bold font-mono">Bloqueado</span>
                                  ) : exam.isPremium ? (
                                    <span className="text-[9px] bg-blue-600 text-white px-2 py-0.5 rounded-md font-black tracking-wide font-mono uppercase">
                                      💎 Premium
                                    </span>
                                  ) : (
                                    <span className="text-[9px] bg-[#00D4B2]/20 backdrop-blur-md text-[#00D4B2] border border-[#00D4B2]/30 px-2 py-0.5 rounded-md font-black uppercase tracking-wider font-mono">
                                      ⭐ Grátis
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Content Body */}
                              <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                                <h4 className={`font-bold text-xs sm:text-sm leading-snug uppercase tracking-wide transition-colors group-hover/card:text-[#00D4B2] ${
                                  isSequentiallyLocked ? 'text-gray-500 line-through' : 'text-white'
                                }`}>
                                  {exam.title}
                                </h4>

                                <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono border-t border-white/5 pt-2.5 mt-auto">
                                  <span className="font-bold">{exam.questionsCount} perguntas</span>
                                  {isPassed ? (
                                    <span className="text-[#00D4B2] font-black uppercase tracking-wider text-[9px] bg-[#00D4B2]/10 px-2 py-0.5 rounded border border-[#00D4B2]/20">Aprovado ✓</span>
                                  ) : isSequentiallyLocked ? (
                                    <span className="text-gray-600 text-[10px]">Conclua o anterior</span>
                                  ) : (
                                    <span className="text-[#00D4B2] font-semibold text-[9px] flex items-center space-x-1 animate-pulse">
                                      <span>Iniciar Prova</span>
                                      <span>➔</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* ACCREDITED PREPARATION HISTORY SECTION */}
                      <div className="border-t border-dashed border-white/10 pt-8 mt-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4.5">
                          <div className="space-y-1">
                            <h3 className="text-white font-extrabold text-sm uppercase tracking-wider flex items-center gap-2">
                              <History className="w-4 h-4 text-[#00D4B2]" />
                              <span>Histórico de Simulados e Resultados</span>
                            </h3>
                            <p className="text-[11px] text-gray-400">Suas últimas tentativas de simulação oficiais salvas de forma persistente.</p>
                          </div>
                          {examsHistory.length > 0 && (
                            <button
                              onClick={() => {
                                if (window.confirm("Deseja mesmo limpar todo o seu histórico de simulados?")) {
                                  setExamsHistory([]);
                                  localStorage.removeItem('mozdrive_exams_history');
                                  if (currentUser) {
                                    setDoc(doc(db, 'users', currentUser.id), { examsHistory: [] }, { merge: true })
                                      .catch(err => console.warn(err));
                                  }
                                }
                              }}
                              className="text-[9.5px] text-red-400 hover:text-red-300 font-bold uppercase transition-colors flex items-center gap-1 bg-white/5 border border-white/5 hover:border-red-500/20 px-2 py-1 rounded"
                            >
                              Limpar Registo
                            </button>
                          )}
                        </div>

                        {examsHistory.length === 0 ? (
                          <div className="bg-[#0B132B]/50 rounded-2xl p-6 text-center border border-dashed border-white/5 space-y-3">
                            <TrendingUp className="w-8 h-8 text-gray-500 mx-auto opacity-35" />
                            <div className="space-y-1">
                              <h4 className="text-gray-300 font-bold text-xs uppercase">Nenhuma simulação registada</h4>
                              <p className="text-[10px] text-gray-500 max-w-sm mx-auto leading-relaxed">
                                Você ainda não completou nenhuma prova oficial para {candidateCategory}. Inicie um dos simuladores sequenciais e teste os seus conhecimentos de estrada!
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {/* Overview Analytics Bar */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/5 border border-white/5 rounded-2xl p-4 text-xs font-mono">
                              <div className="text-center sm:text-left">
                                <span className="text-gray-500 text-[9px] uppercase font-bold block">Taxa de Aproveitamento</span>
                                <strong className="text-[#00D4B2] text-sm font-black block mt-1">
                                  {Math.round((examsHistory.filter(h => h.passed).length / examsHistory.length) * 100)}% APTO
                                </strong>
                              </div>
                              <div className="text-center">
                                <span className="text-gray-500 text-[9px] uppercase font-bold block">Média de Respostas Correctas</span>
                                <strong className="text-white text-sm font-black block mt-1">
                                  {parseFloat((examsHistory.reduce((acc, cr) => acc + cr.score, 0) / examsHistory.length).toFixed(1))} / 25
                                </strong>
                              </div>
                              <div className="text-center sm:text-right">
                                <span className="text-gray-500 text-[9px] uppercase font-bold block">Total de Provas Concluídas</span>
                                <strong className="text-white text-sm font-black block mt-1">
                                  {examsHistory.length} {examsHistory.length === 1 ? 'simulado' : 'simulados'}
                                </strong>
                              </div>
                            </div>

                            {/* History List Grid */}
                            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                              {examsHistory.map((entry) => {
                                // Dynamic virtual feedback tips
                                let feedbackText = "";
                                if (entry.score >= 23) {
                                  feedbackText = "Excelente nível de preparo candidato! Próximo de gabaritar a prova.";
                                } else if (entry.score >= 20) {
                                  feedbackText = "Aprovado com suficiência. Busque revisar as sinalizações para maior segurança no exame real.";
                                } else if (entry.score >= 15) {
                                  feedbackText = "Reprovado por poucas questões. Concentre-se nas aulas de Prioridade e Ultrapassagem.";
                                } else {
                                  feedbackText = "Desempenho baixo. Sugerimos reler atentamente o Manual e as Aulas Teóricas.";
                                }

                                return (
                                  <div
                                    key={entry.id}
                                    className="bg-[#1C2541]/20 border border-white/5 hover:border-white/10 rounded-xl p-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3.5 transition-all"
                                  >
                                    <div className="space-y-1 text-left">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-[10px] font-mono text-[#00D4B2] font-black uppercase">
                                          {entry.examTitle}
                                        </span>
                                        <span className="text-[8.5px] text-gray-500 font-semibold font-mono">
                                          {new Date(entry.completedAt).toLocaleDateString('pt-MZ', {
                                            day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                          })}
                                        </span>
                                      </div>
                                      <p className="text-[10px] text-gray-400 italic max-w-lg font-sans">
                                        💬 Instrução Virtual: "{feedbackText}"
                                      </p>
                                    </div>

                                    {/* Stat and Badge display */}
                                    <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-white/5 pt-2.5 md:pt-0 shrink-0">
                                      <div className="text-right">
                                        <div className="text-xs font-mono font-bold text-white">
                                          {entry.score} / {entry.totalQuestions}
                                        </div>
                                        <span className="text-[8px] text-gray-500 font-mono uppercase block">respostas certas</span>
                                      </div>

                                      <span className={`text-[10px] uppercase font-mono font-black px-2.5 py-1 rounded inline-block shrink-0 ${
                                        entry.passed
                                          ? 'bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/20'
                                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                      }`}>
                                        {entry.passed ? 'Apto' : 'Reprovado'}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab: ROLE DASHBOARDS (Escola, Instrutor, Examinador) */}
              {activeTab === 'role_dashboard' && (
                <RoleDashboards
                  currentUser={currentUser}
                  theme={theme}
                  triggerHaptic={(hasStyle) => {
                    if (hasStyle === 'success') triggerHaptic('complete');
                    else if (hasStyle === 'error') triggerHaptic('fail');
                    else if (hasStyle === 'warning') triggerHaptic('incorrect');
                    else triggerHaptic('tap');
                  }}
                />
              )}

              {/* Tab: MOZDRIVE TRÂNSITO MULTAS */}
              {activeTab === 'transit' && <MozDriveTransit />}

              {/* Tab: NE TEK IA ASSISTENTE */}
              {activeTab === 'netek_ai' && <NetekIA />}

              {/* Tab 3: LEGISLATIVO MANUAL MODULE */}
              {activeTab === 'legislation' && <LegislativeModule />}

              {/* Tab 4: RADAR CIVICO CLIMA */}
              {activeTab === 'radar' && <RadarDigital />}

              {/* Tab 5: CARTEIRA EXPIRY CHECKER */}
              {activeTab === 'wallet' && <CarteiraDigital />}

              {/* Tab 6: CALCULADORA SOBRIEDADE preventer */}
              {activeTab === 'sobriety' && <CalculadoraSobriedade />}

              {/* Tab 6b: LIMITADOR VELOCIDADE */}
              {activeTab === 'speed' && (
                <LimitadorVelocidade
                  currentSpeed={currentSpeed}
                  setCurrentSpeed={setCurrentSpeed}
                  speedLimit={speedLimit}
                  setSpeedLimit={setSpeedLimit}
                  gpsActive={gpsActive}
                  setGpsActive={setGpsActive}
                  theme={theme}
                  learnerProfileClass={learnerProfileClass}
                />
              )}

              {/* Tab 7: ADMIN AREA */}
              {activeTab === 'admin' && (
                <AdminPanel
                  currentUser={currentUser}
                  onUpdateLessons={setLessonsList}
                  lessonsList={lessonsList}
                  onToggleUserRole={handleToggleUserRole}
                />
              )}

              {/* Tab 8: USER PROFILE DASHBOARD */}
              {activeTab === 'profile' && (
                <UserProfile
                  currentUser={currentUser}
                  lessonsCompleted={lessonsCompleted}
                  examsPassed={examsPassed}
                  onLogout={handleLogout}
                  onUpdateUserProfile={(updatedUser) => setCurrentUser(updatedUser)}
                  onOpenRegisterModal={() => setConversionTrigger('manual')}
                />
              )}

            </motion.div>
          </AnimatePresence>
        </section>

      </main>

      {/* Footer System Credits */}
      <footer className="w-full bg-[#1C2541]/40 border-t border-white/5 py-6 text-center text-xs text-gray-400 font-mono z-10 space-y-2.5">
        <p className="px-4 leading-relaxed">© 2026 <strong>MOZDRIVE.MZ</strong> • Nós preparamos o aluno de forma integral para o exame de condução, reciclagem e muito mais!</p>
        <div className="flex justify-center items-center flex-wrap gap-x-4 gap-y-1 text-[#00D4B2] font-extrabold uppercase text-[10px] tracking-wide">
          <button onClick={() => setInfoModalTab('sobre')} className="hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0">Sobre Nós</button>
          <span className="text-gray-600">•</span>
          <button onClick={() => setInfoModalTab('termos')} className="hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0">Condições de Uso</button>
          <span className="text-gray-600">•</span>
          <button onClick={() => setInfoModalTab('privacidade')} className="hover:text-white transition-colors cursor-pointer bg-transparent border-0 p-0">Privacidade & Recolha de Dados</button>
        </div>
        <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-1">Desenvolvido com Tecnologia Progressiva de Ultra Ergonomia • Moçambique</p>
      </footer>

      {/* Bottom Navigation for Mobile Devices */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B132B]/95 border-t border-white/10 px-4 py-2 flex justify-around items-center shadow-[0_-8px_30px_rgba(0,0,0,0.4)] backdrop-blur-md">
        {[
          { tab: 'lessons', name: 'Início', icon: GraduationCap },
          { tab: 'exams', name: 'Simulados', icon: Award },
          { tab: 'transit', name: 'Multas', icon: Scale },
          { tab: 'profile', name: 'Perfil', icon: UserIcon }
        ].map((item) => {
          const isActive = ['lessons', 'netek_ai', 'legislation', 'radar', 'sobriety', 'speed', 'wallet'].includes(activeTab) && item.tab === 'lessons'
            || activeTab === item.tab;
          const IconComponent = item.icon;
          return (
            <button
              key={item.tab}
              onClick={() => {
                setActiveTab(item.tab as any);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all relative cursor-pointer ${
                isActive ? 'text-[#00D4B2]' : 'text-gray-400 hover:text-white'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'scale-110 text-[#00D4B2]' : 'opacity-70'}`} />
              <span className="text-[10px] font-bold tracking-tight mt-1">{item.name}</span>
              {isActive && (
                <motion.span
                  layoutId="bottom_tab_glow"
                  className="absolute bottom-0 w-6 h-0.5 bg-[#00D4B2] rounded-full"
                  transition={{ type: "spring", stiffness: 350, damping: 25 }}
                />
              )}
            </button>
          );
        })}
      </div>



      {/* Immersive Lesson Study Console Pop-up Modal */}
      <AnimatePresence>
        {studyLesson && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B1A]/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
              className={`border w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col scrollbar-thin transition-colors duration-300 ${
                theme === 'dark'
                  ? 'bg-slate-900 border-slate-800 text-white shadow-[0_25px_60px_rgba(0,0,0,0.8)]'
                  : 'bg-white border-gray-200 text-gray-900 shadow-[0_25px_60px_rgba(0,0,0,0.15)]'
              } rounded-3xl`}
            >
              
              {/* Header */}
              <div className={`p-5 border-b flex items-center justify-between sticky top-0 z-10 backdrop-blur-md transition-colors duration-300 ${
                theme === 'dark'
                  ? 'border-slate-800/80 bg-slate-900/90 text-white'
                  : 'border-gray-200 bg-white/95 text-gray-900'
              }`}>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#00D4B2]/10 border border-[#00D4B2]/20 flex items-center justify-center p-2">
                    <GraduationCap className="w-5.5 h-5.5 text-[#00D4B2]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-sans text-[#00D4B2] uppercase tracking-wider font-extrabold block">#AULA {studyLesson.id} • {studyLesson.category}</span>
                    <h3 className={`font-black text-xs sm:text-sm uppercase max-w-[280px] sm:max-w-md truncate ${theme === 'dark' ? 'text-white' : 'text-gray-950'}`}>{studyLesson.title}</h3>
                  </div>
                </div>
                <button
                  onClick={() => setStudyLesson(null)}
                  className={`p-2 rounded-xl transition-all cursor-pointer shrink-0 border ${
                    theme === 'dark'
                      ? 'bg-slate-800/50 border-slate-700/50 hover:border-slate-600 hover:bg-slate-800 text-slate-400 hover:text-slate-100'
                      : 'bg-gray-100 border-gray-200 hover:border-gray-300 hover:bg-gray-200 text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6 flex-1">
                {/* Media Display */}
                <div className="space-y-2">
                  <NetekMediaDisplay
                    src={studyLesson.asset_url || studyLesson.imageUrl}
                    alt={studyLesson.title}
                    type={studyLesson.asset_type || 'demonstracao_real'}
                  />
                  <div className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between text-[10px] font-sans font-semibold border ${
                    theme === 'dark'
                      ? 'bg-slate-950/60 border-slate-800 text-slate-400'
                      : 'bg-gray-100 border-gray-200 text-gray-500'
                  }`}>
                    <span className="flex items-center space-x-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>📍 MAPUTO/MATOLA FIDELIDADE REAL</span>
                    </span>
                    <span className={`uppercase text-right font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
                      {studyLesson.title.toLowerCase().includes('rotunda') 
                        ? 'Praça Circular (Rotunda), Maputo' 
                        : studyLesson.title.toLowerCase().includes('definições') 
                          ? 'Avenida Julius Nyerere, Maputo' 
                          : 'Estrada Nacional N1, Moçambique'}
                    </span>
                  </div>
                </div>

                {/* Voice Guidance / Audio Assist */}
                <div className={`p-4 border rounded-2xl transition-all duration-300 ${
                  theme === 'dark'
                    ? 'bg-slate-950/40 border-slate-800/80 text-white'
                    : 'bg-gray-50 border-gray-100 text-gray-900'
                }`}>
                  <VoiceGuidancePlayer
                    textToSpeak={studyLesson.content}
                    lessonTitle={studyLesson.title}
                  />
                </div>

                {/* Lesson Description Content Box: Elevado para Slate-950 para contraste máximo focado em leitura anti-fadiga ocular */}
                <div className={`p-5 sm:p-6 rounded-2.5xl border transition-all duration-300 leading-relaxed font-sans shadow-inner ${
                  theme === 'dark'
                    ? 'bg-slate-950 border-slate-800/90'
                    : 'bg-gray-50 border-gray-200'
                }`}>
                  <h4 className={`font-black text-xs uppercase tracking-wider font-sans mb-3.5 flex items-center space-x-2 ${
                    theme === 'dark' ? 'text-[#00D4B2]' : 'text-[#1C2541]'
                  }`}>
                    <span>📖 Resumo Teórico do Código</span>
                  </h4>
                  <p className={`text-xs sm:text-sm leading-relaxed tracking-wide whitespace-pre-wrap font-sans font-medium antialiased ${
                    theme === 'dark' ? 'text-slate-100' : 'text-gray-800'
                  }`}>
                    {studyLesson.content}
                  </p>
                </div>

                {/* Warning Trick Rasteira */}
                {studyLesson.rasteiraTip && (
                  <div className={`rounded-2xl p-4.5 flex items-start space-x-3.5 border transition-all duration-300 ${
                    theme === 'dark'
                      ? 'bg-amber-500/5 border-amber-500/20'
                      : 'bg-amber-500/10 border-amber-500/25'
                  }`}>
                    <ShieldAlert className="w-5.5 h-5.5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <span className="text-[10px] font-sans font-black text-amber-500 tracking-wider block uppercase">Rasteira Oficial do Exame (Cuidado)</span>
                      <p className={`text-xs mt-1 italic leading-relaxed font-semibold ${theme === 'dark' ? 'text-amber-200' : 'text-amber-900'}`}>
                        "{studyLesson.rasteiraTip}"
                      </p>
                    </div>
                  </div>
                )}

                {/* Interactive self-test according to official format */}
                <div className={`border-t pt-6 space-y-4.5 ${theme === 'dark' ? 'border-slate-800' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-2">
                    <HelpCircle className="w-5 h-5 text-[#00D4B2]" />
                    <h4 className={`font-black text-xs uppercase tracking-wider font-sans ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>💡 Teste Rápido de Fixação (Padrão Oficial)</h4>
                  </div>

                  {(() => {
                    const quiz = getLessonQuiz(studyLesson.id);
                    return (
                      <div className={`p-5 rounded-2xl border space-y-4 transition-all duration-300 ${
                        theme === 'dark'
                          ? 'bg-slate-950/70 border-slate-800/80'
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <div className={`text-xs sm:text-sm font-bold leading-relaxed ${theme === 'dark' ? 'text-slate-100' : 'text-gray-900'}`}>
                          {quiz.question}
                        </div>

                        <div className="space-y-2.5">
                          {quiz.options.map((opt, optIdx) => {
                            const isSelected = lessonQuizOption === optIdx;
                            const isChecked = lessonQuizChecked;
                            const isCorrectAnswer = optIdx === quiz.correct;
                            return (
                              <button
                                key={optIdx}
                                disabled={isChecked}
                                onClick={() => setLessonQuizOption(optIdx)}
                                className={`w-full text-left p-3.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-3 cursor-pointer border ${
                                  isChecked
                                    ? isCorrectAnswer
                                      ? theme === 'dark'
                                        ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400'
                                        : 'bg-emerald-50 border-emerald-500 text-emerald-700'
                                      : isSelected
                                        ? theme === 'dark'
                                          ? 'bg-rose-950/40 border-red-500 text-red-400'
                                          : 'bg-red-50 border-red-500 text-red-700'
                                        : theme === 'dark'
                                          ? 'bg-slate-900/40 border-slate-800 opacity-40 text-slate-500'
                                          : 'bg-gray-50 border-gray-100 opacity-40 text-gray-400'
                                    : isSelected
                                      ? theme === 'dark'
                                        ? 'bg-slate-900 border-[#00D4B2] text-white shadow-[0_4px_12px_rgba(0,212,178,0.15)]'
                                        : 'bg-[#00D4B2]/10 border-[#00D4B2] text-[#0B132B] font-extrabold shadow-sm'
                                      : theme === 'dark'
                                        ? 'bg-[#050B1A]/40 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900 hover:text-white'
                                        : 'bg-white border-gray-200 text-gray-700 hover:border-gray-250 hover:bg-gray-50'
                                }`}
                              >
                                <span className={`w-5.5 h-5.5 rounded-full border flex items-center justify-center font-sans text-[11px] shrink-0 ${
                                  isChecked
                                    ? isCorrectAnswer
                                      ? 'border-emerald-500 bg-emerald-500 text-white font-black'
                                      : isSelected
                                        ? 'border-red-500 bg-red-500 text-white font-black'
                                        : theme === 'dark' ? 'border-slate-800 text-slate-600' : 'border-gray-200 text-gray-450'
                                    : isSelected
                                      ? 'border-[#00D4B2] bg-[#00D4B2] text-[#0B132B] font-black'
                                      : theme === 'dark' ? 'border-slate-700 text-slate-400' : 'border-gray-300 text-gray-500'
                                }`}>
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="leading-snug">{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {!lessonQuizChecked ? (
                          <div className="flex justify-end pt-1">
                            <button
                              disabled={lessonQuizOption === null}
                              onClick={() => {
                                setLessonQuizChecked(true);
                                const isCorrect = lessonQuizOption === quiz.correct;
                                setLessonQuizCorrect(isCorrect);
                                triggerHaptic(isCorrect ? 'correct' : 'incorrect');
                              }}
                              className={`px-4.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all ${
                                lessonQuizOption !== null
                                  ? 'bg-[#00D4B2] text-[#0B132B] hover:bg-[#00bda0] cursor-pointer'
                                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                              }`}
                            >
                              Submeter Resposta
                            </button>
                          </div>
                        ) : (
                          <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                            lessonQuizCorrect 
                              ? theme === 'dark'
                                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : theme === 'dark'
                                ? 'bg-red-950/20 border-red-500/30 text-rose-400'
                                : 'bg-red-50 border-red-200 text-red-700'
                          }`}>
                            <div className="font-extrabold uppercase mb-1">
                              {lessonQuizCorrect ? '✓ Absolutamente Correcto!' : '✗ Opção Incorrecta'}
                            </div>
                            <p className="opacity-90">{quiz.tip}</p>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

              </div>

              {/* Bottom Actions footer */}
              <div className={`p-5 border-t flex items-center justify-between sticky bottom-0 z-10 backdrop-blur-md ${
                theme === 'dark'
                  ? 'border-slate-800 bg-slate-900/95 text-white'
                  : 'border-gray-200 bg-white/95 text-gray-900'
              }`}>
                <div className={`text-[11px] font-sans ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'}`}>
                  <span>Progresso do Aluno Salvo Re-activamente</span>
                </div>
                <button
                  onClick={() => setStudyLesson(null)}
                  className="px-6 py-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_4px_12px_rgba(0,212,178,0.2)] cursor-pointer"
                >
                  Concluir & Fechar Aula
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating System-aligned Push Notification Toast wrapper */}
      <AnimatePresence>
        {pushToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, x: 20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 150, damping: 18 }}
            className={`fixed bottom-6 right-6 z-50 max-w-sm w-full p-4.5 rounded-2xl border shadow-2xl backdrop-blur-lg flex items-start space-x-3.5 ${
              theme === 'dark' 
                ? 'bg-[#0B132B]/95 border-slate-800 text-white shadow-[0_12px_40px_rgba(0,0,0,0.5)]' 
                : 'bg-white/95 border-gray-200 text-gray-900 shadow-[0_12px_40px_rgba(0,0,0,0.08)]'
            }`}
          >
            {/* Left aligned icon */}
            <div className={`p-2 rounded-xl shrink-0 ${
              pushToast.type === 'success' 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                : pushToast.type === 'warning'
                  ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                  : 'bg-[#00D4B2]/10 text-[#00D4B2] border border-[#00D4B2]/20'
            }`}>
              <Radio className="w-5 h-5 animate-pulse" />
            </div>

            {/* Content text */}
            <div className="flex-1 space-y-1 text-left min-w-0">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-sans font-black tracking-wider uppercase ${theme === 'dark' ? 'text-white' : 'text-gray-950'}`}>
                  {pushToast.title}
                </span>
                <span className={`text-[8px] font-mono font-bold tracking-widest px-1.5 py-0.5 rounded uppercase ${
                  pushToast.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#00D4B2]/15 text-[#00D4B2]'
                }`}>
                  Sistema
                </span>
              </div>
              <p className={`text-[11px] leading-relaxed font-sans ${theme === 'dark' ? 'text-slate-300' : 'text-gray-600'}`}>
                {pushToast.message}
              </p>
              
              {/* Optional interactive call-to-action */}
              <div className="flex items-center space-x-2 pt-1 font-sans">
                <button
                  onClick={() => {
                    setPushToast(null);
                    triggerHaptic('tap');
                  }}
                  className={`text-[9px] font-extrabold uppercase py-1 px-2.5 rounded transition-all cursor-pointer ${
                    theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  Fechar
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
