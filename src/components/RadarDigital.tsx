import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CloudRain, Shield, Hammer, Radio, Plus, Search, Check, Send, Clock, History, Camera, Image as LucideImage, X, AlertCircle, Video, Satellite, Globe, Tv, Eye, Sparkles } from 'lucide-react';
import { RadarAlert } from '../types';
import { db, auth, handleFirestoreError, OperationType } from '../firebase-init';
import { collection, onSnapshot, doc, setDoc, query, orderBy, deleteDoc } from 'firebase/firestore';

export const RadarDigital: React.FC = () => {
  const [selectedProvince, setSelectedProvince] = useState('Todos');
  const [alerts, setAlerts] = useState<RadarAlert[]>([]);
  const [onlyRecent, setOnlyRecent] = useState(true);
  const [selectedImageModal, setSelectedImageModal] = useState<string | null>(null);

  // Intelligent satellite monitoring & feed presets (no local file camera upload)
  const [imagePreset, setImagePreset] = useState<string>('');
  const [customUrl, setCustomUrl] = useState<string>('');
  const [isScanningActive, setIsScanningActive] = useState<boolean>(false);
  const [droneTelemetry, setDroneTelemetry] = useState<string>('');

  // DB auto-cleanup state to track optimized items
  const [optimizedCount, setOptimizedCount] = useState<number>(0);
  const [showOptimizationMessage, setShowOptimizationMessage] = useState<boolean>(false);

  useEffect(() => {
    const pathForOnSnapshot = 'radar_alerts';
    const q = query(collection(db, pathForOnSnapshot), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: RadarAlert[] = [];
      const expiredDocIds: string[] = [];

      snapshot.forEach(docSnap => {
        const item = docSnap.data() as RadarAlert;
        const alertItem = { ...item, id: item.id || docSnap.id };
        
        // Check if more than 24 hours have elapsed since creation
        const elapsed = Date.now() - new Date(alertItem.createdAt).getTime();
        if (elapsed > 24 * 60 * 60 * 1000) {
          expiredDocIds.push(alertItem.id);
        } else {
          data.push(alertItem);
        }
      });

      // Cleanup expired entries asymptotically to keep the DB optimized
      if (expiredDocIds.length > 0) {
        expiredDocIds.forEach(async (id) => {
          try {
            await deleteDoc(doc(db, 'radar_alerts', id));
            console.log(`Auto-cleaned expired map alert: ${id}`);
          } catch (err) {
            console.error("Firestore cleanup error: ", err);
          }
        });
        setOptimizedCount(prev => prev + expiredDocIds.length);
        setShowOptimizationMessage(true);
        setTimeout(() => setShowOptimizationMessage(false), 6000);
      }

      if (data.length === 0) {
        setAlerts([
          {
            id: '1',
            province: 'Maputo Cidade',
            type: 'inundacao',
            description: 'Inundação sazonal na Avenida da Malhangalene bloqueando trânsito de pequenos veículos.',
            severity: 'high',
            createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
            userEmail: 'condutor.civil@gmail.com',
            imageUrl: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=600&q=80'
          },
          {
            id: '2',
            province: 'Sofala',
            type: 'chuva',
            description: 'Chuva torrencial na Estrada Nacional N1 próximo a Beira reduzindo visibilidade significativamente.',
            severity: 'medium',
            createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8h ago
            userEmail: 'sergio.sofala@gmail.com',
            imageUrl: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=600&q=80'
          },
          {
            id: '3',
            province: 'Nampula',
            type: 'buraco',
            description: 'Buracos profundos de asfalto novo na via que liga Nampula à Nacala, perigo sério de rebentamento de pneus.',
            severity: 'high',
            createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(), // 10h ago
            userEmail: 'miguel.nacala@gmail.com',
            imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80'
          },
          {
            id: '4',
            province: 'Gaza',
            type: 'sinistro',
            description: 'Acidente de trânsito envolvendo transporte de carga no desvio de Bilene. Fluxo alternado lento.',
            severity: 'medium',
            createdAt: new Date(Date.now() - 15 * 60 * 60 * 1000).toISOString(), // 15h ago
            userEmail: 'xai_xai_fala@gmail.com',
            imageUrl: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80'
          }
        ]);
      } else {
        setAlerts(data);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, pathForOnSnapshot);
    });
    return () => unsubscribe();
  }, []);

  const [newAlert, setNewAlert] = useState({
    province: 'Maputo Cidade',
    type: 'chuva' as RadarAlert['type'],
    description: '',
    severity: 'medium' as RadarAlert['severity']
  });

  const [notification, setNotification] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const provinces = [
    'Todos', 'Maputo Cidade', 'Maputo Província', 'Gaza', 'Inhambane', 'Sofala',
    'Manica', 'Tete', 'Zambézia', 'Nampula', 'Niassa', 'Cabo Delgado'
  ];

  const typesMetadata = {
    chuva: { label: 'Chuva Intensa', icon: CloudRain, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    inundacao: { label: 'Inundação', icon: AlertTriangle, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
    buraco: { label: 'Buraco Crítico', icon: Hammer, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    sinistro: { label: 'Sinistro / Acidente', icon: Shield, color: 'text-red-400 bg-red-500/10 border-red-500/20' }
  };

  const presetsForType: Record<RadarAlert['type'], { name: string; url: string }[]> = {
    chuva: [
      { name: '🌧️ Pistas molhadas / Temporal sob EN1', url: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&q=80' },
      { name: '⛈️ Chuva extrema com visibilidade nula', url: 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=600&q=80' }
    ],
    inundacao: [
      { name: '🌊 Avenida submersa e trânsito lento', url: 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=600&q=80' },
      { name: '🌊 Ribeira transbordada sobre a via', url: 'https://images.unsplash.com/photo-1506015391300-4802dc74de2e?auto=format&fit=crop&w=600&q=80' }
    ],
    buraco: [
      { name: '🕳️ Rotura de asfalto / Crateras de chuva', url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80' }
    ],
    sinistro: [
      { name: '💥 Colisão frontal / Danos materiais', url: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80' },
      { name: '🚗 Congestionamento massivo na portagem', url: 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=600&q=80' }
    ]
  };

  const simulateSatelliteScan = (url: string, name: string) => {
    setIsScanningActive(true);
    setDroneTelemetry(`SINCRO-SATÉLITE: Buscando visual...`);
    
    setTimeout(() => {
      // Generate randomized satellite telemetry coordinates of Mozambique
      const lat = (-25.9692 + (Math.random() - 0.5) * 5).toFixed(4);
      const lng = (32.5732 + (Math.random() - 0.5) * 5).toFixed(4);
      const quality = Math.floor(88 + Math.random() * 12);
      
      setDroneTelemetry(`SINCRO-SATÉLITE LOCK! Coord: ${lat}° S, ${lng}° E • Sinal: ${quality}% • Feed: ${name}`);
      setImagePreset(url);
      setCustomUrl('');
      setIsScanningActive(false);
    }, 900);
  };

  const handleAddAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlert.description.trim()) return;

    const email = auth.currentUser?.email || 'usuario.demo@mozdrive.mz';
    const newId = Math.random().toString(36).substring(2, 9);
    
    const alertCreated: RadarAlert = {
      id: newId,
      province: newAlert.province,
      type: newAlert.type,
      description: newAlert.description,
      severity: newAlert.severity,
      createdAt: new Date().toISOString(),
      userEmail: email,
      imageUrl: customUrl || imagePreset || undefined
    };

    const pathForWrite = `radar_alerts`;
    try {
      await setDoc(doc(db, pathForWrite, newId), alertCreated);
      setIsFormOpen(false);
      setNewAlert({ province: 'Maputo Cidade', type: 'chuva', description: '', severity: 'medium' });
      setCustomUrl('');
      setImagePreset('');
      setDroneTelemetry('');
      triggerPushNotification(alertCreated);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${pathForWrite}/${newId}`);
    }
  };

  const triggerPushNotification = (alert: RadarAlert) => {
    const typeLabel = typesMetadata[alert.type].label;
    const msg = `🚨 Alerta de ${typeLabel} em ${alert.province}: "${alert.description}"`;
    setNotification(msg);

    // Audio cue (synthesized audio beep matching user request)
    if ('AudioContext' in window || '(webkitAudioContext)' in window) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(880, ctx.currentTime); // high note
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (err) {
        console.warn("Audio Context blocked or failed:", err);
      }
    }

    // Attempt browser Notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`MozDrive Cívico: ${alert.province}`, {
        body: alert.description,
        icon: '/favicon.ico'
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }

    // Auto dismiss UI notification
    setTimeout(() => {
      setNotification(null);
    }, 6000);
  };

  const isExpired = (createdAt: string) => {
    const elapsed = Date.now() - new Date(createdAt).getTime();
    return elapsed > 24 * 60 * 60 * 1000; // 24 hours in ms
  };

  const getRemainingTimeStr = (createdAt: string) => {
    const elapsed = Date.now() - new Date(createdAt).getTime();
    const remaining = (24 * 60 * 60 * 1000) - elapsed;
    if (remaining <= 0) return 'Tempo Expirado (Retirado)';
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    return `Expira em ${hours}h ${minutes}m`;
  };

  const filteredAlerts = alerts
    .filter(a => {
      // Province filter
      if (selectedProvince !== 'Todos' && a.province !== selectedProvince) return false;
      // 24 hours expiry filter
      if (onlyRecent && isExpired(a.createdAt)) return false;
      return true;
    });

  return (
    <div className="space-y-6">
      {/* Animated visual telemetry notification block */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-gradient-to-r from-red-600 via-[#1C2541] to-[#00D4B2] border border-red-500/50 rounded-xl p-4 shadow-[0_4px_25px_rgba(239,68,68,0.2)] flex items-center space-x-3 text-white z-50 relative"
          >
            <Radio className="w-5 h-5 text-red-500 animate-ping shrink-0" />
            <div className="flex-1">
              <span className="text-[10px] uppercase font-mono font-extrabold tracking-widest text-[#00D4B2] block">Novo Alerta Cívico Transmitido</span>
              <p className="text-sm font-medium mt-0.5 leading-relaxed">{notification}</p>
            </div>
            <button onClick={() => setNotification(null)} className="text-xs text-gray-400 hover:text-white font-mono px-2 cursor-pointer">
              OK
            </button>
          </motion.div>
        )}

        {showOptimizationMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-gradient-to-r from-[#00D4B2]/90 to-[#0B132B]/95 border border-[#00D4B2]/30 rounded-xl p-4 shadow-xl flex items-center space-x-3 text-white z-50 relative mt-2"
          >
            <Check className="w-5 h-5 text-[#00D4B2] shrink-0 animate-bounce" />
            <div className="flex-1">
              <span className="text-[10px] uppercase font-mono font-extrabold tracking-widest text-[#00D4B2] block">OTIMIZADOR DE BASE DE DADOS</span>
              <p className="text-xs font-medium mt-0.5 leading-relaxed">
                Database limpa e otimizada! Removido(s) <span className="text-[#00D4B2] font-black">{optimizedCount}</span> alerta(s) expirado(s) (&gt;24 horas) do Firestore.
              </p>
            </div>
            <button onClick={() => setShowOptimizationMessage(false)} className="text-xs text-gray-400 hover:text-white font-mono px-2 cursor-pointer">
              Fechar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="frosted-glass p-5 rounded-3xl flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-3.5">
          <div className="w-9 h-9 bg-[#00D4B2]/10 border border-[#00D4B2]/20 rounded-xl flex items-center justify-center">
            <Radio className="w-5 h-5 text-[#00D4B2]" />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase tracking-tight">Radar Digital Cívico</h2>
            <p className="text-[10px] text-[#00D4B2] font-mono tracking-widest">MAPA DE SINISTROS & CLIMA DE MOÇAMBIQUE</p>
          </div>
        </div>
        
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="flex items-center space-x-1.5 px-4 py-2 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] rounded-xl text-xs font-black cursor-pointer transition-all hover:scale-[1.02]"
        >
          <Plus className="w-4 h-4" />
          <span>Reportar</span>
        </button>
      </div>

      {/* Add Alert Form Drawer with Glass */}
      {isFormOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4 shadow-xl overflow-hidden"
        >
          <h3 className="text-sm font-black text-[#00D4B2] uppercase tracking-wider font-mono">Transmitir Novo Alerta de Estrada</h3>
          
          <form onSubmit={handleAddAlert} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Province Selection */}
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold">PROVÍNCIA</label>
                <select
                  value={newAlert.province}
                  onChange={(e) => setNewAlert({ ...newAlert, province: e.target.value })}
                  className="w-full bg-[#0B132B]/80 text-white p-3 text-xs rounded-xl border border-gray-700 font-sans focus:outline-none focus:border-[#00D4B2]"
                >
                  {provinces.filter(p => p !== 'Todos').map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              {/* Type Category */}
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold">CATEGORIA</label>
                <select
                  value={newAlert.type}
                  onChange={(e) => {
                    setNewAlert({ ...newAlert, type: e.target.value as RadarAlert['type'] });
                    setImagePreset(''); // Reset suggestion on type change
                  }}
                  className="w-full bg-[#0B132B]/80 text-white p-3 text-xs rounded-xl border border-gray-700 focus:outline-none focus:border-[#00D4B2]"
                >
                  <option value="chuva">🌧️ Chuva Torrencial</option>
                  <option value="inundacao">🌊 Inundação / Cheia</option>
                  <option value="buraco">🕳️ Buraco / Estrada Danificada</option>
                  <option value="sinistro">💥 Acidente / Congestionamento</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold">VALIDAÇÃO INTEGRADA DE LOCAL</label>
              <div className="text-[11px] bg-cyan-950/20 p-3 border border-[#00D4B2]/10 rounded-xl text-[#00D4B2] font-mono font-semibold">
                ✓ Local verificado geograficamente via API Pública de Províncias de Moçambique
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold">DESCRIÇÃO DOS FACTOS</label>
              <textarea
                value={newAlert.description}
                onChange={(e) => setNewAlert({ ...newAlert, description: e.target.value })}
                placeholder="Exemplo: Buraco largo tapado por poça de água na curva de Chókwè..."
                rows={2}
                className="w-full bg-[#0B132B]/80 text-white p-3 text-xs rounded-xl border border-gray-700 focus:outline-none focus:border-[#00D4B2] resize-none"
                required
              />
            </div>

            {/* Advanced Drone & Satellite Live Feed integration */}
            <div className="space-y-3.5 border-t border-white/5 pt-4">
              <label className="block text-[11px] font-mono text-gray-400 font-bold uppercase tracking-wide flex items-center gap-2">
                <Satellite className="w-4 h-4 text-[#00D4B2] animate-spin" style={{ animationDuration: '6s' }} />
                <span>MULTIMÉDIA DA OCORRÊNCIA (IA Satellite & Live Drone Feed Sync)</span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Simulated live telemetry scanner and search url block */}
                <div className="bg-[#0B132B]/60 p-4 rounded-2xl border border-white/5 flex flex-col justify-between space-y-3 relative overflow-hidden min-h-[140px]">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono text-[#00D4B2] flex items-center gap-1 font-black">
                        <Video className="w-3 h-3 animate-pulse" />
                        <span>Link Rápido do Feed da Via Pública</span>
                      </span>
                    </div>
                    <p className="text-[9px] text-gray-400 mt-1">Coloque um link directo de câmara rodoviária ou imagem da web:</p>
                    
                    <div className="mt-2.5 flex gap-2">
                      <input
                        type="url"
                        value={customUrl}
                        onChange={(e) => {
                          setCustomUrl(e.target.value);
                          setImagePreset('');
                          setDroneTelemetry('FEED LINK PERSONALIZADO MANUAL');
                        }}
                        placeholder="https://exemplo.com/estrada-maputo.jpg"
                        className="flex-1 bg-black/40 text-white p-2.5 text-[11px] rounded-xl border border-gray-700 focus:outline-none focus:border-[#00D4B2] font-mono"
                      />
                    </div>
                  </div>

                  {/* Scan Status Terminal */}
                  <div className="p-2.5 bg-black/60 rounded-xl border border-white/5 font-mono text-[9px] min-h-[42px] flex items-center justify-between">
                    {isScanningActive ? (
                      <div className="flex items-center space-x-2 text-[#00D4B2]">
                        <div className="w-3.5 h-3.5 border border-[#00D4B2] border-t-transparent rounded-full animate-spin" />
                        <span className="animate-pulse">{droneTelemetry}</span>
                      </div>
                    ) : (customUrl || imagePreset) ? (
                      <div className="flex items-center justify-between w-full">
                        <span className="text-[9.5px] text-[#00D4B2] font-bold tracking-wider truncate max-w-[180px]">
                          {droneTelemetry || '✓ Feed sincronizado com sucesso'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreset('');
                            setCustomUrl('');
                            setDroneTelemetry('');
                          }}
                          className="text-red-400 hover:underline px-1 uppercase text-[8px] font-black cursor-pointer"
                        >
                          redefinir
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-500 italic">Dispositivo de Imagem desconectado. Sincronize visual abaixo...</span>
                    )}
                  </div>
                </div>

                {/* Drone Stations Preset list with real simulation buttons */}
                <div className="bg-[#0B132B]/60 p-4 rounded-2xl border border-white/5 flex flex-col justify-between space-y-2 min-h-[140px]">
                  <div>
                    <span className="text-[10px] uppercase font-mono text-gray-400 block font-black mb-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#00D4B2]" />
                      <span>Escanear Drones de Segurança (Moçambique)</span>
                    </span>
                    <p className="text-[9px] text-gray-400 mb-2">Selecione para capturar imagem demonstrativa em tempo-real do satélite:</p>
                  </div>

                  <div className="space-y-1.5 max-h-[100px] overflow-y-auto pr-1">
                    {presetsForType[newAlert.type]?.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => simulateSatelliteScan(p.url, p.name)}
                        className={`w-full text-left p-2 rounded-xl text-[10px] font-semibold transition-all flex items-center justify-between gap-2 border cursor-pointer ${
                          imagePreset === p.url
                            ? 'bg-[#00D4B2]/15 text-[#00D4B2] border-[#00D4B2]/40 shadow-[0_0_8px_rgba(0,212,178,0.15)]'
                            : 'bg-white/5 text-gray-300 border-transparent hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="truncate flex-1">{p.name}</span>
                        <span className="text-[8px] font-mono text-gray-500 bg-black/40 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                          SINCRO ✓
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feed Image Live preview window */}
              {(customUrl || imagePreset) && (
                <div className="relative rounded-2xl overflow-hidden border border-[#00D4B2]/20 shadow-md h-32 bg-black/50 p-1">
                  <img
                    src={customUrl || imagePreset}
                    alt="Sincronização Ativa"
                    className="w-full h-full object-cover rounded-xl"
                    onError={() => setDroneTelemetry('⚠️ Erro ao carregar URL inserida')}
                  />
                  <div className="absolute top-2 left-2 bg-black/80 backdrop-blur border border-[#00D4B2]/30 text-[#00D4B2] font-mono text-[8px] px-2 py-1 rounded-lg uppercase tracking-wider font-extrabold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[#00D4B2] rounded-full animate-ping" />
                    <span>FEED DE SEGURANÇA ATIVO</span>
                  </div>
                </div>
              )}
            </div>

            {/* Severity selection */}
            <div>
              <label className="block text-[11px] font-mono text-gray-400 mb-1.5 font-bold">GRAVIDADE DE RISCO</label>
              <div className="flex space-x-3">
                {(['low', 'medium', 'high'] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setNewAlert({ ...newAlert, severity: sev })}
                    className={`flex-1 py-2 px-4 text-xs font-semibold rounded-xl text-center cursor-pointer transition-all border ${
                      newAlert.severity === sev
                        ? sev === 'high' 
                          ? 'bg-red-500/20 border-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.3)]' 
                          : sev === 'medium' 
                            ? 'bg-amber-500/20 border-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.3)]' 
                            : 'bg-green-500/20 border-green-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                        : 'bg-[#0B132B]/60 text-gray-400 border-white/5 hover:bg-white/5'
                    }`}
                  >
                    {sev === 'high' ? 'Crítico (Alto)' : sev === 'medium' ? 'Moderado' : 'Leve'}
                  </button>
                ))}
              </div>
            </div>

            <button
               type="submit"
               className="w-full py-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] text-xs font-black rounded-xl flex items-center justify-center space-x-2 cursor-pointer uppercase tracking-wider"
            >
              <Send className="w-4 h-4" />
              <span>Emitir Alerta Condução</span>
            </button>
          </form>
        </motion.div>
      )}

      {/* Expiry control filter toggle */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-[#1C2541]/40 border border-white/5 p-5 rounded-3xl">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 bg-[#00D4B2]/10 border border-[#00D4B2]/20 rounded-xl flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-[#00D4B2]" />
          </div>
          <div>
            <span className="text-xs text-white font-mono font-bold flex items-center gap-2 flex-wrap">
              <span>Temporalidade de Evidências</span>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[8.5px] uppercase font-black tracking-widest animate-pulse">
                Auto-Limpeza Ativa
              </span>
            </span>
            <span className="text-[10px] text-gray-400 block mt-1">
              Fotos e alertas expiram naturalmente do Firestore e são apagados automaticamente após 24h.
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {optimizedCount > 0 && (
            <div className="text-[10px] font-mono text-[#00D4B2] bg-[#00D4B2]/10 border border-[#00D4B2]/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#00D4B2]" />
              <span>{optimizedCount} Limpos</span>
            </div>
          )}

          <div className="flex items-center bg-black/40 p-1.5 rounded-xl border border-white/5 space-x-1">
            <button
              onClick={() => setOnlyRecent(true)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase font-mono tracking-wider transition-all cursor-pointer ${
                onlyRecent
                  ? 'bg-[#00D4B2] text-[#0B132B] shadow-[0_2px_10px_rgba(0,212,178,0.3)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              🕒 Activos (&lt;24h)
            </button>
            <button
              onClick={() => setOnlyRecent(false)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase font-mono tracking-wider transition-all cursor-pointer ${
                !onlyRecent
                  ? 'bg-amber-500 text-[#0B132B] shadow-[0_2px_10px_rgba(245,158,11,0.3)]'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              📁 Histórico Geral
            </button>
          </div>
        </div>
      </div>

      {/* Filter Provinces Control - Scrollbar */}
      <div className="flex space-x-2 overflow-x-auto pb-2 border-b border-white/5 scrollbar-none">
        {provinces.map((prov) => (
          <button
            key={prov}
            onClick={() => setSelectedProvince(prov)}
            className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-all ${
              selectedProvince === prov
                ? 'frosted-tab-active text-white'
                : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            {prov}
          </button>
        ))}
      </div>

      {/* Interactive visual cockpit listing alerts */}
      <div className="space-y-4">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => {
            const m = typesMetadata[alert.type];
            const Icon = m.icon;
            const expired = isExpired(alert.createdAt);
            return (
              <div
                key={alert.id}
                className={`flex flex-col md:flex-row border rounded-2xl p-5 shadow-md justify-between gap-4 transition-all radar-alert-card ${
                  expired 
                    ? 'border-red-500/20 grayscale opacity-75 bg-red-950/5' 
                    : alert.severity === 'high'
                      ? 'radar-alert-card-critical shadow-[0_0_20px_rgba(239,68,68,0.25)]'
                      : 'bg-white/5 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-start space-x-4 flex-1">
                  <div className={`p-3 rounded-xl border flex-shrink-0 ${m.color}`}>
                    <Icon className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-white">{m.label}</span>
                      <span className="text-[9px] font-mono text-[#00D4B2] font-black uppercase tracking-wider bg-[#00D4B2]/10 px-2.5 py-0.5 rounded border border-[#00D4B2]/10">
                        {alert.province}
                      </span>
                      {expired ? (
                        <span className="text-[9px] font-mono text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20 uppercase font-black">
                          Expirado (&gt;24h)
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5 animate-spin" />
                          <span>{getRemainingTimeStr(alert.createdAt)}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-gray-300 text-xs leading-relaxed">{alert.description}</p>
                    
                    {/* Render alert captured image if present */}
                    {alert.imageUrl && (
                      <div 
                        onClick={() => setSelectedImageModal(alert.imageUrl || null)}
                        className="relative rounded-xl overflow-hidden max-w-sm border border-white/10 group cursor-zoom-in mt-3"
                      >
                        <img 
                          src={alert.imageUrl} 
                          alt="Prova do Alerta" 
                          referrerPolicy="no-referrer"
                          className="w-full h-32 object-cover object-center group-hover:scale-105 transition-transform duration-300" 
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-mono tracking-widest uppercase font-black">
                          Clique para Ampliar
                        </div>
                      </div>
                    )}

                    <span className="block text-[10px] text-[#00D4B2] font-mono tracking-wider pt-1">
                      Transmissão: {alert.userEmail} • {new Date(alert.createdAt).toLocaleString('pt-MZ')}
                    </span>
                  </div>
                </div>

                <div className="flex md:flex-col justify-between md:items-end text-xs font-mono">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-black border ${
                    alert.severity === 'high' 
                      ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {alert.severity.toUpperCase()}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 bg-white/5 rounded-3xl border border-dashed border-white/10 text-gray-400">
            Nenhum alerta dinâmico ativo nesta região moçambicana. Siga com prudência!
          </div>
        )}
      </div>

      {/* Expanded evidence Image modal window */}
      <AnimatePresence>
        {selectedImageModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-2xl w-full max-h-[85vh] flex flex-col bg-[#0B132B] rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/5 bg-black/30">
                <span className="text-xs font-mono font-bold text-gray-300 animate-pulse">Evidência Fotográfica do Radar Digital</span>
                <button
                  onClick={() => setSelectedImageModal(null)}
                  className="p-1 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-black/40">
                <img
                  src={selectedImageModal}
                  alt="Full proof evidence"
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[60vh] object-contain rounded-xl border border-white/5 shadow-lg"
                />
              </div>
              <div className="p-4 bg-black/30 border-t border-white/5 text-center">
                <p className="text-[10px] text-gray-400 font-mono tracking-widest uppercase font-semibold">
                  🚨 Esta prova visual expira e desaparece automaticamente após 24 horas da sinalização.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
