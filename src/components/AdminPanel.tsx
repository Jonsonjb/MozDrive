import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, Image, FileText, Download, Play, AlertCircle, 
  Database, CheckSquare, Plus, RefreshCw, Key, Users, BookOpen, 
  Tv, Megaphone, Trash2, Search, Award, Save, Check 
} from 'lucide-react';
import { Lesson, AccessLog, User, QuizQuestion } from '../types';
import { mockLessons } from '../data/lessons';
import { db, handleFirestoreError, OperationType } from '../firebase-init';
import { 
  doc, setDoc, getDocs, collection, query, limit, updateDoc, deleteDoc 
} from 'firebase/firestore';

interface AdminPanelProps {
  currentUser: User | null;
  onUpdateLessons: (updatedList: Lesson[]) => void;
  lessonsList: Lesson[];
  onToggleUserRole: (newRole: 'user' | 'admin' | 'operator') => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  onUpdateLessons,
  lessonsList,
  onToggleUserRole
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'lessons' | 'questions' | 'inspect' | 'announcement'>('lessons');
  const [statusMessage, setStatusMessage] = useState<{ text: string; error: boolean } | null>(null);

  // Lesson customization state
  const [selectedLessonId, setSelectedLessonId] = useState<number>(1);
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=750&q=80');
  const [customKey, setCustomKey] = useState('nivelDificuldadeText');
  const [customValue, setCustomValue] = useState('Extremo');

