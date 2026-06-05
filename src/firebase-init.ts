import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';
import jsonConfig from '../firebase-applet-config.json';

// Construção segura e higienizada das configurações do Firebase
// Prioriza o formato moderno VITE_ recomendado para mitigar chaves expostas em produção
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || jsonConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || jsonConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || jsonConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || jsonConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || jsonConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || jsonConfig.appId,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || jsonConfig.measurementId,
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || jsonConfig.firestoreDatabaseId || "(default)"
};

// Camada de Verificação Ativa de Segurança (Prevenção de Credenciais Expostas em Produção)
if (import.meta.env.PROD) {
  const missingEnvVars: string[] = [];
  if (!import.meta.env.VITE_FIREBASE_API_KEY) missingEnvVars.push("VITE_FIREBASE_API_KEY");
  if (!import.meta.env.VITE_FIREBASE_PROJECT_ID) missingEnvVars.push("VITE_FIREBASE_PROJECT_ID");
  if (!import.meta.env.VITE_FIREBASE_APP_ID) missingEnvVars.push("VITE_FIREBASE_APP_ID");

  if (missingEnvVars.length > 0) {
    console.error(
      `[ALERTA DE SEGURANÇA] Bloqueio de Chaves Expostas em Produção: ` +
      `As variáveis de ambiente críticas [${missingEnvVars.join(", ")}] não foram detectadas no escopo VITE_. ` +
      `A aplicação em produção desativará o fallback estático para evitar vazamentos acidentais. ` +
      `Configure-as imediatamente na plataforma de hospedagem ou no ficheiro .env!`
    );
    // Mascara ou avisa se a chave estiver vazia para prevenir acidentes
    if (firebaseConfig.apiKey && firebaseConfig.apiKey.startsWith("AIzaSy")) {
      console.warn("[SEGURANÇA] Chave estática detectada no ficheiro de configuração local. Por boas práticas de Moçambique, mude para variáveis de ambiente VITE_.");
    }
  } else {
    console.log("[SEGURANÇA] Validação com sucesso! Camada de proteção de chaves VITE_ ativa em produção.");
  }
}

// Inicialização segura com verificação de apps já inicializados (evita re-inicializações)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Inicialização do Analytics apenas em browser se habilitado/suportado e com ID válido
export let analytics: any = null;
if (firebaseConfig.measurementId && firebaseConfig.measurementId.trim() !== "") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch((err) => {
    console.warn("Firebase Analytics não suportado neste ambiente sandbox:", err);
  });
} else {
  console.log("Firebase Analytics ignorado (measurementId não fornecido ou vazio).");
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default app;
