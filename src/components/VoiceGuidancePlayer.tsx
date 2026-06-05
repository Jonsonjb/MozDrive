import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Play, Pause, Square, Radio, HelpCircle, Sparkles } from 'lucide-react';

interface VoiceGuidancePlayerProps {
  textToSpeak: string;
  lessonTitle: string;
}

export function VoiceGuidancePlayer({ textToSpeak, lessonTitle }: VoiceGuidancePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1.0); // Condução de velocidade da voz
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      // Filter for Portuguese language voices (pt-PT or pt-BR)
      const ptVoices = voices.filter(v => v.lang.startsWith('pt'));
      setAvailableVoices(ptVoices.length > 0 ? ptVoices : voices);

      // Default select a Portuguese voice if available
      if (ptVoices.length > 0) {
        // Prefer pt-PT if available for Mozambique context
        const ptPtVoice = ptVoices.find(v => v.lang.includes('PT') || v.name.toLowerCase().includes('portugal'));
        setSelectedVoice(ptPtVoice || ptVoices[0]);
      } else if (voices.length > 0) {
        setSelectedVoice(voices[0]);
      }
    };

    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Cleanup speech when component unmounts or text changes
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop speech if lesson changes
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, [textToSpeak]);

  const handlePlay = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
      return;
    }

    // Cancel existing
    window.speechSynthesis.cancel();

    // Clean text from markdown code or braces if any for a clear reading experience
    const cleanText = textToSpeak
      .replace(/[*_#`~]/g, '') // remove markdown syntax
      .trim();

    // We can announce the lesson title first
    const fullSpeech = `Aula de Código. Título: ${lessonTitle}. Conteúdo. ${cleanText}`;

    const utterance = new SpeechSynthesisUtterance(fullSpeech);
    utteranceRef.current = utterance;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = rate;
    utterance.lang = selectedVoice ? selectedVoice.lang : 'pt-PT';

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.warn('Voice Guidance error speech:', e);
      setIsPlaying(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    if (isPlaying) {
      // Re-trigger with new rate to apply seamlessly
      setTimeout(() => {
        handlePlay();
      }, 50);
    }
  };

  const isSupported = typeof window !== 'undefined' && !!window.speechSynthesis;

  if (!isSupported) {
    return (
      <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-[11px] font-mono flex items-center space-x-2">
        <VolumeX className="w-4 h-4 text-red-400 shrink-0" />
        <span>Sintetizador de Voz indisponível no navegador actual. Experimente abrir numa nova aba.</span>
      </div>
    );
  }

  return (
    <div className="bg-[#0B132B]/80 hover:bg-[#0B132B]/95 p-4 rounded-2xl border border-[#00D4B2]/20 shadow-md space-y-3 transition-colors">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2.5">
        <div className="flex items-center space-x-2">
          <div className="relative flex items-center justify-center">
            <Volume2 className={`w-4 h-4 text-[#00D4B2] ${isPlaying && !isPaused ? 'animate-bounce' : ''}`} />
            {isPlaying && !isPaused && (
              <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            )}
          </div>
          <div>
            <h4 className="text-white text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <span>Guia por Áudio Ativo</span>
              <Sparkles className="w-3 h-3 text-cyan-400" />
            </h4>
            <p className="text-[9px] text-gray-500 font-mono uppercase tracking-wider">Escute a matéria em áudio-livros</p>
          </div>
        </div>

        {/* Voice Selection if multiple exist */}
        {availableVoices.length > 1 && (
          <select
            value={selectedVoice?.name || ''}
            onChange={(e) => {
              const voice = availableVoices.find(v => v.name === e.target.value);
              if (voice) setSelectedVoice(voice);
            }}
            className="bg-[#1C2541] border border-white/5 text-gray-300 font-mono text-[9px] uppercase px-2 py-1 rounded focus:outline-none focus:border-[#00D4B2] h-6 select-auto"
          >
            {availableVoices.map((v) => (
              <option key={v.name} value={v.name}>
                🎙️ {v.name.slice(0, 18)} ({v.lang})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Controls Container */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Buttons Grid */}
        <div className="flex gap-2.5">
          {!isPlaying || isPaused ? (
            <button
              onClick={handlePlay}
              className="py-1.5 px-3 bg-[#00D4B2] hover:bg-[#00bda0] text-[#0B132B] hover:scale-[1.03] active:scale-95 text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center gap-1.5 cursor-pointer transition-all shadow-[#00D4B2]/10 shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Ouvir</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="py-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 hover:scale-[1.03] active:scale-95 text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Pause className="w-3 h-3 fill-current" />
              <span>Pausar</span>
            </button>
          )}

          {(isPlaying || isPaused) && (
            <button
              onClick={handleStop}
              className="py-1.5 px-3 bg-white/5 hover:bg-white/10 hover:border-rose-500/20 text-gray-400 hover:text-rose-400 text-[10px] font-mono uppercase tracking-widest rounded-lg flex items-center gap-1 border border-white/5 cursor-pointer transition-all"
            >
              <Square className="w-2.5 h-2.5 fill-current" />
              <span>Parar</span>
            </button>
          )}
        </div>

        {/* Speed rate parameters */}
        <div className="flex items-center space-x-2 text-[10px] font-mono text-gray-400">
          <span>Velocidade:</span>
          <div className="flex gap-1 bg-white/5 p-0.5 rounded border border-white/5">
            {[0.8, 1.0, 1.2, 1.5].map((r) => (
              <button
                key={r}
                onClick={() => handleRateChange(r)}
                className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                  rate === r 
                    ? 'bg-[#00D4B2] text-[#0B132B] font-black' 
                    : 'hover:bg-white/5 hover:text-white'
                }`}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
