import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import { MozDriveLogo } from './MozDriveLogo';

interface SplashCockpitProps {
  onComplete: () => void;
}

export const SplashCockpit: React.FC<SplashCockpitProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);

  useEffect(() => {
    // Phase 1 -> Phase 2 (Car and endless road scale transition)
    const t1 = setTimeout(() => {
      setPhase(2);
    }, 1200);

    // Phase 2 -> Phase 3 (Steering wheel elastic scale pop)
    const t2 = setTimeout(() => {
      setPhase(3);
    }, 2800);

    // Phase 3 -> Phase 4 (Fade out and complete)
    const t3 = setTimeout(() => {
      setPhase(4);
    }, 4500);

    const tComplete = setTimeout(() => {
      onComplete();
    }, 5100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tComplete);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B132B] overflow-hidden text-white font-sans px-4 select-none">
      {/* Decorative stars / constellations in the background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#1C2541] via-[#0B132B] to-[#050B1A] opacity-80" />
      
      <div className="absolute top-6 flex items-center space-x-2 text-xs font-mono text-[#00D4B2]/60 z-10 tracking-widest uppercase">
        <Compass className="w-4 h-4 animate-spin-slow" />
        <span>MOZDRIVE MZ • COCKPIT</span>
      </div>

      {/* Screen Container */}
      <div className="relative w-full max-w-md flex flex-col items-center justify-center z-10">
        
        {/* Phase 1: Infinite Road and Fast Car */}
        {phase === 1 && (
          <motion.div
            initial={{ scale: 1, opacity: 1 }}
            animate={{ scale: 0.2, opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
            className="flex flex-col items-center"
          >
            {/* Infinite Road Perspective */}
            <div className="relative w-64 h-32 flex items-center justify-center overflow-hidden rounded-lg bg-[#1C2541]/40 border border-white/5 shadow-inner">
              {/* Converging lines */}
              <div className="absolute bottom-0 w-2 h-32 bg-gradient-to-t from-gray-500/80 to-transparent origin-bottom rotate-45 left-1/4" />
              <div className="absolute bottom-0 w-2 h-32 bg-gradient-to-t from-gray-500/80 to-transparent origin-bottom -rotate-45 right-1/4" />
              <div className="absolute bottom-0 w-1 h-32 bg-dashed border-r border-[#00D4B2]/40 left-[calc(50%-1px)]" />

              {/* Vector Car Moving */}
              <motion.div
                initial={{ y: 20, scale: 0.6 }}
                animate={{ y: -45, scale: 1.6 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
                className="absolute"
              >
                {/* Visual Car Rendered elegantly as SVG */}
                <svg className="w-16 h-12" viewBox="0 0 64 48" fill="none">
                  <path d="M12 24L18 10C19 8 21 7 24 7H40C43 7 45 8 46 10L52 24C56 25 58 28 58 32V38C58 40 56 42 54 42H52C51 42 50 41 50 40V37H14V40C14 41 13 42 12 42H10C8 42 6 40 6 38V32C6 28 8 25 12 24Z" fill="#00D4B2" />
                  <path d="M16 22L20 12H44L48 22H16Z" fill="#0E1726" />
                  {/* Glowing Taillights / Headlights */}
                  <circle cx="16" cy="32" r="3" fill="#FFF" className="animate-ping" />
                  <circle cx="48" cy="32" r="3" fill="#FFF" className="animate-ping" />
                </svg>
              </motion.div>
            </div>
            <p className="mt-4 text-xs font-mono text-[#00D4B2] tracking-widest text-center">
              INICIANDO SIMULADOR DE COCKPIT...
            </p>
          </motion.div>
        )}

        {/* Phase 2 & 3: Animated Mozambique Steering Logo Grand Reveal */}
        {(phase === 2 || phase === 3) && (
          <div className="flex flex-col items-center justify-center">
            {/* Steering Wheel Logo Wrapper */}
            <motion.div
              initial={{ scale: 0.4, rotate: -360, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ 
                type: "spring",
                stiffness: 110,
                damping: 15,
                duration: 1.2
              }}
              className="relative p-2 rounded-full shadow-[0_0_50px_rgba(0,212,178,0.25)] flex items-center justify-center"
            >
              <MozDriveLogo size={phase === 2 ? 180 : 140} animated={true} />
            </motion.div>

            {/* Phase 3: Brand Text Fade-in with Mozambique Identity Logo */}
            {phase === 3 && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: "easeOut" }}
                className="flex flex-col items-center mt-6 text-center"
              >
                <h1 className="text-2xl font-black tracking-tight text-white uppercase leading-none">
                  MOZDRIVE MZ
                </h1>
                <p className="text-[#00D4B2] text-[10px] font-mono tracking-[0.3em] uppercase leading-none mt-2 font-black">
                  COCKPIT INSTRUTOR PROFISSIONAL
                </p>
                <div className="mt-5 flex items-center space-x-1.5 text-[10px] text-gray-400 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00D4B2] animate-ping" />
                  <span>PREPARANDO O COCKPIT RODOVIÁRIO...</span>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-6 text-[10px] text-gray-500 font-mono text-center">
        Versão Web PWA v2026.1 • Desenvolvido com Estabilidade Máxima
      </div>
    </div>
  );
};