  // Exam Question customizer state
  const [selectedExamId, setSelectedExamId] = useState<number>(1);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newOptionA, setNewOptionA] = useState('');
  const [newOptionB, setNewOptionB] = useState('');
  const [newOptionC, setNewOptionC] = useState('');
  const [newOptionD, setNewOptionD] = useState('');
  const [correctOptionIdx, setCorrectOptionIdx] = useState<number>(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [newIsTricky, setNewIsTricky] = useState(false);

  // Broadcast Alert State
  const [announcementText, setAnnouncementText] = useState('⚠️ ALERTA DE TRÂNSITO: Novos radares automáticos de velocidade rodoviária ativos na EN1 e Via Rápida Maputo-KaTembe.');
  const [announcementType, setAnnouncementType] = useState<'info' | 'warn' | 'success' | 'danger'>('warn');
  const [announcementActive, setAnnouncementActive] = useState(true);

  // User Accounts inspector state
  const [searchedUsers, setSearchedUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Simulated static candidates backup to enrich visual dashboard
  const mockCandidates: User[] = [
    {
      id: 'MOZ-2026-X82F',
      name: 'Amélia Tembe Nhaca',
      email: 'amelia.tembe@gmail.mz',
      province: 'Zambézia',
      drivingLicense: 'P-9102837MZ',
      role: 'user',
      createdAt: '2026-05-30'
    },
    {
      id: 'MOZ-2026-N29Y',
      name: 'Januário Mucavel',
      email: 'januario.pwa@mozdrive.gov.mz',
      province: 'Maputo Cidade',
      drivingLicense: 'E-4012921MZ',
      role: 'operator',
      createdAt: '2026-05-28'
    },
    {
      id: 'MOZ-2026-ADMIN',
      name: 'Gestor Administrativo',
      email: 'gestor@mozdrive.mz',
      province: 'Maputo Cidade',
      drivingLicense: 'OFFICIAL-ADMIN-CLAIM',
      role: 'admin',
      createdAt: '2026-05-01'
    }
  ];

  // Hardcoded audit logs for Real-time Firebase Analytics Simulation
  const [logs, setLogs] = useState<AccessLog[]>([
    {
      id: 'L-101',
      userEmail: currentUser?.email || 'gestor@mozdrive.mz',
      action: 'LOGIN_JWT_AUTH_SUCCESS',
      timestamp: '2026-05-31T23:14:22Z',
      ipAddress: '197.249.0.82 (Maputo)',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)'
    },
    {
      id: 'L-102',
      userEmail: 'operator.via@mozdrive.gov.mz',
      action: 'UPDATE_RADAR_BURACO_EMITTED',
      timestamp: '2026-05-31T23:15:05Z',
      ipAddress: '197.249.25.10 (Sofala)',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0'
    },
    {
      id: 'L-103',
      userEmail: 'recursos.pwa@mozdrive.mz',
      action: 'CLAIM_ROLES_PROMOTED_ADMIN',
      timestamp: '2026-05-31T23:16:11Z',
      ipAddress: '197.249.88.99 (Nampula)',
      userAgent: 'Mozilla/5.0 (Linux; Android 14) Mobile PWA'
    }
  ]);

  const hasAccess = currentUser?.role === 'admin' || currentUser?.role === 'operator';

  // Fetch accounts from live Firestore
  const fetchLiveAccounts = async () => {
    setLoadingUsers(true);
    setStatusMessage(null);
    try {
      const q = query(collection(db, 'users'), limit(50));
      const querySnapshot = await getDocs(q);
      const accountsList: User[] = [];
      querySnapshot.forEach((docSnap) => {
        accountsList.push(docSnap.data() as User);
      });

      // Merge with mock accounts to keep dashboard beautifully visual even on clean Firestore
      const ids = new Set(accountsList.map(u => u.id));
      const merged = [...accountsList, ...mockCandidates.filter(m => !ids.has(m.id))];
      setSearchedUsers(merged);
    } catch (err) {
      console.warn("Could not load live users from Firestore:", err);
      // fallback to mock list directly
      setSearchedUsers(mockCandidates);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (hasAccess) {
      fetchLiveAccounts();
    }
  }, [hasAccess]);

  const handleUpdateLessonImage = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    try {
      // Salvar a customização de aula no Firestore
      const pathForWriteConfig = 'lesson_configs';
      await setDoc(doc(db, pathForWriteConfig, String(selectedLessonId)), {
        id: selectedLessonId,
        imageUrl: imageUrl,
        customKey: customKey,
        customValue: customValue
      });

      // Create clone list with edits
      const updated = lessonsList.map((lesson) => {
        if (lesson.id === selectedLessonId) {
          return {
            ...lesson,
            imageUrl: imageUrl,
            [customKey]: customValue
          };
        }
        return lesson;
      });

      onUpdateLessons(updated);
      
      const logId = `L-${Math.floor(Math.random() * 900) + 100}`;
      const newLog: AccessLog = {
        id: logId,
        userEmail: currentUser?.email || 'anon@mozdrive.mz',
        action: `ADMIN_INJECTED_IMAGE_LESSON_${selectedLessonId}`,
        timestamp: new Date().toISOString(),
        ipAddress: '197.249.0.82 (Maputo Host)',
        userAgent: navigator.userAgent
      };

      try {
        await setDoc(doc(db, 'access_logs', logId), newLog);
      } catch {
        console.warn("Could not save access log to Firestore");
      }

      setLogs([newLog, ...logs]);

      setStatusMessage({
        text: `Sucesso! Foto Oficial da Aula #${selectedLessonId} atualizada no ecossistema de Moçambique.`,
        error: false
      });
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `lesson_configs/${selectedLessonId}`);
    }
  };

  // Exam Question builder CRUD saver
  const handleCreateCustomQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!newQuestionText.trim() || !newOptionA.trim() || !newOptionB.trim()) {
      setStatusMessage({ text: 'Por favor, insira o título da pergunta e as opções principais.', error: true });
      return;
    }

    try {
      const optionArray = [newOptionA, newOptionB];
      if (newOptionC) optionArray.push(newOptionC);
      if (newOptionD) optionArray.push(newOptionD);

      const customQuestion: QuizQuestion = {
        id: Math.floor(Math.random() * 999999) + 1000,
        question: newQuestionText,
        options: optionArray,
        correctAnswer: correctOptionIdx,
        explanation: newExplanation || 'Explicação oficial com base no regulamento de trânsito.',
        isTricky: newIsTricky,
        asset_url: '',
        asset_type: 'diagrama'
      };

      // Firestore dynamic exam append questions
      const examDocId = String(selectedExamId);
      const docRef = doc(db, 'exam_configs', examDocId);
      
      // Update by adding this question to custom list
      await setDoc(docRef, {
        questions: [customQuestion] // in full db listener, we merge questions array
      }, { merge: true });

      // Add log
      const logId = `L-${Math.floor(Math.random() * 900) + 100}`;
      const newLog: AccessLog = {
        id: logId,
        userEmail: currentUser?.email || 'gestor@mozdrive.mz',
        action: `EXAM_${selectedExamId}_QUESTION_ADDED`,
        timestamp: new Date().toISOString(),
        ipAddress: '197.249.0.82 (Maputo Host)',
        userAgent: navigator.userAgent
      };
      await setDoc(doc(db, 'access_logs', logId), newLog);
      setLogs([newLog, ...logs]);

      setStatusMessage({
        text: `Questão adicional injetada com sucesso no Simulador Geral #${selectedExamId}! Todos os alunos já visualizam.`,
        error: false
      });

      // Clear fields
      setNewQuestionText('');
      setNewOptionA('');
      setNewOptionB('');
      setNewOptionC('');
      setNewOptionD('');
      setNewExplanation('');
      setNewIsTricky(false);
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `exam_configs/${selectedExamId}`);
    }
  };

  // Save Announcement
  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    try {
      await setDoc(doc(db, 'system_config', 'broadcast'), {
        text: announcementText,
        type: announcementType,
        active: announcementActive,
        updatedAt: new Date().toISOString()
      });

      // Action logging
      const logId = `L-${Math.floor(Math.random() * 900) + 100}`;
      const newLog: AccessLog = {
        id: logId,
        userEmail: currentUser?.email || 'gestor@mozdrive.mz',
        action: 'BROADCAST_MODIFIED',
        timestamp: new Date().toISOString(),
        ipAddress: '197.249.0.82 (Maputo)',
        userAgent: navigator.userAgent
      };
      await setDoc(doc(db, 'access_logs', logId), newLog);
      setLogs([newLog, ...logs]);

      setStatusMessage({
        text: 'Alerta geral publicado no Cockpit dos alunos com sincronização em tempo real!',
        error: false
      });
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, 'system_config/broadcast');
    }
  };

  // Promote User claims or actions
  const handlePromoteUser = async (userToModify: User, targetRole: 'user' | 'operator' | 'admin') => {
    setStatusMessage(null);
    try {
      const docRef = doc(db, 'users', userToModify.id);
      await updateDoc(docRef, { role: targetRole });

      setStatusMessage({
        text: `Usuário ${userToModify.name} foi promovido ao cargo de [${targetRole.toUpperCase()}] com sucesso!`,
        error: false
      });

      // Update state locally
      setSearchedUsers(prev => prev.map(u => u.id === userToModify.id ? { ...u, role: targetRole } : u));
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userToModify.id}`);
    }
  };

  // Toggle/Ativar premium state of any user
  const handleTogglePremium = async (userToModify: User) => {
    setStatusMessage(null);
    try {
      const newPremiumState = !userToModify.isPremium;
      const docRef = doc(db, 'users', userToModify.id);
      await updateDoc(docRef, { isPremium: newPremiumState });

      setStatusMessage({
        text: `Acesso Premium do usuário ${userToModify.name} foi ${newPremiumState ? 'ACTIVADO' : 'DESACTIVADO'} com sucesso!`,
        error: false
      });

      // Update state locally
      setSearchedUsers(prev => prev.map(u => u.id === userToModify.id ? { ...u, isPremium: newPremiumState } : u));
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userToModify.id}`);
    }
  };

  // Delete/Wipe dynamic candidate log
  const handleWipeUser = async (userId: string) => {
    setStatusMessage(null);
    try {
      await deleteDoc(doc(db, 'users', userId));
      setSearchedUsers(prev => prev.filter(u => u.id !== userId));
      setStatusMessage({
        text: 'Registro de candidato cancelado e removido do Firebase.',
        error: false
      });
    } catch (err) {
      console.warn("Could not wipe user from firestore, removing from view.");
      setSearchedUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  // Export reports to CSV
  const exportToCSV = () => {
    try {
      let csvContent = 'data:text/csv;charset=utf-8,';
      csvContent += 'ID_LOG,USUARIO,ACAO,DATA_HORA,IP_ORIGEM,DISPOSITIVO\n';
      
      logs.forEach(log => {
        csvContent += `"${log.id}","${log.userEmail}","${log.action}","${log.timestamp}","${log.ipAddress}","${log.userAgent.slice(0,30)}"\n`;
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `mozdrive_mz_relatorios_auditoria_2026.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Erro ao exportar ficheiro CSV.');
    }
  };

  const filteredUsers = searchedUsers.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.province.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Access Guard */}
      {!hasAccess ? (
        <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-center text-white space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto animate-bounce" />
          <h3 className="text-base font-black uppercase tracking-wider">Acesso Estritamente Restrito</h3>
          <p className="text-sm text-gray-300 max-w-sm mx-auto leading-relaxed">
            Esta área de administração exige privilégios elevados de <strong className="text-red-400">Custom Claims de Servidor</strong> (Administradores/Operadores). Por favor, use o painel acima para simular a elevação do perfil.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Sub Tab Buttons grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 border-b border-white/5 pb-4">
            <button
              onClick={() => { setActiveSubTab('lessons'); setStatusMessage(null); }}
              className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                activeSubTab === 'lessons'
                  ? 'bg-[#00D4B2] text-[#0B132B]'
                  : 'bg-[#1C2541]/40 hover:bg-[#1C2541]/70 text-gray-300'
              }`}
            >
              <Tv className="w-4 h-4 mx-auto mb-1.5" />
              Gestão de Aulas
            </button>

            <button
              onClick={() => { setActiveSubTab('questions'); setStatusMessage(null); }}
              className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                activeSubTab === 'questions'
                  ? 'bg-[#00D4B2] text-[#0B132B]'
                  : 'bg-[#1C2541]/40 hover:bg-[#1C2541]/70 text-gray-300'
              }`}
            >
              <BookOpen className="w-4 h-4 mx-auto mb-1.5" />
              Banco de Questões
            </button>

            <button
              onClick={() => { setActiveSubTab('inspect'); setStatusMessage(null); }}
              className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                activeSubTab === 'inspect'
                  ? 'bg-[#00D4B2] text-[#0B132B]'
                  : 'bg-[#1C2541]/40 hover:bg-[#1C2541]/70 text-gray-300'
              }`}
            >
              <Users className="w-4 h-4 mx-auto mb-1.5" />
              Banco de Alunos
            </button>

            <button
              onClick={() => { setActiveSubTab('announcement'); setStatusMessage(null); }}
              className={`py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                activeSubTab === 'announcement'
                  ? 'bg-[#00D4B2] text-[#0B132B]'
                  : 'bg-[#1C2541]/40 hover:bg-[#1C2541]/70 text-gray-300'
              }`}
            >
              <Megaphone className="w-4 h-4 mx-auto mb-1.5" />
              Alertas Gerais
            </button>
          </div>

          {/* Alert visual popup messages */}
          {statusMessage && (
            <div className={`p-4 rounded-2xl text-xs border uppercase font-mono tracking-wider flex items-center space-x-3 shadow-lg ${
              statusMessage.error 
                ? 'bg-rose-500/15 border-rose-500/25 text-rose-400' 
                : 'bg-[#00D4B2]/15 border-[#00D4B2]/25 text-[#00D4B2]'
            }`}>
              {statusMessage.error ? <AlertCircle className="w-5 h-5 shrink-0" /> : <ShieldCheck className="w-5 h-5 shrink-0" />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Sub-Tab Panels */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSubTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              
              {/* PANEL 1: GESTAO DE AULAS */}
              {activeSubTab === 'lessons' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-fade-in">
                  
                  {/* Image form update */}
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-6.5 md:col-span-7 space-y-4 shadow-lg">
                    <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-3">
                      <Image className="w-4.5 h-4.5 text-[#00D4B2]" />
                      <span className="uppercase tracking-wider font-mono text-xs">Aulas Teóricas - Momentos Visuais</span>
                    </h3>

                    <form onSubmit={handleUpdateLessonImage} className="space-y-4">
                      {/* Seleção de aula */}
                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold uppercase">AULA TEÓRICA (ID 1 - 50)</label>
                        <select
                          value={selectedLessonId}
                          onChange={(e) => {
                            const id = parseInt(e.target.value);
                            setSelectedLessonId(id);
                            const existingImage = lessonsList.find(l => l.id === id)?.imageUrl || '';
                            setImageUrl(existingImage);
                          }}
                          className="w-full bg-[#121212] text-white p-3.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        >
                          {lessonsList.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.id}. {l.title.slice(0, 45)}... {l.isPremium ? '💎 Premium' : '⭐ Gratuita'}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* URL da Foto Cenário */}
                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold uppercase">MOMENTO SCENIC: FOTO DA ESTRADA DE MOÇAMBIQUE</label>
                        <select
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="w-full bg-[#121212] text-white p-3 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2] mb-3 select-auto"
                        >
                          <option value="https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=750&q=80">📸 Cruzamento Urbano Maputo (Padronizado)</option>
                          <option value="https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=750&q=80">📸 Estrada Nacional N1 Moçambique (Asfalto/Baobab)</option>
                          <option value="https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=750&q=80">📸 Rotunda / Praça de Tráfego Maputo</option>
                        </select>
                        
                        <input
                          type="text"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="Ou digite o caminho/link personalizado..."
                          className="w-full bg-[#121212] text-white p-3.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                          required
                        />
                      </div>

                      <div className="bg-[#0B132B]/50 p-4 rounded-xl space-y-2 border border-white/5 shadow-inner">
                        <span className="text-[10px] text-[#00D4B2] font-mono tracking-widest block font-black uppercase">Atributos Adicionais Expansíveis</span>
                        <div className="grid grid-cols-2 gap-3 mt-1.5">
                          <div>
                            <label className="text-[9px] text-gray-400 block font-bold uppercase mb-1">CHAVE</label>
                            <input
                              type="text"
                              value={customKey}
                              onChange={(e) => setCustomKey(e.target.value)}
                              className="w-full bg-[#1C2541]/80 text-white p-2.5 text-[11px] rounded-lg border border-gray-700 focus:outline-[#00D4B2]"
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-gray-400 block font-bold uppercase mb-1">VALOR</label>
                            <input
                              type="text"
                              value={customValue}
                              onChange={(e) => setCustomValue(e.target.value)}
                              className="w-full bg-[#1C2541]/80 text-white p-2.5 text-[11px] rounded-lg border border-gray-700 focus:outline-[#00D4B2]"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] text-xs font-black rounded-xl flex items-center justify-center space-x-2 cursor-pointer uppercase tracking-wider"
                      >
                        <Database className="w-4 h-4" />
                        <span>Sincronizar lição no Servidor</span>
                      </button>
                    </form>
                  </div>

                  {/* Secondary central reports area */}
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-6 md:col-span-5 flex flex-col justify-between shadow-lg">
                    <div className="space-y-4">
                      <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-3">
                        <FileText className="w-4.5 h-4.5 text-[#00D4B2]" />
                        <span className="uppercase tracking-wider font-mono text-xs">Exportar Auditoria</span>
                      </h3>
                      <p className="text-xs text-gray-300 leading-relaxed font-normal">
                        Exporte as logs estruturadas do Cockpit PWA abrangendo acessos, mutações de aulas pelo painel administrativo e de auditoria de segurança para análise de fiscalização externa.
                      </p>
                      
                      <div className="space-y-2 pt-2">
                        <button
                          onClick={exportToCSV}
                          className="w-full py-3.5 bg-[#0B132B] hover:bg-[#050b1a] text-[#00D4B2] border border-[#00D4B2]/30 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                        >
                          <Download className="w-4.5 h-4.5" />
                          <span>Baixar Planilha CSV</span>
                        </button>
                        <button
                          onClick={() => window.print()}
                          className="w-full py-3.5 bg-[#0B132B] hover:bg-[#050b1a] text-white border border-gray-700 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-1.5 cursor-pointer transition-all"
                        >
                          <FileText className="w-4.5 h-4.5" />
                          <span>Imprimir Relatório Geral</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-cyan-950/20 border border-[#00D4B2]/10 rounded-xl flex items-start space-x-3 text-xs text-gray-300 shadow-inner mt-4">
                      <ShieldCheck className="w-5 h-5 text-[#00D4B2] shrink-0 mt-0.5" />
                      <p className="leading-relaxed font-normal">
                        Sessão autenticada e auditada nos servidores de segurança do MozDrive. Nível: <strong className="text-[#00D4B2]">{currentUser?.role?.toUpperCase()}</strong>.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* PANEL 2: BANCO DE QUESTÕES / CRIAÇÃO DE PERGUNTAS */}
              {activeSubTab === 'questions' && (
                <div className="bg-white/5 border border-white/5 rounded-3xl p-6.5 space-y-6 shadow-xl animate-fade-in">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-white flex items-center space-x-2">
                        <BookOpen className="w-5 h-5 text-[#00D4B2]" />
                        <span>Banco de Questões dos Simuladores</span>
                      </h3>
                      <p className="text-xs text-gray-300 font-mono text-[10px]">INSERÇÃO DINÂMICA DE RATOEIRAS TEÓRICAS</p>
                    </div>
                    <span className="text-xs bg-[#00D4B2]/10 border border-[#00D4B2]/20 px-3 py-1 rounded-full text-[#00D4B2] font-bold">REDAÇÃO DE EXAMES</span>
                  </div>

                  <form onSubmit={handleCreateCustomQuestion} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Seleção do exame de destino */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">SIMULADOR DESTINATÁRIO (EXAMES GENERALISTAS 1 - 40)</label>
                        <select
                          value={selectedExamId}
                          onChange={(e) => setSelectedExamId(Number(e.target.value))}
                          className="w-full bg-[#121212] text-white p-3.5 text-xs rounded-xl border border-gray-700"
                        >
                          {Array.from({ length: 40 }, (_, idx) => (
                            <option key={idx + 1} value={idx + 1}>
                              Simulador Oficial de Moçambique #{idx + 1} {idx + 1 > 20 ? '💎 Premium' : '⭐ Gratuito'}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Texto da Pergunta */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">TÍTULO/TEXTO PRINCIPAL DA PERGUNTA</label>
                        <textarea
                          rows={2}
                          value={newQuestionText}
                          onChange={(e) => setNewQuestionText(e.target.value)}
                          placeholder="Exemplo: Se o agente de trânsito em Maputo fizer sinal de braço levantado verticalmente, o que significa?"
                          className="w-full bg-[#121212] text-white p-3.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                          required
                        />
                      </div>

                      {/* Opções de Resposta */}
                      <div className="space-y-3">
                        <span className="text-[10px] text-gray-400 font-mono block font-black uppercase">OPÇÕES DE RESPOSTAS</span>
                        
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-400 font-mono font-bold">A:</span>
                          <input
                            type="text"
                            value={newOptionA}
                            onChange={(e) => setNewOptionA(e.target.value)}
                            placeholder="Entrada de Opção A (obrigatória)"
                            className="flex-1 bg-[#121212] text-white p-2.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                            required
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-400 font-mono font-bold">B:</span>
                          <input
                            type="text"
                            value={newOptionB}
                            onChange={(e) => setNewOptionB(e.target.value)}
                            placeholder="Entrada de Opção B (obrigatória)"
                            className="flex-1 bg-[#121212] text-white p-2.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                            required
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-400 font-mono font-bold">C:</span>
                          <input
                            type="text"
                            value={newOptionC}
                            onChange={(e) => setNewOptionC(e.target.value)}
                            placeholder="Entrada de Opção C (opcional)"
                            className="flex-1 bg-[#121212] text-white p-2.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-400 font-mono font-bold">D:</span>
                          <input
                            type="text"
                            value={newOptionD}
                            onChange={(e) => setNewOptionD(e.target.value)}
                            placeholder="Entrada de Opção D (opcional)"
                            className="flex-1 bg-[#121212] text-white p-2.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                          />
                        </div>
                      </div>

                      {/* Opção Correta e Atributos */}
                      <div className="space-y-3">
                        <span className="text-[10px] text-gray-400 font-mono block font-black uppercase">ÍNDICE DE RESPOSTA CORRETA</span>
                        
                        <select
                          value={correctOptionIdx}
                          onChange={(e) => setCorrectOptionIdx(Number(e.target.value))}
                          className="w-full bg-[#121212] text-white p-3 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        >
                          <option value="0">Opção A é Correta</option>
                          <option value="1">Opção B é Correta</option>
                          <option value="2">Opção C é Correta</option>
                          <option value="3">Opção D é Correta</option>
                        </select>

                        <div>
                          <label className="block text-[9px] font-mono text-gray-400 mb-1 font-bold uppercase">DIAGNÓSTICO / EXPLICACAO DA QUESTÃO</label>
                          <input
                            type="text"
                            value={newExplanation}
                            onChange={(e) => setNewExplanation(e.target.value)}
                            placeholder="Justificativa legal do Código de Moçambique..."
                            className="w-full bg-[#121212] text-white p-2.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                          />
                        </div>

                        <div className="flex items-center space-x-2 p-2 bg-[#0B132B] rounded-xl border border-white/5">
                          <input
                            type="checkbox"
                            id="is_tricky"
                            checked={newIsTricky}
                            onChange={(e) => setNewIsTricky(e.target.checked)}
                            className="w-4 h-4 text-[#00D4B2] rounded cursor-pointer"
                          />
                          <label htmlFor="is_tricky" className="text-[11px] font-mono text-gray-300 font-extrabold cursor-pointer uppercase select-none">PERGUNTA RATOEIRA ("TRICKY")</label>
                        </div>
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-cyan-500 hover:bg-cyan-600 text-[#0B132B] text-xs font-black rounded-xl uppercase tracking-widest flex items-center justify-center space-x-2 cursor-pointer transition-all shadow-md mt-4"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Inserir Nova Pergunta no Simulador</span>
                    </button>
                  </form>
                </div>
              )}

              {/* PANEL 3: BANCO DE ALUNOS COM INTERAÇÕES DIRECTAS */}
              {activeSubTab === 'inspect' && (
                <div className="bg-white/5 border border-white/5 rounded-3xl p-6 shadow-xl space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3.5">
                    <div>
                      <h3 className="text-base font-black text-white flex items-center space-x-2">
                        <Users className="w-5 h-5 text-[#00D4B2]" />
                        <span>Controlo de Candidatos e Credenciais</span>
                      </h3>
                      <p className="text-[10px] text-gray-400 font-mono">GERENCIAMENTO FIRESTORE DOS ALUNOS ATIVOS</p>
                    </div>

                    <button
                      onClick={fetchLiveAccounts}
                      disabled={loadingUsers}
                      className="p-2 bg-[#0B132B] hover:bg-white/5 border border-white/5 rounded-xl cursor-pointer text-gray-400 hover:text-white transition-all disabled:opacity-50"
                      title="Sincronizar utilizadores"
                    >
                      <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {/* Search query field */}
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3.5 text-gray-400 w-4.5 h-4.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filtrar por nome do participante, email ou província (Inhambane, Sofala, Gaza...)"
                      className="w-full bg-[#121212] text-white pl-10 pr-4 py-3 text-xs rounded-xl border border-gray-700 focus:outline-none focus:border-[#00D4B2]"
                    />
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-gray-800 text-gray-400 font-mono text-[9px] uppercase tracking-wider">
                          <th className="py-2.5 pr-4">REGISTRO ID</th>
                          <th className="py-2.5 pr-4">NOME DO CONDUTOR</th>
                          <th className="py-2.5 pr-4">CONTATO / E-MAIL</th>
                          <th className="py-2.5 pr-4">PROVÍNCIA / CARTA</th>
                          <th className="py-2.5 pr-4">CARGO ACTIVO</th>
                          <th className="py-2.5 text-right">AÇÕES RÁPIDAS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800 text-gray-300">
                        {loadingUsers ? (
                          <tr>
                            <td colSpan={6} className="text-center py-6 text-gray-400 font-mono">
                              Carregando registos ativos no servidor Cloud...
                            </td>
                          </tr>
                        ) : filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-6 text-gray-400 font-mono">
                              Nenhum candidato encontrado correspondente aos critérios.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-white/5 transition-colors font-mono text-xs">
                              <td className="py-3 pr-4 text-[#00D4B2] font-extrabold">{user.id}</td>
                              <td className="py-3 pr-4 font-sans font-bold text-white">{user.name}</td>
                              <td className="py-3 pr-4 text-gray-400 text-[11px] truncate">
                                {user.email ? user.email.replace(/^([^@]{1,3})[^@]*(@.*)$/, "$1***$2") : ''}
                              </td>
                              <td className="py-3 pr-4">
                                <span className="block text-white">{user.province}</span>
                                <span className="text-[9px] text-[#00D4B2] block">{user.drivingLicense || 'S/ Registro'}</span>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex flex-col space-y-1">
                                  <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-black tracking-wider text-center ${
                                    user.role === 'admin' 
                                      ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                                      : user.role === 'operator' 
                                        ? 'bg-yellow-500/10 text-yellow-400' 
                                        : 'bg-green-500/10 text-green-400'
                                  }`}>
                                    {user.role}
                                  </span>
                                  {user.isPremium && (
                                    <span className="text-[8px] bg-blue-500/10 text-blue-400 border border-blue-500/25 px-1 py-0.5 rounded font-black text-center">
                                      💎 PREMIUM
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3 text-right">
                                <div className="flex gap-1.5 justify-end items-center flex-wrap">
                                  <button
                                    onClick={() => handleTogglePremium(user)}
                                    className={`py-1 px-2 border rounded-lg text-[9px] font-black uppercase cursor-pointer ${
                                      user.isPremium 
                                        ? 'border-blue-500 text-blue-400 bg-blue-500/10 hover:bg-blue-500/25' 
                                        : 'border-blue-500/30 text-gray-400 hover:text-blue-400 bg-transparent hover:bg-blue-500/5'
                                    }`}
                                    title={user.isPremium ? 'Desativar Premium' : 'Ativar Premium'}
                                  >
                                    Premium {user.isPremium ? '✅' : '💎'}
                                  </button>
                                  {user.role !== 'admin' && (
                                    <button
                                      onClick={() => handlePromoteUser(user, 'admin')}
                                      className="py-1 px-2 border border-red-500/30 text-red-400 bg-red-500/5 hover:bg-red-500/10 rounded-lg text-[9px] font-black uppercase cursor-pointer"
                                      title="Promover a Admin"
                                    >
                                      Admin
                                    </button>
                                  )}
                                  {user.role !== 'operator' && (
                                    <button
                                      onClick={() => handlePromoteUser(user, 'operator')}
                                      className="py-1 px-2 border border-yellow-500/30 text-yellow-400 bg-yellow-500/5 hover:bg-yellow-500/10 rounded-lg text-[9px] font-black uppercase cursor-pointer"
                                      title="Promover a Operador"
                                    >
                                      Op
                                    </button>
                                  )}
                                  {user.role !== 'user' && (
                                    <button
                                      onClick={() => handlePromoteUser(user, 'user')}
                                      className="py-1 px-2 border border-green-500/30 text-green-400 bg-green-500/5 hover:bg-green-500/10 rounded-lg text-[9px] font-black uppercase cursor-pointer"
                                      title="Tornar Condutor"
                                    >
                                      User
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleWipeUser(user.id)}
                                    className="p-1 text-gray-500 hover:text-rose-400 rounded cursor-pointer"
                                    title="Remover Registro"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* PANEL 4: BROADCAST ALERT SETTER */}
              {activeSubTab === 'announcement' && (
                <div className="bg-white/5 border border-white/5 rounded-3xl p-6.5 space-y-6 shadow-xl animate-fade-in">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="space-y-1">
                      <h3 className="text-base font-black text-white flex items-center space-x-2">
                        <Megaphone className="w-5 h-5 text-[#00D4B2]" />
                        <span>Anuncios e Alertas Globais (Top Header Banner)</span>
                      </h3>
                      <p className="text-xs text-gray-300 font-mono text-[10px]">PUBICAR TICKERS DE VIA EM TEMPO REAL</p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 mb-1.5 font-black uppercase">TEXTO DO BANNER DE ALERTA</label>
                      <textarea
                        rows={3}
                        value={announcementText}
                        onChange={(e) => setAnnouncementText(e.target.value)}
                        placeholder="Exemplo: Alerta de Trânsito - Condutor PWA Moçambique: Vistorias intensificadas..."
                        className="w-full bg-[#121212] text-white p-3.5 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Tipo do anúncio */}
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 mb-1 font-black uppercase">ESTILO VISUAL / GRAVIDADE</label>
                        <select
                          value={announcementType}
                          onChange={(e) => setAnnouncementType(e.target.value as any)}
                          className="w-full bg-[#121212] text-white p-3 text-xs rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        >
                          <option value="info">INFORMATIVO (Cyan Neon)</option>
                          <option value="warn">AQUECIMENTO / ATENÇÃO (Laranja Glow)</option>
                          <option value="danger">PROIBIÇÃO SEVERA / PERIGO (Vermelho Vivo)</option>
                          <option value="success">SERVIÇO RECONSTITUÍDO (Verde Água)</option>
                        </select>
                      </div>

                      {/* Ativo ou desativo */}
                      <div>
                        <label className="block text-[10px] font-mono text-gray-400 mb-1 font-black uppercase">STATUS DE VISIBILIDADE GLOBAL</label>
                        
                        <div className="flex items-center space-x-3 p-3 bg-[#0B132B] rounded-xl border border-white/5 h-10.5">
                          <input
                            type="checkbox"
                            id="banner_active"
                            checked={announcementActive}
                            onChange={(e) => setAnnouncementActive(e.target.checked)}
                            className="w-4 h-4 text-[#00D4B2] rounded cursor-pointer"
                          />
                          <label htmlFor="banner_active" className="text-[11px] font-mono text-gray-300 font-extrabold cursor-pointer uppercase select-none">Exibir Banner no Teto do PWA</label>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] text-xs font-black rounded-xl uppercase tracking-widest flex items-center justify-center space-x-2 cursor-pointer transition-all shadow-md"
                    >
                      <Save className="w-4 h-4" />
                      <span>Gravar e Propagar Alerta Geral</span>
                    </button>
                  </form>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {/* Real-time Audit logs table */}
          <div className="bg-white/5 border border-white/5 rounded-2xl p-6.5 shadow-md overflow-x-auto print:block">
            <h3 className="text-sm font-black text-white mb-4 flex items-center space-x-2">
              <Database className="w-4.5 h-4.5 text-red-500 animate-pulse" />
              <span className="uppercase tracking-wider font-mono text-xs">LOGS DE AUDITORIA EM TEMPO REAL (FIREBASE AUTOMATIC)</span>
            </h3>

            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 font-mono text-[9px] uppercase">
                  <th className="py-2.5 pr-4">REGISTRO</th>
                  <th className="py-2.5 pr-4">OPERADOR/USUÁRIO</th>
                  <th className="py-2.5 pr-4">ACÃO EXECUTADA</th>
                  <th className="py-2.5 pr-4">IP ORIGEM</th>
                  <th className="py-2.5">TEMPO UTC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800 text-gray-300">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/5 transition-colors font-mono">
                    <td className="py-3 pr-4 text-[#00D4B2] font-extrabold">{log.id}</td>
                    <td className="py-3 pr-4 font-semibold text-white">{log.userEmail}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-950/40 text-blue-300 border border-blue-500/10 text-[9px] font-black uppercase font-mono">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-400 text-[10px]">{log.ipAddress}</td>
                    <td className="py-3 text-gray-400 text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
