import React, { useState, useEffect } from 'react';
import { Calendar, AlertTriangle, CheckCircle, ShieldAlert, CreditCard, Bell, Edit2, Check, Plus, Trash2, Shield, Hash } from 'lucide-react';
import { DocumentExpiry } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../firebase-init';
import { collection, onSnapshot, doc, setDoc, deleteDoc, query, where } from 'firebase/firestore';

export const CarteiraDigital: React.FC = () => {
  const [docs, setDocs] = useState<DocumentExpiry[]>([
    {
      id: '1',
      title: 'Seguro Automóvel Obrigatório',
      type: 'seguro',
      expiryDate: '2026-06-30', // 30 days from 2026-05-31
      notified30: false,
      notified7: false,
      userId: 'mock_userId',
      issuingEntity: 'EMOSE - Empresa Moçambicana de Seguros',
      createdAt: '2025-06-30',
      docNumber: 'POL-EMOSE-82910-MZ'
    },
    {
      id: '2',
      title: 'Manifesto de Circulação Anual',
      type: 'manifesto',
      expiryDate: '2026-06-07', // 7 days from 2026-05-31
      notified30: false,
      notified7: false,
      userId: 'mock_userId',
      issuingEntity: 'Serviços Oficiais de Viação',
      createdAt: '2025-06-08',
      docNumber: 'MAN-90182-MAP'
    },
    {
      id: '3',
      title: 'Carta de Condução',
      type: 'carta',
      expiryDate: '2028-12-15',
      notified30: false,
      notified7: false,
      userId: 'mock_userId',
      issuingEntity: 'Serviços Oficiais de Viação',
      createdAt: '2023-12-15',
      docNumber: 'CC-0918273-MZ'
    }
  ]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState<'manifesto' | 'seguro' | 'carta'>('manifesto');
  const [editDate, setEditDate] = useState('');
  const [editIssuingEntity, setEditIssuingEntity] = useState('');
  const [editCreatedAt, setEditCreatedAt] = useState('');
  const [editDocNumber, setEditDocNumber] = useState('');

  // Form states to add new document
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'manifesto' | 'seguro' | 'carta'>('seguro');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newIssuingEntity, setNewIssuingEntity] = useState('');
  const [newCreatedAt, setNewCreatedAt] = useState('');
  const [newDocNumber, setNewDocNumber] = useState('');

  // Live real-time sync with Firestore if authenticated
  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const pathForOnSnapshot = 'document_expiries';
    const q = query(collection(db, pathForOnSnapshot), where('userId', '==', uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: DocumentExpiry[] = [];
      snapshot.forEach(docSnap => {
        data.push(docSnap.data() as DocumentExpiry);
      });
      if (data.length > 0) {
        setDocs(data);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, pathForOnSnapshot);
    });

    return () => unsubscribe();
  }, [auth.currentUser]);

  // Simulated audio bleep for warnings
  const playNativePhoneBleep = (reason: string) => {
    if ('AudioContext' in window || '(webkitAudioContext)' in window) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        
        const playTone = (freq: number, start: number, duration: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
          gain.gain.setValueAtTime(0.15, ctx.currentTime + start);
          osc.start(ctx.currentTime + start);
          osc.stop(ctx.currentTime + start + duration);
        };

        playTone(1000, 0, 0.1);
        playTone(1200, 0.12, 0.1);
        playTone(1500, 0.24, 0.2);
        
        console.log(`Bleep disparado com sucesso para: ${reason}`);
      } catch (err) {
        console.warn("Audio Context blocked by policy. Awaiting touch interaction.", err);
      }
    }
  };

  const calculateDaysRemaining = (expiryDateStr: string): number => {
    const today = new Date('2026-05-31T00:00:00Z'); // Consistent Mozambique evaluation base
    const expDate = new Date(expiryDateStr);
    const diffTime = expDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleStartEdit = (doc: DocumentExpiry) => {
    setEditingId(doc.id);
    setEditTitle(doc.title);
    setEditType(doc.type);
    setEditDate(doc.expiryDate);
    setEditIssuingEntity(doc.issuingEntity || '');
    setEditCreatedAt(doc.createdAt || '');
    setEditDocNumber(doc.docNumber || '');
  };

  const handleSaveEdit = async (id: string) => {
    if (!editDate || !editTitle) return;
    const docToUpdate = docs.find(d => d.id === id);
    if (!docToUpdate) return;

    const uid = auth.currentUser?.uid;
    const updatedDoc: DocumentExpiry = {
      ...docToUpdate,
      title: editTitle,
      type: editType,
      expiryDate: editDate,
      issuingEntity: editIssuingEntity,
      createdAt: editCreatedAt,
      docNumber: editDocNumber,
      notified30: false,
      notified7: false,
      userId: uid || 'mock_userId'
    };

    if (uid) {
      const pathForWrite = 'document_expiries';
      try {
        await setDoc(doc(db, pathForWrite, id), updatedDoc);
        setEditingId(null);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${pathForWrite}/${id}`);
      }
    } else {
      setDocs(docs.map(d => d.id === id ? updatedDoc : d));
      setEditingId(null);
    }
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newExpiryDate) return;

    const newId = `doc-${Date.now()}`;
    const uid = auth.currentUser?.uid;
    const addedDoc: DocumentExpiry = {
      id: newId,
      title: newTitle,
      type: newType,
      expiryDate: newExpiryDate,
      issuingEntity: newIssuingEntity || 'Autoridade de Viação',
      createdAt: newCreatedAt || '2026-05-31',
      docNumber: newDocNumber || 'NC-99827-MZ',
      notified30: false,
      notified7: false,
      userId: uid || 'mock_userId'
    };

    if (uid) {
      const pathForWrite = 'document_expiries';
      try {
        await setDoc(doc(db, pathForWrite, newId), addedDoc);
        setShowAddForm(false);
        resetForm();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${pathForWrite}/${newId}`);
      }
    } else {
      setDocs([...docs, addedDoc]);
      setShowAddForm(false);
      resetForm();
    }
  };

  const handleDeleteDocument = async (id: string) => {
    const uid = auth.currentUser?.uid;
    if (uid) {
      const pathForWrite = 'document_expiries';
      try {
        await deleteDoc(doc(db, pathForWrite, id));
        setDocs(docs.filter(d => d.id !== id));
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${pathForWrite}/${id}`);
      }
    } else {
      setDocs(docs.filter(d => d.id !== id));
    }
  };

  const resetForm = () => {
    setNewTitle('');
    setNewType('seguro');
    setNewExpiryDate('');
    setNewIssuingEntity('');
    setNewCreatedAt('');
    setNewDocNumber('');
  };

  // Alarm checkers
  useEffect(() => {
    docs.forEach(doc => {
      const days = calculateDaysRemaining(doc.expiryDate);
      if (days <= 30 && days > 7 && !doc.notified30) {
        playNativePhoneBleep(`Documento ${doc.title} expira em menos de 30 dias (${days} dias)!`);
        doc.notified30 = true;
      }
      if (days <= 7 && days >= 0 && !doc.notified7) {
        playNativePhoneBleep(`CRÍTICO: Documento ${doc.title} expira em menos de 7 dias (${days} dias)!`);
        doc.notified7 = true;
      }
    });
  }, [docs]);

  return (
    <div className="space-y-6 text-sans">
      
      {/* Interactive Title Card */}
      <div className="frosted-glass p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 bg-[#00D4B2]/10 border border-[#00D4B2]/20 rounded-xl flex items-center justify-center shrink-0">
            <CreditCard className="w-5.5 h-5.5 text-[#00D4B2]" />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase tracking-tight text-white">Carteira Oﬁcial de Validades</h2>
            <p className="text-[10px] text-[#00D4B2] font-mono tracking-widest uppercase">Registo Geral de Documentos e Alertas Rodoviários</p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5 w-full sm:w-auto self-stretch sm:self-auto justify-between sm:justify-start">
          <span className="text-[10px] bg-red-500/15 text-red-400 font-mono py-1.5 px-3.5 rounded-xl border border-red-500/10 font-black tracking-wider uppercase">
            SISTEMA: 31/05/2026
          </span>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] px-3.5 py-2 text-xs font-black rounded-xl flex items-center justify-center space-x-1 uppercase tracking-wider cursor-pointer transform transition-transform hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar</span>
          </button>
        </div>
      </div>

      {/* Slide-down Form to Add New Document Card */}
      {showAddForm && (
        <form onSubmit={handleCreateDocument} className="bg-white/5 border border-[#00D4B2]/20 rounded-2xl p-6 shadow-2xl space-y-4 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#00D4B2]" />
          <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-2.5">
            <Shield className="w-4.5 h-4.5 text-[#00D4B2]" />
            <span className="unicode tracking-wider uppercase text-xs">Registar Novo Documento</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">TIPO DE DOCUMENTO</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as any)}
                className="w-full bg-[#121212] text-white p-3 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
              >
                <option value="seguro">Seguro Automóvel</option>
                <option value="manifesto">Manifesto de Circulação</option>
                <option value="carta">Carta de Condução</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">DESIGNAÇÃO / TÍTULO</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Exemplo: Seguro Automóvel de Responsabilidade Civil"
                className="w-full bg-[#121212] text-white p-3 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">NOME DA ENTIDADE EMISSORA</label>
              <input
                type="text"
                value={newIssuingEntity}
                onChange={(e) => setNewIssuingEntity(e.target.value)}
                placeholder="Exemplo: Autoridade de Viação ou Seguradora..."
                className="w-full bg-[#121212] text-white p-3 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">DATA DE CRIAÇÃO / EMISSÃO</label>
              <input
                type="date"
                value={newCreatedAt}
                onChange={(e) => setNewCreatedAt(e.target.value)}
                className="w-full bg-[#121212] text-white p-3 rounded-xl border border-gray-700"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">DATA DE EXPIRAÇÃO / VALIDADE</label>
              <input
                type="date"
                value={newExpiryDate}
                onChange={(e) => setNewExpiryDate(e.target.value)}
                className="w-full bg-[#121212] text-white p-3 rounded-xl border border-gray-700"
                required
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-[10px] font-mono text-gray-400 mb-1 font-extrabold uppercase">NÚMERO DO DOCUMENTO / REGISTO</label>
              <input
                type="text"
                value={newDocNumber}
                onChange={(e) => setNewDocNumber(e.target.value)}
                placeholder="Exemplo: POL-49102-MAP"
                className="w-full bg-[#121212] text-white p-3 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                required
              />
            </div>
          </div>

          <div className="flex space-x-2.5 justify-end pt-2">
            <button
              type="button"
              onClick={() => { setShowAddForm(false); resetForm(); }}
              className="py-2.5 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-bold cursor-pointer text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="py-2.5 px-5 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl font-black text-xs uppercase tracking-wider cursor-pointer"
            >
              Guardar Registo
            </button>
          </div>
        </form>
      )}

      {/* Document Grid Display */}
      <div className="grid grid-cols-1 gap-5">
        {docs.map((doc) => {
          const daysLeft = calculateDaysRemaining(doc.expiryDate);
          const isExpired = daysLeft < 0;
          const isCritical = daysLeft <= 7;
          const isWarning = daysLeft <= 30 && daysLeft > 7;

          const progressColor = isExpired 
            ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)]' 
            : isCritical 
              ? 'bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.5)]' 
              : isWarning 
                ? 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.5)]' 
                : 'bg-gradient-to-r from-[#00D4B2] to-blue-500 shadow-[0_0_12px_rgba(0,212,178,0.4)]';

          return (
            <div
              key={doc.id}
              className={`bg-white/5 border rounded-2xl p-6 shadow-md transition-all ${
                isExpired 
                  ? 'border-red-500/20 bg-red-950/5' 
                  : isCritical 
                    ? 'border-orange-500/20 bg-orange-950/5' 
                    : 'border-white/5 hover:bg-white/10'
              }`}
            >
              {editingId === doc.id ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1.5 uppercase font-bold">DESIGNAÇÃO DO DOCUMENTO</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-[#0B132B]/80 text-white p-3.5 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1.5 uppercase font-bold">TIPO DE DOCUMENTO</label>
                      <select
                        value={editType}
                        onChange={(e) => setEditType(e.target.value as any)}
                        className="w-full bg-[#0B132B]/80 text-white p-3.5 rounded-xl border border-gray-700"
                      >
                        <option value="seguro">Seguro Automóvel</option>
                        <option value="manifesto">Manifesto de Circulação</option>
                        <option value="carta">Carta de Condução</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1.5 uppercase font-bold">NOME DA ENTIDADE EMISSORA</label>
                      <input
                        type="text"
                        value={editIssuingEntity}
                        onChange={(e) => setEditIssuingEntity(e.target.value)}
                        className="w-full bg-[#0B132B]/80 text-white p-3.5 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1.5 uppercase font-bold">DATA DE CRIAÇÃO / EMISSÃO</label>
                      <input
                        type="date"
                        value={editCreatedAt}
                        onChange={(e) => setEditCreatedAt(e.target.value)}
                        className="w-full bg-[#0B132B]/80 text-white p-3.5 rounded-xl border border-gray-700"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1.5 uppercase font-bold">DATA DE VALIDADE / EXPIRAÇÃO</label>
                      <input
                        type="date"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full bg-[#0B132B]/80 text-white p-3.5 rounded-xl border border-gray-700"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1.5 uppercase font-bold">NÚMERO DO DOCUMENTO / REGISTO</label>
                      <input
                        type="text"
                        value={editDocNumber}
                        onChange={(e) => setEditDocNumber(e.target.value)}
                        className="w-full bg-[#0B132B]/80 text-white p-3.5 rounded-xl border border-gray-700 focus:outline-[#00D4B2]"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex space-x-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(doc.id)}
                      className="flex-1 py-3 px-4 bg-[#00D4B2] text-[#0B132B] text-xs font-black rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
                    >
                      <Check className="w-4 h-4" />
                      <span>Gravar alterações</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="py-3 px-4 bg-gray-700 text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-gray-600 transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Top Line & Basic Badge */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-white text-base tracking-wide">{doc.title}</span>
                        <span className="text-[9px] bg-[#00D4B2]/10 text-[#00D4B2] px-2.5 py-0.5 rounded-md font-mono font-black tracking-widest uppercase border border-[#00D4B2]/20">
                          {doc.type}
                        </span>
                      </div>
                      
                      {/* Document Meta Info Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-1 gap-x-6 pt-1 text-[11px] font-mono text-gray-300">
                        <div className="flex items-center space-x-1.5">
                          <Shield className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>Entidade: <strong className="text-white">{doc.issuingEntity || 'Autoridade de Viação'}</strong></span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Hash className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>N.º Registo: <strong className="text-white">{doc.docNumber || 'Pendente'}</strong></span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>Emissão: <strong className="text-white">{doc.createdAt || 'N/A'}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        onClick={() => handleStartEdit(doc)}
                        className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white border border-white/5 hover:bg-white/10 transition-all cursor-pointer"
                        title="Editar documento"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-red-400 border border-white/5 hover:bg-white/10 transition-all cursor-pointer"
                        title="Apagar documento"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expiration warning section */}
                  <div className="space-y-2 pt-1 border-t border-white/5">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4 text-[#00D4B2]" />
                        <span className="text-gray-400">Data de Validade: <strong className="text-white font-mono">{doc.expiryDate}</strong></span>
                      </div>
                      <span className={`${daysLeft <= 30 ? 'text-amber-400 font-black font-mono' : 'text-[#00D4B2] font-black'}`}>
                        {isExpired 
                          ? 'DENTRO DE MULTA CRÍTICA' 
                          : `${daysLeft} dias restantes`}
                      </span>
                    </div>

                    {/* Progress slider layout */}
                    <div className="w-full h-2.5 bg-[#0B132B]/80 rounded-full overflow-hidden border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${progressColor}`}
                        style={{ width: `${Math.max(0, Math.min(100, isExpired ? 0 : (daysLeft / 365) * 100))}%` }}
                      />
                    </div>
                  </div>

                  {/* Danger/Warning status message fields */}
                  {isExpired ? (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start space-x-3 shadow-lg">
                      <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
                      <div>
                        <p className="text-[11px] text-red-100 leading-relaxed font-semibold">
                          👮‍♂️ <strong>Multa Crítica Activa:</strong> Circulação proibida pelas autoridades rodoviárias moçambicanas na via pública. Evite apreensão imediata!
                        </p>
                      </div>
                    </div>
                  ) : isCritical ? (
                    <div className="bg-orange-600/10 border border-orange-500/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                      <div className="flex items-center space-x-2.5 text-xs text-orange-300">
                        <AlertTriangle className="w-4.5 h-4.5 text-orange-400 shrink-0 mt-0.5" />
                        <span><strong>ALERTA MÓVEL 7 DIAS ATIVO!</strong></span>
                      </div>
                      <button
                        onClick={() => playNativePhoneBleep(`Teste manual: ${doc.title}`)}
                        className="text-[10px] bg-orange-500/20 text-orange-300 border border-orange-500/30 px-3.5 py-1.5 rounded-xl font-mono uppercase font-black cursor-pointer hover:bg-orange-500/30 transition-all self-end"
                      >
                        🔊 Bipar telemóvel
                      </button>
                    </div>
                  ) : isWarning ? (
                    <div className="bg-amber-600/10 border border-amber-500/20 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                      <div className="flex items-center space-x-2.5 text-xs text-amber-300">
                        <Bell className="w-4.5 h-4.5 text-amber-400 shrink-0" />
                        <span><strong>ALERTA MÓVEL 30 DIAS ACTIVO</strong></span>
                      </div>
                      <button
                        onClick={() => playNativePhoneBleep(`Teste 30 dias: ${doc.title}`)}
                        className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3.5 py-1.5 rounded-xl font-mono uppercase font-black cursor-pointer hover:bg-amber-500/30 transition-all self-end"
                      >
                        🔊 Testar toque
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#00D4B2]/5 border border-[#00D4B2]/10 rounded-xl p-4 flex items-center space-x-3 text-[11px] text-gray-400 font-medium">
                      <CheckCircle className="w-4.5 h-4.5 text-[#00D4B2] shrink-0" />
                      <span>Documento de simulação em conformidade com as diretivas vigentes do regulamento rodoviário.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
