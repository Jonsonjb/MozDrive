export interface ExamHistoryEntry {
  id: string; // unique entry id (like composite identifier or timestamp)
  examId: number;
  examTitle: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  completedAt: string;
}

export interface User {
  id: string; // e.g., MOZ-2026-ABCD
  name: string;
  province: string;
  drivingLicense?: string;
  email: string;
  role: 'user' | 'admin' | 'operator' | 'estudante' | 'instrutor' | 'examinador' | 'escola';
  jwtToken?: string;
  createdAt: string;
  avatarUrl?: string;
  isPremium?: boolean;
  birthdate?: string;
  studyStreakCount?: number;
  lastStudyDate?: string;
  examsHistory?: ExamHistoryEntry[];
}

export interface Lesson {
  id: number;
  title: string;
  category: string;
  content: string;
  videoUrl: string;
  imageUrl?: string;
  isPremium: boolean;
  rasteiraTip?: string;
  asset_url?: string;
  asset_type?: 'diagrama' | 'demonstracao_real';
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  isTricky: boolean;
  asset_url?: string;
  asset_type?: 'diagrama' | 'demonstracao_real';
}

export interface ExamSimulator {
  id: number;
  title: string;
  isPremium: boolean;
  questionsCount: number;
  difficulty: 'Fácil' | 'Médio' | 'Difícil';
  questions: QuizQuestion[];
}

export interface RadarAlert {
  id: string;
  province: string;
  type: 'chuva' | 'inundacao' | 'buraco' | 'sinistro';
  description: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: string;
  userEmail: string;
  imageUrl?: string;
}

export interface DocumentExpiry {
  id: string;
  title: string; // e.g. "Manifesto do Carro", "Seguro Automóvel", "Carta de Condução"
  type: 'manifesto' | 'seguro' | 'carta';
  expiryDate: string;
  notified30: boolean;
  notified7: boolean;
  issuingEntity?: string; // e.g. "Autoridade de Viação", "Seguradora Maputo", etc.
  createdAt?: string;     // Date of issuance / creation
  docNumber?: string;     // Unique document register ID
  userId?: string;
}

export interface SobrietyRecord {
  weight: number; // in kg
  gender: 'male' | 'female';
  alcoholGrams: number;
  timeElapsed: number; // in hours
  bloodAlcoholLevel: number; // g/l
  canDrive: boolean;
  arrestRisk: 'Nenhum' | 'Grave' | 'Crime Gravíssimo';
  calculatedAt: string;
}

export interface AccessLog {
  id: string;
  userEmail: string;
  action: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
}

export type LanguageCode = 'pt' | 'vm' | 'ch'; // pt = Português, vm = Emakhuwa, ch = Changana
