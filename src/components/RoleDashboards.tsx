import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Calendar, ClipboardList, PlusCircle, Wrench, ShieldAlert, CheckCircle2,
  AlertTriangle, Award, Sparkles, TrendingUp, DollarSign, Plus, Check, Play, BookOpen
} from 'lucide-react';
import { User as UserType } from '../types';

interface RoleDashboardsProps {
  currentUser: UserType | null;
  theme: 'dark' | 'light';
  triggerHaptic?: (type: 'tap' | 'success' | 'warning' | 'error') => void;
}

export function RoleDashboards({ currentUser, theme, triggerHaptic }: RoleDashboardsProps) {
  const currentRole = currentUser?.role || 'estudante';

  const runHaptic = (type: 'tap' | 'success' | 'warning' | 'error') => {
    if (triggerHaptic) triggerHaptic(type);
  };

  switch (currentRole) {
    case 'instrutor':
      return <InstructorDashboard theme={theme} runHaptic={runHaptic} currentUser={currentUser} />;
    case 'examinador':
      return <ExaminerDashboard theme={theme} runHaptic={runHaptic} currentUser={currentUser} />;
    case 'escola':
      return <SchoolDashboard theme={theme} runHaptic={runHaptic} currentUser={currentUser} />;
    default:
      return (
        <div className="frosted-glass rounded-3xl p-6 border border-white/5 text-center space-y-3">
          <Sparkles className="w-8 h-8 text-[#00D4B2] mx-auto animate-pulse" />
          <h3 className="text-white font-extrabold text-base uppercase">Área do Estudante</h3>
          <p className="text-gray-400 text-xs">
            Como Estudante, tem acesso completo às lições teóricas do cockpit e aos simuladores de prova oficial. Para alterar o seu perfil, aceda à barra de perfil no topo.
          </p>
        </div>
      );
  }
}

