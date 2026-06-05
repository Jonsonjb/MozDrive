import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, ShieldAlert, Beer, AlertTriangle, Scale, Clock, 
  Heart, RefreshCw, Wind, Mic, MicOff, CheckCircle, Flame, FileText 
} from 'lucide-react';
import { SobrietyRecord } from '../types';

export const CalculadoraSobriedade: React.FC = () => {
  // Input parameters
  const [weight, setWeight] = useState(70);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [drinkScenario, setDrinkScenario] = useState<'none' | 'one_beer' | 'two_beers' | 'wine_bottle' | 'heavy_night'>('one_beer');
  const [hoursElapsed, setHoursElapsed] = useState(1);

  // Simulation states: 'config' | 'blowing' | 'scanning' | 'result'
  const [simState, setSimState] = useState<'config' | 'blowing' | 'scanning' | 'result'>('config');
  
  // Microphone and blowing state
  const [useMic, setUseMic] = useState<boolean>(false);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [micPermissionState, setMicPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [blowVolume, setBlowVolume] = useState<number>(0);
  const [blowProgress, setBlowProgress] = useState<number>(0);
  const [isBlowing, setIsBlowing] = useState<boolean>(false);
  const [micErrorMessage, setMicErrorMessage] = useState<string | null>(null);

  // Scan steps messages
  const [scanMessage, setScanMessage] = useState<string>('Inicializando analisador eletrónico...');

  // Timers and references
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const blowTimerRef = useRef<NodeJS.Timeout | null>(null);

  // BAC Widmark simulated calculations based on chosen profile
  const drinkMappings = {
    none: { label: 'Sóbrio (Sem ingestão)', bac: 0.0, desc: 'Apenas água e refrigerante.' },
    one_beer: { label: 'Uma Cerveja Nacional (0.35 L)', bac: 0.35, desc: 'Uma Laurentina ou 2M de garrafa.' },
    two_beers: { label: 'Duas Cervejas Grandes (0.70 L)', bac: 0.72, desc: 'Consumo social moderado.' },
    wine_bottle: { label: 'Garrafa de Vinho de Mesa (0.75 L)', bac: 1.45, desc: 'Vinho bento ou importado completo.' },
    heavy_night: { label: 'Noite de Festa / Vários Spirits', bac: 2.10, desc: 'Bebidas brancas / Whisky e misturas.' }
  };

  const calculateFinalTAS = (): SobrietyRecord => {
    // Basic Widmark mapping with slight weight/gender/time adjustments for maximum realism
    const baseBac = drinkMappings[drinkScenario].bac;
    if (baseBac === 0) {
      return {
        weight,
        gender,
        alcoholGrams: 0,
        timeElapsed: hoursElapsed,
        bloodAlcoholLevel: 0,
        canDrive: true,
        arrestRisk: 'Nenhum',
        calculatedAt: new Date().toISOString()
      };
    }

    const genderFactor = gender === 'female' ? 1.15 : 1.0;
    const weightFactor = 70 / weight;
    const decayValue = 0.015 * hoursElapsed;
    
    let finalBac = (baseBac * genderFactor * weightFactor) - decayValue;
    finalBac = Math.max(0, parseFloat(finalBac.toFixed(3)));

    let canDrive = true;
    let arrestRisk: SobrietyRecord['arrestRisk'] = 'Nenhum';

    if (finalBac >= 0.3 && finalBac < 1.2) {
      canDrive = false;
      arrestRisk = 'Grave';
    } else if (finalBac >= 1.2) {
      canDrive = false;
      arrestRisk = 'Crime Gravíssimo';
    }

    // Alcohol grams estimate
    const estimateGrams = Math.round(finalBac * weight * (gender === 'male' ? 0.68 : 0.55));

    return {
      weight,
      gender,
      alcoholGrams: estimateGrams,
      timeElapsed: hoursElapsed,
      bloodAlcoholLevel: finalBac,
      canDrive,
      arrestRisk,
      calculatedAt: new Date().toISOString()
    };
  };

  const finalRecord = calculateFinalTAS();

  // Handle Microphone Booting (Real breath detection)
  const startMic = async () => {
    try {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (micStream) {
        micStream.getTracks().forEach(t => t.stop());
      }

      setMicErrorMessage(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      setMicStream(stream);
      setMicPermissionState('granted');
      setUseMic(true);

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      dataArrayRef.current = dataArray;

      source.connect(analyser);

      // Loop to monitor volume / breath pressure
      const checkVolume = () => {
        if (!analyserRef.current || !dataArrayRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) {
          sum += dataArrayRef.current[i];
        }
        const average = sum / dataArrayRef.current.length;
        
        // Convert to absolute normalized volume scale
        const normalizedVol = Math.max(0, Math.min(average / 128, 1));
        setBlowVolume(normalizedVol);

        // A breath / blow delivers high volume and constant noise
        if (normalizedVol > 0.15) {
          setIsBlowing(true);
        } else {
          setIsBlowing(false);
        }

        animationFrameRef.current = requestAnimationFrame(checkVolume);
      };

      checkVolume();
    } catch (err) {
      console.warn("Microphone access denied or blocked:", err);
      setMicPermissionState('denied');
      setUseMic(false);
      setMicErrorMessage(
        "Não foi possível aceder ao microfone (bloqueado ou em iframe). Utilize o Modo de Toque Manual mantendo pressionado o botão!"
      );
    }
  };

  const stopMic = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (micStream) {
      micStream.getTracks().forEach(track => track.stop());
      setMicStream(null);
    }
    if (audioContextRef.current) {
      if (audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      audioContextRef.current = null;
    }
    setIsBlowing(false);
    setBlowVolume(0);
  };

  // Clean up mic logic on unmount
  useEffect(() => {
    return () => {
      stopMic();
      if (blowTimerRef.current) clearInterval(blowTimerRef.current);
    };
  }, [micStream]);

  // Handle simulation flow when blowing is active
  useEffect(() => {
    if (simState !== 'blowing') return;

    if (isBlowing) {
      if (!blowTimerRef.current) {
        blowTimerRef.current = setInterval(() => {
          setBlowProgress(prev => {
            if (prev >= 100) {
              if (blowTimerRef.current) {
                clearInterval(blowTimerRef.current);
                blowTimerRef.current = null;
              }
              // Progress completed! Advance to chemistry scanning
              triggerScanningPhase();
              return 100;
            }
            return prev + 6.5; // full breath takes ~2.5 seconds
          });
        }, 120);
      }
    } else {
      // Pause progress if they stop blowing
      if (blowTimerRef.current) {
        clearInterval(blowTimerRef.current);
        blowTimerRef.current = null;
      }
      // Decay progress slowly to encourage constant continuous breath
      const decayTimer = setTimeout(() => {
        if (!isBlowing && simState === 'blowing') {
          setBlowProgress(prev => Math.max(0, prev - 3));
        }
      }, 300);
      return () => clearTimeout(decayTimer);
    }
  }, [isBlowing, simState]);

  const triggerScanningPhase = () => {
    stopMic();
    setSimState('scanning');
    setBlowProgress(100);

    // Interactive scan step messages
    const sequence = [
      { t: 0, m: "Analisando fluxo alveolar capturado..." },
      { t: 800, m: "Verificando densidade de etanol no espectro (TAS)..." },
      { t: 1600, m: "Aplicando fatores regulamentares do Código da Estrada Moçambicano..." },
      { t: 2400, m: "Calculando conformidade legal da amostra..." },
      { t: 3200, m: "Gerando relatório penal do condutor..." }
    ];

    sequence.forEach(step => {
      setTimeout(() => {
        if (simState !== 'result') {
          setScanMessage(step.m);
        }
      }, step.t);
    });

    // Finalize after 4 seconds
    setTimeout(() => {
      setSimState('result');
      // Success Sound trigger
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const scorePhrase = finalRecord.bloodAlcoholLevel > 0 
          ? `Alcoolemia calculada em ${finalRecord.bloodAlcoholLevel.toFixed(2)} gramas por litro. ${finalRecord.canDrive ? "Está dentro do limite legal moçambicano." : "Está acima do limite. Não pode conduzir para evitar sanções prisionais!"}`
          : "Corpo limpo e sem qualquer traço de álcool detetado. Bom trabalho!";
        const utterance = new SpeechSynthesisUtterance(scorePhrase);
        utterance.lang = 'pt-PT';
        window.speechSynthesis.speak(utterance);
      }
    }, 4000);
  };

  const handleManualBlowStart = () => {
    setIsBlowing(true);
  };

  const handleManualBlowEnd = () => {
    setIsBlowing(false);
  };

  const handleStartSimulation = () => {
    setBlowProgress(0);
    setSimState('blowing');
    if (useMic) {
      startMic();
    }
  };

  const resetAllSim = () => {
    stopMic();
    if (blowTimerRef.current) {
      clearInterval(blowTimerRef.current);
      blowTimerRef.current = null;
    }
    setBlowProgress(0);
    setIsBlowing(false);
    setSimState('config');
  };

  return (
    <div className="space-y-6">
      {/* Decorative Title Area */}
      <div className="frosted-glass p-5 rounded-3xl flex items-center space-x-3.5 shadow-lg border border-white/5">
        <div className="w-9 h-9 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center">
          <Heart className="w-5 h-5 text-red-500 animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-black uppercase tracking-tight">Análise de Sobriedade Realista</h2>
          <p className="text-[10px] text-[#00D4B2] font-mono tracking-widest">BAFÓMETRO FÍSICO COM VARREDURA REATIVA</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* PHASE 1: CONFIGURATION */}
        {simState === 'config' && (
          <motion.div
            key="config"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Input Panel */}
            <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-5 shadow-lg">
              <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-3">
                <Beer className="w-4.5 h-4.5 text-[#00D4B2]" />
                <span className="uppercase tracking-wider font-mono text-xs text-[#00D4B2]">Parâmetros de Consumo</span>
              </h3>

              {/* Consumption Presets */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-gray-400 font-bold uppercase">Preset de Consumo (Mock)</label>
                <div className="flex flex-col space-y-2">
                  {(Object.keys(drinkMappings) as Array<keyof typeof drinkMappings>).map((scenarioKey) => (
                    <button
                      key={scenarioKey}
                      type="button"
                      onClick={() => setDrinkScenario(scenarioKey)}
                      className={`w-full p-3.5 rounded-xl text-left border cursor-pointer text-xs flex justify-between items-center transition-all ${
                        drinkScenario === scenarioKey
                          ? 'bg-[#00D4B2]/15 border-[#00D4B2] text-white font-bold'
                          : 'bg-[#0B132B]/50 hover:bg-white/5 text-gray-300 border-white/5'
                      }`}
                    >
                      <div>
                        <span className="block">{drinkMappings[scenarioKey].label}</span>
                        <span className="text-[10px] text-gray-400 font-normal block mt-0.5">{drinkMappings[scenarioKey].desc}</span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-[#00D4B2]">
                        {drinkMappings[scenarioKey].bac > 0 ? `~${drinkMappings[scenarioKey].bac.toFixed(2)} g/l` : '0.00'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bio gender */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono text-gray-400 font-bold uppercase">Género Biológico</label>
                <div className="flex space-x-2.5">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`flex-1 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${
                      gender === 'male' ? 'frosted-tab-active text-white bg-white/10' : 'bg-[#0B132B]/60 text-gray-400 border border-white/5'
                    }`}
                  >
                    Masculino
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={`flex-1 py-2.5 text-xs font-semibold rounded-xl cursor-pointer transition-all ${
                      gender === 'female' ? 'frosted-tab-active text-white bg-white/10' : 'bg-[#0B132B]/60 text-gray-400 border border-white/5'
                    }`}
                  >
                    Feminino
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Body weight */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-gray-400 font-bold">PESO DO CONDUTOR</span>
                    <span className="text-white font-black">{weight} kg</span>
                  </div>
                  <input
                    type="range"
                    min="45"
                    max="135"
                    value={weight}
                    onChange={(e) => setWeight(parseInt(e.target.value))}
                    className="w-full accent-[#00D4B2] cursor-pointer"
                  />
                </div>

                {/* Hours Elapsed */}
                <div className="space-y-2">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-gray-400 font-bold">HORAS PASSADAS</span>
                    <span className="text-white font-black">{hoursElapsed} hr</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={hoursElapsed}
                    onChange={(e) => setHoursElapsed(parseInt(e.target.value))}
                    className="w-full accent-[#00D4B2] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Preparation and Microphone permissions area */}
            <div className="bg-white/5 border border-white/5 rounded-3xl p-6.5 flex flex-col justify-between shadow-lg space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-3">
                  <Wind className="w-4.5 h-4.5 text-[#00D4B2]" />
                  <span className="uppercase tracking-wider font-mono text-xs">Preparação do Sensor Alveolar</span>
                </h3>

                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Para uma simulação realista de plantão, escolha o modo de captura abaixo. O <strong>Modo de Microfone</strong> permite-lhe soprar diretamente no bocal do telemóvel para fazer a varredura química da amostra de fôlego!
                </p>

                {/* Microphone Toggle indicator */}
                <div className="p-4 bg-black/15 border border-white/5 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-white">Usar Microfone Real (Soprar no Ecrã)</span>
                    <button
                      onClick={() => {
                        if (!useMic) {
                          startMic();
                        } else {
                          stopMic();
                          setUseMic(false);
                        }
                      }}
                      className={`p-1.5 rounded-xl border flex items-center space-x-1.5 text-[10px] font-mono font-black uppercase transition-all ${
                        useMic 
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' 
                          : 'bg-gray-500/10 border-white/5 text-gray-400'
                      }`}
                    >
                      {useMic ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
                      <span>{useMic ? 'ACTIVADO' : 'DESACTIVADO'}</span>
                    </button>
                  </div>
                  <span className="block text-[9.5px] text-gray-400">
                    {useMic 
                      ? '✓ O sensor captará o som do seu sopro. Chegue perto do microfone e sopre firme para encher o medidor!' 
                      : 'ℹ Caso não queira autorizar o microfone ou esteja num navegador bloqueado, não há problema! Forneceremos um botão de pressão física abaixo.'}
                  </span>
                </div>

                {micErrorMessage && (
                  <p className="text-[10px] font-mono leading-relaxed bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl">
                    {micErrorMessage}
                  </p>
                )}
              </div>

              {/* Start Test Trigger */}
              <button
                onClick={handleStartSimulation}
                className="w-full bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] font-black text-sm uppercase tracking-widest py-4.5 rounded-2xl transition-all hover:scale-[1.01] flex items-center justify-center space-x-2.5 shadow-lg shadow-[#00D4B2]/10 cursor-pointer"
              >
                <Flame className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                <span>INICIAR SIMULADOR BAFÓMETRO</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* PHASE 2: ACTIVE BLOWING */}
        {simState === 'blowing' && (
          <motion.div
            key="blowing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white/5 border border-white/5 rounded-3xl p-8 max-w-xl mx-auto flex flex-col justify-center items-center text-center shadow-xl space-y-7 relative overflow-hidden"
          >
            {/* Ambient Breath Waves representation */}
            <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-20">
              <span className={`w-64 h-64 rounded-full border border-[#00D4B2] absolute transition-all duration-300 ${isBlowing ? 'scale-125 animate-ping' : 'scale-100'}`} />
              <span className={`w-96 h-96 rounded-full border border-[#00D4B2]/30 absolute transition-all duration-500 ${isBlowing ? 'scale-150 animate-pulse' : 'scale-100'}`} />
            </div>

            <div className="space-y-2 z-10">
              <span className="text-[10px] font-mono tracking-widest text-[#00D4B2] uppercase font-bold block">FLUXO DE ENTRADA DO AR</span>
              <h3 className="text-xl font-black text-white uppercase font-sans">Sopre Directamente no Microfone / Ecrã</h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                {useMic 
                  ? "Sopre de forma contínua próximo do orifício do microfone para iniciar a captura física."
                  : "Mantenha o botão redondo abaixo pressionado para simular o sopro do candidato."}
              </p>
            </div>

            {/* circular progress gauge */}
            <div className="relative w-48 h-48 flex items-center justify-center z-10 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="78"
                  stroke="rgba(255, 255, 255, 0.03)"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="78"
                  stroke="#00D4B2"
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 78}
                  strokeDashoffset={2 * Math.PI * 78 * (1 - blowProgress / 100)}
                  strokeLinecap="round"
                  className="transition-all duration-150 ease-out"
                />
              </svg>
              <div className="absolute flex flex-col items-center select-none text-center">
                <Wind className={`w-10 h-10 text-[#00D4B2] ${isBlowing ? 'animate-bounce' : 'animate-pulse'}`} />
                <span className="text-3xl font-black font-mono text-white mt-1.5">{Math.round(blowProgress)}%</span>
                <span className="text-[10px] text-gray-400 tracking-wider font-mono">Ar alveolar</span>
              </div>
            </div>

            {/* Flow rate indicator if mic is on */}
            {useMic && (
              <div className="w-full max-w-xs space-y-1.5 z-10">
                <div className="flex justify-between items-center text-[10px] font-mono text-gray-400">
                  <span>PRESSÃO DE AR DETECTADA:</span>
                  <span className={`${blowVolume > 0.15 ? 'text-emerald-400 font-bold' : 'text-gray-500'}`}>
                    {blowVolume > 0.15 ? 'SUFICIENTE ✓' : 'SOPRE MAIS FORTE'}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-black/30 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full bg-gradient-to-r from-[#00D4B2] to-emerald-500 transition-all duration-100"
                    style={{ width: `${blowVolume * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Manual physical blowing hold button */}
            <div className="z-10 w-full max-w-sm flex flex-col items-center space-y-3.5">
              {!useMic ? (
                <button
                  type="button"
                  onMouseDown={handleManualBlowStart}
                  onMouseUp={handleManualBlowEnd}
                  onMouseLeave={handleManualBlowEnd}
                  onTouchStart={handleManualBlowStart}
                  onTouchEnd={handleManualBlowEnd}
                  className="w-full bg-[#00D4B2]/10 hover:bg-[#00D4B2]/20 text-[#00D4B2] active:scale-95 transition-all text-xs border border-[#00D4B2]/30 py-4 px-6 rounded-2xl select-none cursor-pointer text-center font-black uppercase tracking-wider block"
                >
                  {isBlowing ? "💨 SOPRANDO... SEGURE FIRME!" : "👉 MANTENHA PREMIDO PARA SOPRAR"}
                </button>
              ) : (
                <div className="text-xs text-gray-400 leading-normal italic bg-[#00D4B2]/10 p-3.5 border border-[#00D4B2]/20 rounded-xl leading-relaxed text-center">
                  "O captador de vácuo acústico está escutando o ar. Emita um sopro contínuo no microfone..."
                </div>
              )}

              <button
                onClick={resetAllSim}
                className="text-xs text-gray-500 hover:text-white cursor-pointer transition-colors pt-2 uppercase font-bold"
              >
                Voltar à Configuração
              </button>
            </div>
          </motion.div>
        )}

        {/* PHASE 3: SCANNINING / VARREDURA */}
        {simState === 'scanning' && (
          <motion.div
            key="scanning"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-[#0B132B] border border-white/5 rounded-3xl p-8 max-w-md mx-auto text-center shadow-2xl space-y-6 relative overflow-hidden"
          >
            {/* Scanner line going up and down */}
            <div className="absolute top-0 bottom-0 left-0 right-0 pointer-events-none flex flex-col justify-between overflow-hidden">
              <motion.div 
                animate={{ y: [0, 300, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="w-full h-1 bg-[#00D4B2] shadow-[0_0_15px_rgba(0,212,178,0.8)] filter blur-[0.5px]"
              />
            </div>

            <div className="flex justify-center">
              <RefreshCw className="w-12 h-12 text-[#00D4B2] animate-spin" style={{ animationDuration: '2.5s' }} />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-widest text-[#00D4B2] uppercase font-bold animate-pulse block">
                ANÁLISE DE VARREDURA INTEGRAL
              </span>
              <h3 className="text-lg font-black text-white uppercase">Cromotografia em Curso...</h3>
              <p className="text-xs text-emerald-400 font-mono italic leading-relaxed min-h-[40px] px-4">
                {scanMessage}
              </p>
            </div>

            <span className="block text-[9px] text-gray-500 font-mono">
              SISTEMA REGULAMENTADO DE METROLOGIA • 2026
            </span>
          </motion.div>
        )}

        {/* PHASE 4: DETAILED TICKET & RESULT REPORT */}
        {simState === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-2xl mx-auto space-y-6 animate-fade-in"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left results column */}
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6.5 space-y-5 flex flex-col justify-between shadow-xl">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-3">
                    <CheckCircle className="w-4.5 h-4.5 text-[#00D4B2]" />
                    <span className="uppercase tracking-wider font-mono text-xs">Amostra Biológica Validada</span>
                  </h3>

                  {/* Circle display */}
                  <div className="flex flex-col items-center justify-center py-6 bg-[#0B132B]/40 rounded-2xl border border-white/5 p-4 text-center mt-4">
                    <span className="text-[10px] font-mono text-gray-400 tracking-wider uppercase font-bold">Teor de Álcool no Sangue (TAS)</span>
                    <span className={`text-6xl font-black font-mono mt-2 tracking-tight ${
                      finalRecord.bloodAlcoholLevel >= 1.2 
                        ? 'text-red-500' 
                        : finalRecord.bloodAlcoholLevel >= 0.3 
                          ? 'text-orange-500' 
                          : 'text-[#00D4B2]'
                    }`}>
                      {finalRecord.bloodAlcoholLevel.toFixed(2)} <span className="text-sm font-semibold uppercase tracking-wider text-gray-400">g/l</span>
                    </span>
                    
                    <span className={`mt-3.5 px-4.5 py-1.5 rounded-xl text-[10.5px] font-black uppercase tracking-wider font-mono border ${
                      finalRecord.bloodAlcoholLevel >= 1.2 
                        ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_12px_rgba(239,68,68,0.25)] animate-pulse' 
                        : finalRecord.bloodAlcoholLevel >= 0.3 
                          ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' 
                          : 'bg-[#00D4B2]/10 text-[#00D4B2] border-[#00D4B2]/20'
                    }`}>
                      {finalRecord.bloodAlcoholLevel >= 1.2 
                        ? '🚨 CRIME (DETENÇÃO IMEDIATA)' 
                        : finalRecord.bloodAlcoholLevel >= 0.3 
                          ? '⚠️ CONTRA-ORDENAÇÃO GRAVE' 
                          : '✅ APTO PARA CONDUÇÃO INDEPENDENTE'}
                    </span>
                  </div>

                  {/* legal details */}
                  <div className="space-y-3.5 mt-5 text-xs font-sans">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Capacidade de Resolução Motora:</span>
                      <span className={`font-black uppercase text-xs ${finalRecord.canDrive ? 'text-[#00D4B2]' : 'text-red-400'}`}>
                        {finalRecord.canDrive ? 'Garantir Segurança ✓' : 'Inibido por Etanol ✗'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Massa de Álcool Estimada:</span>
                      <span className="font-mono font-bold text-white text-xs">{finalRecord.alcoholGrams} gramas na corrente</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-gray-400">Risco Penal Directo:</span>
                      <span className={`font-mono font-black text-xs ${
                        finalRecord.arrestRisk === 'Crime Gravíssimo' 
                          ? 'text-red-500' 
                          : finalRecord.arrestRisk === 'Grave' 
                            ? 'text-orange-400' 
                            : 'text-[#00D4B2]'
                      }`}>
                        {finalRecord.arrestRisk === 'Crime Gravíssimo' ? 'MEDIDA INAFIANÇÁVEL PRISÃO' : finalRecord.arrestRisk === 'Grave' ? 'SUSPENSÃO DA CARTA E MULTA' : 'ISENTO DE PUNIÇÕES'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={resetAllSim}
                  className="w-full mt-4 bg-[#0B132B] hover:bg-[#121c3b] border border-white/5 text-gray-300 font-bold text-xs uppercase py-3 rounded-2xl transition-all cursor-pointer text-center"
                >
                  Efectuar Novo Sopro
                </button>
              </div>

              {/* Right: Realistic Traffic Ticket receipt representation */}
              <div className="bg-white/5 border border-white/5 rounded-3xl p-6.5 flex flex-col justify-between shadow-xl relative overflow-hidden font-mono">
                {/* Visual thermal ticket cuts edge */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-500 via-transparent to-gray-500 bg-[length:4px_4px]" />
                
                <div className="space-y-4">
                  <div className="logo text-center border-b border-dashed border-white/10 pb-3">
                    <FileText className="w-6 h-6 text-gray-400 mx-auto mb-1 animate-pulse" />
                    <span className="text-[10px] font-bold text-white uppercase block">REPÚBLICA DE MOÇAMBIQUE</span>
                    <span className="text-[8.5px] text-gray-400 block tracking-widest mt-0.5">CONTROLO E FISCALIZAÇÃO RODOVIÁRIA</span>
                  </div>

                  {/* Receipt lists */}
                  <div className="space-y-2 text-[10px] text-gray-400 font-mono leading-relaxed">
                    <div className="flex justify-between">
                      <span>DOC REF:</span>
                      <span className="text-white font-bold">ALC-REG-{Math.floor(Math.random() * 900000 + 100000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>CANDIDATO:</span>
                      <span className="text-white font-bold">EXAMINANDO COCKPIT</span>
                    </div>
                    <div className="flex justify-between">
                      <span>BIO GÉNERO:</span>
                      <span className="text-white font-bold">{gender === 'male' ? 'MASCULINO' : 'FEMININO'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PESO CONDUTOR:</span>
                      <span className="text-white font-bold">{weight} KG</span>
                    </div>
                    <div className="flex justify-between">
                      <span>PRESET ANALISADO:</span>
                      <span className="text-[#00D4B2] font-bold uppercase">{drinkScenario.replace('_', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TEMPO DE ABSORÇÃO:</span>
                      <span className="text-white font-bold">{hoursElapsed} HORAS</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-white/10 pt-2 text-xs">
                      <span className="text-white select-none">RESULTADO TAS:</span>
                      <span className="text-white font-black">{finalRecord.bloodAlcoholLevel.toFixed(2)} G/L DE SANGUE</span>
                    </div>
                  </div>

                  {/* Legal warning excerpt */}
                  <div className="bg-black/25 text-[8.5px] leading-relaxed p-3.5 border border-white/5 rounded-xl border-dashed">
                    <span className="text-rose-400 font-bold block uppercase mb-1">CÓDIGO DE TRÂNSITO ART. 81:</span>
                    "Qualquer resultado superior a <strong>0.30 g/l</strong> em via pública é classificado como condução sob influência, incorrendo na perda imediata de 6 pontos e aplicação pecuniária pecada."
                  </div>
                </div>

                <div className="text-center pt-3 border-t border-dashed border-white/10 text-[8.5px] text-gray-500 leading-none">
                  OBRIGADO POR CONDUZIR COM PRUDÊNCIA RODOVIÁRIA
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
