import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, MapPin, KeyRound, ArrowRight, ArrowLeft, ShieldCheck, HelpCircle, X, LogIn, UserPlus } from 'lucide-react';
import { User as UserType } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../firebase-init';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

interface ConversionModalProps {
  isOpen: boolean;
  onRegisterSuccess: (user: UserType) => void;
  triggerType: 'lesson' | 'exam' | 'manual';
  isForced?: boolean;
  onClose?: () => void;
}

export const ConversionModal: React.FC<ConversionModalProps> = ({
  isOpen,
  onRegisterSuccess,
  triggerType,
  isForced = false,
  onClose
}) => {
  const [isLoginMode, setIsLoginMode] = useState<boolean>(triggerType === 'manual' ? true : false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState({
    name: '',
    birthdate: '',
    province: 'Maputo Cidade',
    drivingLicense: '',
    email: '',
    password: '',
    selectedLanguage: 'pt',
    role: 'estudante' as 'user' | 'admin' | 'operator' | 'estudante' | 'instrutor' | 'examinador' | 'escola'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const provincesOfMozambique = [
    'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane', 'Sofala',
    'Manica', 'Tete', 'Zambézia', 'Nampula', 'Niassa', 'Cabo Delgado'
  ];

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!formData.name.trim()) {
        setError('Por favor, introduza o seu nome para continuarmos.');
        return;
      }
      if (!formData.birthdate) {
        setError('Por favor, introduza a sua data de nascimento.');
        return;
      }

      // Validar idade mínima de 18 anos
      const today = new Date();
      const birthDate = new Date(formData.birthdate);
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      if (age < 18) {
        setError('Acesso negado: Deve ter uma idade mínima de 18 anos para se habilitar à preparação do exame em Moçambique.');
        return;
      }

      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    setError('');
    if (step === 2) setStep(1);
    if (step === 3) setStep(2);
  };

  const generateLicenseId = (userName: string): string => {
    const parts = userName.trim().toUpperCase().split(/\s+/);
    const initials = parts.map(p => p.charAt(0)).filter(c => /^[A-Z]$/.test(c)).join('');
    const userInitials = initials ? initials.slice(0, 4) : 'MZ';
    const randNum = Math.floor(1000 + Math.random() * 9000);
    return `MOZ-${userInitials}-${randNum}`;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Por favor, insira um e-mail válido.');
      setLoading(false);
      return;
    }
    if (!formData.password) {
      setError('Por favor, introduza a palavra-passe.');
      setLoading(false);
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, formData.email.toLowerCase(), formData.password);
      const uid = userCredential.user.uid;

      // Busca dados completos no Firestore correspondentes ao ID do utilizador
      const userDoc = await getDoc(doc(db, 'users', uid));
      let loggedUser: UserType;

      if (userDoc.exists()) {
        loggedUser = userDoc.data() as UserType;
      } else {
        // Fallback imediato se o utilizador já possui login no Auth mas os dados no Firestore estão em falta
        const mockJWT = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({
          sub: uid,
          email: formData.email.toLowerCase(),
          role: 'user',
          name: userCredential.user.displayName || 'Condutor Moçambicano'
        }))}.signature-mozdrive-2026`;

        loggedUser = {
          id: uid,
          name: userCredential.user.displayName || userCredential.user.email?.split('@')[0] || 'Condutor Moçambicano',
          province: 'Maputo Cidade',
          drivingLicense: 'MOZ-2026-LOGIN',
          email: formData.email.toLowerCase(),
          role: 'user',
          jwtToken: mockJWT,
          createdAt: new Date().toISOString()
        };

        const pathForWrite = 'users';
        try {
          await setDoc(doc(db, pathForWrite, uid), loggedUser);
        } catch (fsErr) {
          handleFirestoreError(fsErr, OperationType.WRITE, `${pathForWrite}/${uid}`);
        }
      }

      setLoading(false);
      onRegisterSuccess(loggedUser);
    } catch (err: any) {
      setLoading(false);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('E-mail ou palavra-passe incorretos. Por favor, tente de novo.');
      } else {
        setError(err.message || 'Erro ao iniciar sessão. Verifique os dados introduzidos.');
      }
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validação final de campos
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setError('Por favor, insira um e-mail válido.');
      setLoading(false);
      return;
    }
    if (formData.password.length < 6) {
      setError('A palavra-passe deve conter pelo menos 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      let userCredential;
      try {
        userCredential = await createUserWithEmailAndPassword(auth, formData.email.toLowerCase(), formData.password);
      } catch (err: any) {
        if (err.code === 'auth/email-already-in-use') {
          // Se já existe do fluxo de criação, tentamos fazer login directamente
          userCredential = await signInWithEmailAndPassword(auth, formData.email.toLowerCase(), formData.password);
        } else {
          throw err;
        }
      }

      const uid = userCredential.user.uid;
      const finalDocId = formData.drivingLicense.trim() || generateLicenseId(formData.name);

      const mockJWT = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(JSON.stringify({
        sub: uid,
        email: formData.email.toLowerCase(),
        role: formData.role,
        name: formData.name
      }))}.signature-mozdrive-2026`;

      const newUser: UserType = {
        id: uid,
        name: formData.name,
        province: formData.province,
        drivingLicense: formData.drivingLicense.trim() ? formData.drivingLicense : finalDocId,
        email: formData.email.toLowerCase(),
        role: formData.role,
        jwtToken: mockJWT,
        birthdate: formData.birthdate,
        createdAt: new Date().toISOString()
      };

      const pathForWrite = 'users';
      try {
        await setDoc(doc(db, pathForWrite, uid), newUser);
      } catch (fsErr) {
        handleFirestoreError(fsErr, OperationType.WRITE, `${pathForWrite}/${uid}`);
      }

      setLoading(false);
      onRegisterSuccess(newUser);
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Erro ao processar as credenciais. Tente novamente.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B132B]/95 overflow-y-auto backdrop-blur-sm">
      {/* Decorative Blur Backing */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(0,212,178,0.1)_0%,_transparent_65%)] pointer-events-none" />

      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 15 }}
        className="relative w-full max-w-md bg-[#1C2541]/90 rounded-2xl border border-[#00D4B2]/30 shadow-[0_0_50px_rgba(0,0,0,0.8)] p-6 text-white overflow-hidden backdrop-blur-md"
      >
        {/* Tech Border Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-[#00D4B2] to-blue-500" />

        {/* Canto superior direito: fechar modal facultativo */}
        {!isForced && onClose && (
          <button 
            type="button"
            onClick={onClose} 
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors bg-white/5 p-1.5 rounded-lg border border-white/5 cursor-pointer hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Tab Switcher entre Registar e Iniciar Sessão */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#0B132B]/80 p-1 rounded-xl border border-white/5 mb-6 text-xs font-mono">
          <button
            type="button"
            onClick={() => {
              setIsLoginMode(false);
              setError('');
            }}
            className={`py-2 rounded-lg font-bold uppercase transition-all flex items-center justify-center space-x-1 ${
              !isLoginMode 
                ? 'bg-[#00D4B2] text-[#0B132B] shadow-md' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Registar-se</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLoginMode(true);
              setError('');
            }}
            className={`py-2 rounded-lg font-bold uppercase transition-all flex items-center justify-center space-x-1 ${
              isLoginMode 
                ? 'bg-[#00D4B2] text-[#0B132B] shadow-md' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Iniciar Sessão</span>
          </button>
        </div>

        {/* Header contextual */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-[#00D4B2]/10 text-[#00D4B2] mb-3 border border-[#00D4B2]/20">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          
          <h2 className="text-xl font-black uppercase tracking-tight text-white mb-2">
            {isLoginMode ? 'Aceder ao Cockpit' : isForced ? 'Limite Gratuito Atingido!' : 'Criar Conta de Condutor'}
          </h2>

          <p className="text-xs text-gray-300 px-2 leading-relaxed font-sans">
            {isLoginMode ? (
              'Introduza o seu e-mail de acesso para repor as estatísticas, rotas e lições guardadas.'
            ) : isForced ? (
              <>Consumiu as suas <span className="text-[#00D4B2] font-black">3 tentativas grátis</span> de {triggerType === 'lesson' ? 'aulas' : 'simuladores'}. Registe-se grátis para desbloquear!</>
            ) : (
              'Crie o seu perfil do MozDrive para iniciar o simulador oficial de código, consultar mapas de multas e desbloquear mais de 40 exames.'
            )}
          </p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs bg-rose-500/15 border border-rose-500/30 text-rose-200 p-3 rounded-xl text-center font-medium font-mono mb-4 flex items-center justify-center space-x-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping inline-block shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}

        {isLoginMode ? (
          /* ================= LOGIN FORM ================= */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">E-MAIL DO CONDUTOR</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-mono">@</span>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="exemplo@netek.co.mz"
                    className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm text-white"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">PALAVRA-PASSE</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Digite a palavra-passe"
                    className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm text-white"
                    required
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl transition-all text-xs font-black uppercase tracking-widest mt-4 shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-[#0B132B] border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <LogIn className="w-4 h-4 mr-2" />
              )}
              <span>Iniciar Sessão</span>
            </button>
          </form>
        ) : (
          /* ================= REGISTER REGISTER FORM (3-STEP) ================= */
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Stepper Progress Bar */}
            <div className="flex items-center justify-between mb-8 px-8 relative">
              <div className="absolute top-1/2 left-8 right-8 h-0.5 bg-gray-700 -translate-y-1/2 z-0" />
              
              {[1, 2, 3].map((num) => (
                <div
                  key={num}
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono transition-colors border ${
                    step >= num
                      ? 'bg-[#00D4B2] text-[#0B132B] border-[#00D4B2]'
                      : 'bg-[#1C2541] text-gray-400 border-gray-600'
                  }`}
                >
                  {num}
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <label className="block text-[10px] font-mono text-gray-300 tracking-wider uppercase font-black">PASSO 1: IDENTIFICAÇÃO DO CONDUTOR</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Identificação ou Nome Completo"
                      className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm text-white"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">DATA DE NASCIMENTO (MÍNIMO 18 ANOS)</label>
                    <input
                      type="date"
                      value={formData.birthdate}
                      onChange={(e) => setFormData({ ...formData, birthdate: e.target.value })}
                      className="w-full bg-[#0B132B] text-white px-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm font-mono select-auto"
                      required
                      disabled={loading}
                    />
                  </div>

                  <div className="bg-[#0B132B]/50 p-3 rounded-xl border border-white/5">
                    <p className="text-[11px] text-gray-400 leading-normal">
                      💡 O seu nome constará dos relatórios de código rodoviário de Moçambique.
                    </p>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <label className="block text-[10px] font-mono text-gray-300 tracking-wider uppercase font-black">PASSO 2: LOCALIZAÇÃO & CARTA</label>
                  
                  {/* Província */}
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm appearance-none"
                      disabled={loading}
                    >
                      {provincesOfMozambique.map((province) => (
                        <option key={province} value={province} className="bg-[#1C2541]">
                          Província de {province}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Carta de condução */}
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-mono font-bold">MZ</span>
                    <input
                      type="text"
                      value={formData.drivingLicense}
                      onChange={(e) => setFormData({ ...formData, drivingLicense: e.target.value.toUpperCase() })}
                      placeholder="N.º de Carta de Condução (Opcional)"
                      className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm"
                      disabled={loading}
                    />
                  </div>
                  <p className="text-[10px] text-gray-400 leading-normal italic">
                    * Se não tiver carta, geramos o seu ID de estudante <strong>MOZ-2026-XXXX</strong> de forma gratuita.
                  </p>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <label className="block text-[10px] font-mono text-gray-300 tracking-wider uppercase font-black">PASSO 3: CATEGORIA & ACESSO</label>
                  
                  {/* Category Role Selector */}
                  <div className="space-y-1.5 text-left mb-2">
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest font-black">A SUA CATEGORIA NO TRÂNSITO</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'estudante', name: 'Estudante', desc: 'Estudos e simulados' },
                        { id: 'instrutor', name: 'Instrutor', desc: 'Aulas e lições' },
                        { id: 'examinador', name: 'Examinador', desc: 'Avaliação prática' },
                        { id: 'escola', name: 'Escola Condução', desc: 'Gestão de candidatos' }
                      ].map((roleOpt) => {
                        const isSel = formData.role === roleOpt.id;
                        return (
                          <button
                            key={roleOpt.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, role: roleOpt.id as any })}
                            className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                              isSel 
                                ? 'bg-[#00D4B2]/15 border-[#00D4B2] text-white font-extrabold' 
                                : 'bg-[#0B132B]/50 border-white/5 hover:border-white/10 text-gray-300'
                            }`}
                          >
                            <span className="text-[10px] font-black block uppercase tracking-tight">{roleOpt.name}</span>
                            <span className="text-[8px] text-gray-400 block leading-tight">{roleOpt.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* E-mail */}
                  <div className="relative">
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="E-mail de Acesso"
                      className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm"
                      required
                      disabled={loading}
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">@</span>
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Palavra-passe (mínimo 6 chars)"
                      className="w-full bg-[#0B132B] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-sm"
                      required
                      disabled={loading}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Nav Buttons */}
            <div className="flex space-x-3 pt-4">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={loading}
                  className="flex items-center justify-center px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors text-xs font-bold uppercase tracking-wider space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Voltar</span>
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={loading}
                  className="flex-1 flex items-center justify-center py-2.5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl transition-colors text-xs font-black uppercase tracking-wider space-x-1 shadow-lg"
                >
                  <span>Seguinte</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center py-2.5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl transition-colors text-xs font-black uppercase tracking-wider space-x-1"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-[#0B132B] border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 mr-1.5" />
                  )}
                  <span>Concluir</span>
                </button>
              )}
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