/* ========================================================================= */
/* 1. INSTRUCTOR DASHBOARD (PAINEL DO INSTRUTOR) */
/* ========================================================================= */
function InstructorDashboard({ theme, runHaptic, currentUser }: { theme: 'dark' | 'light'; runHaptic: any; currentUser: UserType | null }) {
  const [schedules, setSchedules] = useState<any[]>(() => {
    const saved = localStorage.getItem('mozdrive_instructor_classes');
    return saved ? JSON.parse(saved) : [
      { id: 1, topic: 'Mecânica Geral dos Motores', date: 'Hoje às 14:00', room: 'Sala A', students: 12 },
      { id: 2, topic: 'Sinalização e Prioridades em Cruzamentos', date: 'Amanhã às 09:30', room: 'Sala B', students: 18 },
      { id: 3, topic: 'Comportamento Cívico e Álcool', date: '08 de Junho às 11:00', room: 'Anfiteatro', students: 25 },
    ];
  });

  const [newTopic, setNewTopic] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newRoom, setNewRoom] = useState('Sala A');

  const [candidates, setCandidates] = useState([
    { id: 'CAND-921', name: 'Alcina Tembe', testsDone: 15, avgScore: 18, status: 'Apta' },
    { id: 'CAND-842', name: 'Mateus Chichava', testsDone: 12, avgScore: 16.5, status: 'Pronto' },
    { id: 'CAND-749', name: 'Sheila Macamo', testsDone: 8, avgScore: 14.2, status: 'Necessita Estudo' },
    { id: 'CAND-298', name: 'Zacarias Chilundo', testsDone: 4, avgScore: 12, status: 'Fraca' },
  ]);

  const saveSchedules = (updated: any[]) => {
    setSchedules(updated);
    localStorage.setItem('mozdrive_instructor_classes', JSON.stringify(updated));
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim() || !newDate.trim()) return;
    runHaptic('success');
    const updated = [
      ...schedules,
      {
        id: Date.now(),
        topic: newTopic,
        date: newDate,
        room: newRoom,
        students: Math.floor(5 + Math.random() * 20)
      }
    ];
    saveSchedules(updated);
    setNewTopic('');
    setNewDate('');
  };

  const handleRemoveSchedule = (id: number) => {
    runHaptic('tap');
    const updated = schedules.filter(s => s.id !== id);
    saveSchedules(updated);
  };

  return (
    <div className="space-y-6">
      {/* Overview stats header */}
      <div className="frosted-glass rounded-3xl p-6 border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00D4B2]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-1">
          <span className="text-xs font-mono font-bold text-[#00D4B2] uppercase tracking-widest flex items-center space-x-1.5">
            <Award className="w-5 h-5 text-[#00D4B2]" />
            <span>Painel do Instrutor / Professor de Condução</span>
          </span>
          <h3 className="text-white font-extrabold text-lg uppercase tracking-tight">
            Bem-vindo ao seu Gabinete Pedagógico, {currentUser?.name}
          </h3>
          <p className="text-gray-300 text-xs leading-relaxed max-w-2xl">
            Acompanhe o percurso teórico dos seus instruendos rodoviários. Planeie lições preventivas e confira as estatísticas de fixação.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: SCHEDULES PLANNER (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-[#00D4B2]" />
                <h4 className="text-white font-black text-xs uppercase tracking-wider">Agendas de Aulas Práticas & Teóricas</h4>
              </div>
              <span className="text-[10px] font-mono bg-white/5 text-gray-400 px-2 py-0.5 rounded tracking-widest uppercase">
                {schedules.length} Agendados
              </span>
            </div>

            {/* List of schedules */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-thin pr-1">
              <AnimatePresence mode="popLayout">
                {schedules.map((sched) => (
                  <motion.div
                    key={sched.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-3.5 rounded-2xl bg-[#0B132B]/60 border border-white/5 flex items-center justify-between"
                  >
                    <div className="space-y-1 min-w-0 pr-4">
                      <span className="text-xs font-extrabold text-white uppercase block truncate">{sched.topic}</span>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-gray-400 font-mono">
                        <span>🕒 {sched.date}</span>
                        <span>📍 {sched.room}</span>
                        <span>👥 {sched.students} Alunos</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveSchedule(sched.id)}
                      className="text-[10px] text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded-lg border border-red-500/15 transition-all cursor-pointer"
                    >
                      Desmarcar
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Form to add schedule */}
            <form onSubmit={handleAddSchedule} className="pt-4 border-t border-white/5 space-y-3 text-xs">
              <span className="block text-[10px] font-mono text-[#00D4B2] uppercase tracking-wider font-extrabold">Adicionar Nova Aula</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Tema da lição (ex: Prioridade)"
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  className="bg-[#0B132B]/80 text-white rounded-xl border border-white/5 px-3 py-2 focus:outline-none focus:border-[#00D4B2]"
                  required
                />
                <input
                  type="text"
                  placeholder="Data/Hora (ex: Segunda 15:00)"
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="bg-[#0B132B]/80 text-white rounded-xl border border-white/5 px-3 py-2 focus:outline-none focus:border-[#00D4B2]"
                  required
                />
                <select
                  value={newRoom}
                  onChange={e => setNewRoom(e.target.value)}
                  className="bg-[#0B132B]/80 text-white rounded-xl border border-white/5 px-3 py-2 focus:outline-none focus:border-[#00D4B2] sm:col-span-2"
                >
                  <option value="Sala A Teorica">Sala A (Teorica Básica)</option>
                  <option value="Sala B Mecanica">Sala B (Mecânica e Simuladores PWA)</option>
                  <option value="Anfiteatro Rodoviário">Anfiteatro Rodoviário Principal</option>
                  <option value="Pista Prática Externa">Pista Prática de Condução</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl font-black uppercase text-[10.5px] tracking-wide transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Agendar Aula no Calendário</span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: STUDENTS WATCH DOG LIST (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 space-y-4">
            <div className="border-b border-white/5 pb-3 flex items-center space-x-2">
              <Users className="w-4 h-4 text-[#00D4B2]" />
              <h4 className="text-white font-black text-xs uppercase tracking-wider">Aproveitamento Global dos Candidatos</h4>
            </div>

            <div className="space-y-3">
              {candidates.map((cand) => (
                <div key={cand.id} className="p-3 rounded-2xl bg-[#0B132B]/40 border border-white/5 flex justify-between items-center text-xs">
                  <div className="space-y-1">
                    <span className="text-white font-semibold block">{cand.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono italic">{cand.id} | {cand.testsDone} Exames Concluídos</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[#00D4B2] font-mono font-black block">{cand.avgScore} valores</span>
                    <span className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded tracking-wide font-extrabold uppercase ${
                      cand.status === 'Apta' || cand.status === 'Pronto'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : cand.status === 'Necessita Estudo'
                          ? 'bg-amber-400/10 text-amber-400'
                          : 'bg-red-500/15 text-red-400'
                    }`}>
                      {cand.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Pedagogy Warning */}
            <div className="bg-[#00D4B2]/5 border border-dashed border-[#00D4B2]/20 p-3 rounded-2xl text-[10.5px] text-gray-300 leading-relaxed">
              💡 <strong>Instruções Pedagógicas:</strong> Use os relatórios personalizados dos alunos para focar nos temas onde o índice de erro em simuladores superou 30% (geralmente prioridade em rotundas e sinais).
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ========================================================================= */
/* 2. EXAMINER DASHBOARD (PAINEL DO EXAMINADOR PRÁTICO) */
/* ========================================================================= */
function ExaminerDashboard({ theme, runHaptic, currentUser }: { theme: 'dark' | 'light'; runHaptic: any; currentUser: UserType | null }) {
  const [candidateName, setCandidateName] = useState('Mariano Jerónimo');
  const [candidateId, setCandidateId] = useState('PROVA-PRAT-2026-A');
  const [penaltyPoints, setPenaltyPoints] = useState<Record<string, number>>({
    'controles': 0, // Mirros and seating (2 max)
    'embreagem': 0, // Clutch control (2 max)
    'contorno': 0, // Turning curb (3 max)
    'stalling': 0, // Engine dying (2 max)
    'speeding': 0, // Fast acceleration (3 max)
    'estacionar': 0, // Parallel Park (4 max)
  });

  const [graveFail, setGraveFail] = useState(false); // Direct fail check
  const [examResult, setExamResult] = useState<any | null>(null);

  const calculateScore = () => {
    // Total max is 20 points
    const sumPenalties: number = Object.values(penaltyPoints).reduce<number>((acc: number, v: any) => acc + (v as number), 0);
    const score = Math.max(0, 20 - sumPenalties);
    
    // Custom logic: if direct failure check, or score < 16, then Reprovado.
    const isPass = !graveFail && score >= 16;
    return { score, isPass, totalPenalties: sumPenalties };
  };

  const currentStatus = calculateScore();

  const handleApplyPenalty = (id: string, amount: number) => {
    runHaptic('tap');
    setPenaltyPoints(prev => ({
      ...prev,
      [id]: prev[id] === amount ? 0 : amount
    }));
  };

  const handleGenerateReport = () => {
    runHaptic('success');
    const finalState = calculateScore();
    setExamResult({
      candidate: candidateName,
      code: candidateId,
      score: finalState.score,
      passed: finalState.isPass,
      graveFail: graveFail,
      penaltiesCount: finalState.totalPenalties,
      date: new Date().toLocaleDateString('pt')
    });
  };

  const handleResetExam = () => {
    runHaptic('tap');
    setCandidateName('');
    setCandidateId(`PROVA-PRAT-${Math.floor(1000 + Math.random() * 9000)}`);
    setPenaltyPoints({
      'controles': 0,
      'embreagem': 0,
      'contorno': 0,
      'stalling': 0,
      'speeding': 0,
      'estacionar': 0,
    });
    setGraveFail(false);
    setExamResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="frosted-glass rounded-3xl p-6 border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00D4B2]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-1">
          <span className="text-xs font-mono font-bold text-[#00D4B2] uppercase tracking-widest flex items-center space-x-1.5">
            <ClipboardList className="w-5 h-5 text-[#00D4B2]" />
            <span>Ficha Prática de Avaliação de Condução</span>
          </span>
          <h3 className="text-white font-extrabold text-lg uppercase tracking-tight">
            Painel Oficial do Examinador, {currentUser?.name}
          </h3>
          <p className="text-gray-300 text-xs leading-relaxed max-w-2xl">
            Realize avaliações práticas estandardizadas no veículo simulado. Controle infracções em tempo real e emita a grelha de pontuação.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: PENALIZATION REGISTER (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 space-y-4">
            <div className="border-b border-white/5 pb-3 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <span className="text-xs font-mono text-gray-500 uppercase font-black">REGISTAR INFRAÇÕES PRÁTICAS</span>
              <button
                onClick={handleResetExam}
                className="text-[9px] font-bold uppercase tracking-wide border border-white/10 hover:border-white/20 bg-white/5 text-gray-400 hover:text-white px-2.5 py-1 rounded-xl transition-all cursor-pointer text-right shrink-0"
              >
                Limpar Grelha
              </button>
            </div>

            {/* Candidate Metadata Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block font-black">NOME DO EXAMINANDO</label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={e => setCandidateName(e.target.value)}
                  placeholder="Nome do candidato"
                  className="w-full bg-[#0B132B] border border-white/5 text-white rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block font-black">CÓDIGO DA PROVA</label>
                <input
                  type="text"
                  value={candidateId}
                  onChange={e => setCandidateId(e.target.value)}
                  placeholder="Ex: EXAME-PR-9922"
                  className="w-full bg-[#0B132B] border border-white/5 text-white font-mono rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>
            </div>

            {/* Checklist of minor/major penalty checkboxes */}
            <div className="space-y-3 pt-2 text-left">
              <span className="block text-[10px] font-mono text-[#00D4B2] uppercase tracking-wider font-extrabold pb-1">INFRACÇÕES DETECTADAS</span>
              
              {[
                { id: 'controles', label: 'Não regulou retrovisores / posição do assento', points: 2, cat: 'Preparação do Veículo' },
                { id: 'embreagem', label: 'Uso incorreto ou fricção excessiva da embraiagem', points: 2, cat: 'Sincronia' },
                { id: 'stalling', label: 'Deixou o motor "ir abaixo" / Paragem imprevista', points: 2, cat: 'Controle de Caixa' },
                { id: 'contorno', label: 'Errou trajeto no cruzamento ou subiu passeio ligeiro', points: 3, cat: 'Direcionamento' },
                { id: 'speeding', label: 'Aceleração abrupta inapropriada ou rotação excessiva', points: 3, cat: 'Estilo de Condução' },
                { id: 'estacionar', label: 'Falhou o alinhamento de estacionamento / Baliza', points: 4, cat: 'Manobrabilidade' },
              ].map((item) => {
                const isActive = penaltyPoints[item.id] > 0;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleApplyPenalty(item.id, item.points)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isActive 
                        ? 'bg-amber-500/10 border-amber-500/30' 
                        : 'bg-[#0B132B]/50 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono text-amber-500 font-bold uppercase">{item.cat}</span>
                      <p className="text-xs text-white leading-tight font-medium">{item.label}</p>
                    </div>
                    <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded tracking-wide ${
                      isActive ? 'bg-amber-500 text-[#0B132B]' : 'bg-white/5 text-gray-400'
                    }`}>
                      -{item.points} pts
                    </span>
                  </div>
                );
              })}

              {/* DIRECT FAILURE PENALTY */}
              <div
                onClick={() => setGraveFail(!graveFail)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  graveFail 
                    ? 'bg-red-500/15 border-red-500/40 animate-pulse' 
                    : 'bg-red-500/5 border-dashed border-red-500/15 hover:border-red-500/30'
                }`}
              >
                <div className="space-y-1">
                  <span className="text-[9.5px] font-mono text-red-400 font-extrabold uppercase flex items-center space-x-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>ALERTA DE SEGURANÇA</span>
                  </span>
                  <p className="text-xs text-gray-200">
                    <strong>FALHA GRAVE DIRETA:</strong> Transposição de sinal vermelho, desrespeito de STOP físico, colisão de lancil ou não colocação do cinto de segurança.
                  </p>
                </div>
                <div className={`h-5 w-5 rounded border-2 shrink-0 ${graveFail ? 'border-red-500 bg-red-500/30' : 'border-red-500/20'}`} />
              </div>
            </div>

            <button
              onClick={handleGenerateReport}
              disabled={!candidateName.trim()}
              className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                candidateName.trim()
                  ? 'bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B]'
                  : 'bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Emitir Classificação Prática</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE EXAMINATION SCORE BOARD (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 h-full flex flex-col justify-between text-center space-y-4">
            
            <div>
              <div className="border-b border-white/5 pb-3 mb-4 text-left">
                <span className="text-[10.5px] font-mono text-gray-500 uppercase font-black">PAINEL DIGITAL EM TEMPO REAL</span>
              </div>

              {/* Grading Ring graph */}
              <div className="py-6 flex flex-col items-center justify-center space-y-3">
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
                      className={`fill-none transition-all duration-300 ${
                        graveFail 
                          ? 'stroke-red-500' 
                          : currentStatus.score >= 18 
                            ? 'stroke-emerald-400' 
                            : currentStatus.score >= 16 
                              ? 'stroke-cyan-400' 
                              : 'stroke-amber-400'
                      }`}
                      strokeWidth="8"
                      strokeDasharray={301.6}
                      strokeDashoffset={301.6 - (301.6 * currentStatus.score) / 20}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-mono font-black text-white">
                      {graveFail ? '00' : currentStatus.score}
                    </span>
                    <span className="text-[8px] text-gray-450 uppercase font-bold tracking-tight">De 20 Valores</span>
                  </div>
                </div>

                <div className="pt-2 text-center">
                  <span className={`text-xs font-mono font-black tracking-widest px-2.5 py-1 rounded uppercase ${
                    currentStatus.isPass ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {currentStatus.isPass ? 'APROVADO ✓' : 'REPROVADO ❌'}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-2 max-w-xs leading-normal">
                    * Requisitos mínimos: Pontuação igual ou superior a 16 valores e nenhuma falta direta gravíssima.
                  </p>
                </div>
              </div>
            </div>

            {/* RENDERING FINAL CERTIFICATE MODAL STATEMENT */}
            {examResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#050B1A]/80 border border-white/5 rounded-2xl p-4.5 text-left text-xs space-y-2.5"
              >
                <div className="flex justify-between items-center text-[9px] font-mono pb-1 border-b border-white/5">
                  <span className="text-gray-400">PAINEIS DE AUDITORIA DE EXAMES</span>
                  <span className="text-[#00D4B2] font-black">{examResult.date}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-gray-400 uppercase block">Candidato Avaliado</span>
                  <strong className="text-white text-sm block uppercase tracking-tight font-black">{examResult.candidate}</strong>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[10px] bg-white/5 p-2 rounded-xl">
                  <div>
                    <span className="text-gray-400 block text-[8px] uppercase">Código Reserva</span>
                    <span className="text-white font-bold">{examResult.code}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[8px] uppercase">Resultado Final</span>
                    <span className={`font-black uppercase ${examResult.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                      {examResult.passed ? `APTO (${examResult.score}/20)` : 'APROVADO: NÃO'}
                    </span>
                  </div>
                </div>
                <p className="text-[9.5px] text-gray-400 leading-relaxed italic text-center">
                  "Classificação emitida e autenticada digitalmente no painel do examinador certificado na plataforma."
                </p>
              </motion.div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

/* ========================================================================= */
/* 3. SCHOOL DASHBOARD (PAINEL DA ESCOLA DE CONDUÇÃO) */
/* ========================================================================= */
function SchoolDashboard({ theme, runHaptic, currentUser }: { theme: 'dark' | 'light'; runHaptic: any; currentUser: UserType | null }) {
  const [candidates, setCandidates] = useState<any[]>(() => {
    const saved = localStorage.getItem('mozdrive_school_students');
    return saved ? JSON.parse(saved) : [
      { id: 'MOZ-ESC-4821', name: 'Zelia Francisco', licenseClass: 'Ligeiro (B)', registeredAt: '01/06/2026', paid: true },
      { id: 'MOZ-ESC-1932', name: 'Hermínio Tembe', licenseClass: 'Pesado (C)', registeredAt: '03/06/2026', paid: true },
      { id: 'MOZ-ESC-3912', name: 'Anabela Matola', licenseClass: 'Profissional (D)', registeredAt: 'A de hoje', paid: false },
    ];
  });

  const [newName, setNewName] = useState('');
  const [newClass, setNewClass] = useState('Ligeiro (B)');
  const [hasPaid, setHasPaid] = useState(true);

  const saveCandidates = (updated: any[]) => {
    setCandidates(updated);
    localStorage.setItem('mozdrive_school_students', JSON.stringify(updated));
  };

  const handleRegisterCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    runHaptic('success');
    const updated = [
      ...candidates,
      {
        id: `MOZ-ESC-${Math.floor(1000 + Math.random() * 9000)}`,
        name: newName,
        licenseClass: newClass,
        registeredAt: new Date().toLocaleDateString('pt'),
        paid: hasPaid
      }
    ];
    saveCandidates(updated);
    setNewName('');
  };

  const handleTogglePayment = (id: string) => {
    runHaptic('tap');
    const updated = candidates.map(c => {
      if (c.id === id) {
        return { ...c, paid: !c.paid };
      }
      return c;
    });
    saveCandidates(updated);
  };

  return (
    <div className="space-y-6">
      <div className="frosted-glass rounded-3xl p-6 border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00D4B2]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-1">
          <span className="text-xs font-mono font-bold text-[#00D4B2] uppercase tracking-widest flex items-center space-x-1.5">
            <TrendingUp className="w-5 h-5 text-[#00D4B2]" />
            <span>Painel Gestor da Escola de Condução</span>
          </span>
          <h3 className="text-white font-extrabold text-lg uppercase tracking-tight">
            Painel Executivo da Escola de Condução, {currentUser?.name}
          </h3>
          <p className="text-gray-300 text-xs leading-relaxed max-w-2xl">
            Gerencie o fluxo de matrícula dos seus candidatos e os pagamentos de pacotes VIP. Planeie turmas de instrução com dashboards consolidados.
          </p>
        </div>
      </div>

      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { name: 'Matrículas Totais', value: candidates.length, label: 'Este mês', icon: <Users className="w-4 h-4 text-cyan-400" /> },
          { name: 'Taxa de Aprovação', value: '89.4%', label: 'No cockpit digital', icon: <Award className="w-4 h-4 text-[#00D4B2]" /> },
          { name: 'VIP Ativos', value: candidates.filter(c => c.paid).length, label: 'Liberados para simulados', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
          { name: 'Receita Estimada', value: `${candidates.filter(c => c.paid).length * 150} MT`, label: 'Donativos acumulados', icon: <DollarSign className="w-4 h-4 text-emerald-400" /> },
        ].map((card, i) => (
          <div key={i} className="frosted-glass rounded-2xl p-4.5 border border-white/5 text-left space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-gray-400 uppercase font-mono">
              <span>{card.name}</span>
              {card.icon}
            </div>
            <strong className="text-white font-black text-lg block font-mono">{card.value}</strong>
            <span className="text-[10px] text-emerald-400 block font-sans">{card.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* LEFT COLUMN: CANDIDATE ADMISSION REGISTRY (7 COLS) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 space-y-4">
            <div className="border-b border-white/5 pb-3 flex items-center space-x-2">
              <ClipboardList className="w-4 h-4 text-[#00D4B2]" />
              <h4 className="text-white font-black text-xs uppercase tracking-wider">Ficha de Admissão de Candidatos</h4>
            </div>

            <form onSubmit={handleRegisterCandidate} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2 space-y-1 text-left">
                <label className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block font-black">NOME COMPLETO DO ESTUDANTE</label>
                <input
                  type="text"
                  placeholder="Nome do candidato a registar"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full bg-[#0B132B] border border-white/5 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#00D4B2]"
                  required
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block font-black">CATEGORIA DA CARTA</label>
                <select
                  value={newClass}
                  onChange={e => setNewClass(e.target.value)}
                  className="w-full bg-[#0B132B] border border-white/5 text-white rounded-xl px-3 py-2.5 focus:outline-none"
                >
                  <option value="Ligeiro (B)">Ligeiro (B) - Toyota Vitz</option>
                  <option value="Pesado (C)">Pesado (C) - Nissan Hardbody</option>
                  <option value="Profissional (D)">Profissional (D) - Minibus</option>
                </select>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[9px] font-mono text-gray-400 uppercase tracking-widest block font-black">ESTADO DE TRANSFERÊNCIA VIP</label>
                <select
                  value={hasPaid ? "true" : "false"}
                  onChange={e => setHasPaid(e.target.value === "true")}
                  className="w-full bg-[#0B132B] border border-white/5 text-white rounded-xl px-3 py-2.5 focus:outline-none"
                >
                  <option value="true">Donativo Concluído (Código Enviado)</option>
                  <option value="false">Pendente / Gratuito</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full sm:col-span-2 py-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl font-black uppercase text-xs tracking-wider transition-all cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Matricular Aluno e Gerar ID Único</span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE CANDIDATE MONITOR (5 COLS) */}
        <div className="lg:col-span-15 lg:col-span-5 space-y-6">
          <div className="frosted-glass rounded-3xl p-6 border border-white/5 flex flex-col h-full justify-between space-y-4">
            <div>
              <div className="border-b border-white/5 pb-3 flex justify-between items-center">
                <span className="text-xs font-mono text-gray-500 uppercase font-black">CANDIDATOS REGISTADOS (EXO)</span>
                <span className="text-[9px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded font-mono">
                  {candidates.length} ativos
                </span>
              </div>

              <div className="space-y-3 pt-3 overflow-y-auto max-h-[250px] scrollbar-thin pr-1 text-left">
                {candidates.map((cand) => (
                  <div key={cand.id} className="p-3 rounded-xl bg-[#0B132B]/40 border border-white/5 flex items-center justify-between text-xs">
                    <div className="space-y-1 pr-3 truncate min-w-0">
                      <span className="text-white font-extrabold block uppercase truncate">{cand.name}</span>
                      <div className="flex items-center space-x-2 text-[9px] text-gray-400 font-mono">
                        <span>🏷️ {cand.licenseClass}</span>
                        <span>🗓️ {cand.registeredAt}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleTogglePayment(cand.id)}
                      className={`text-[8.5px] shrink-0 font-mono font-black tracking-wide uppercase px-2 py-0.5 rounded transition-all cursor-pointer ${
                        cand.paid 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' 
                          : 'bg-amber-500/10 text-amber-500 border border-amber-500/15'
                      }`}
                    >
                      {cand.paid ? 'VIP Ativo' : 'Pendente'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Instruction footnote */}
            <div className="pt-3 border-t border-white/5 bg-amber-500/5 p-2 rounded-xl text-[10px] text-gray-300">
              💡 <strong>Regra de Escola:</strong> Conceda acesso VIP aos candidatos que já regularizaram a cota escolar. O ID registado serve para fins pedagógicos.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
