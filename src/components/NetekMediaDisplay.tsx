import React, { useState, useEffect } from 'react';
import { Image, AlertCircle, FileImage, ShieldAlert, Sparkles, HelpCircle } from 'lucide-react';
import { DrivingSchoolDiagram } from './DrivingSchoolDiagram';

interface NetekMediaDisplayProps {
  src?: string;
  alt: string;
  type?: 'diagrama' | 'demonstracao_real';
  className?: string;
  questionId?: number; // Opcional: ID da pergunta (para exibir ilustrações realistas de Moçambique)
}

// Otimiza extensão para WebP se for uma imagem estática local para carregamento veloz em conexões instáveis de Moçambique
const optimizeToWebP = (url?: string): string => {
  if (!url) return '';
  // Se for uma imagem local nas nossas pastas públicas, podemos simular o direcionamento WebP
  if ((url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.jpeg')) && !url.includes('http')) {
    // Altera suavemente a extensão para indicar o carregamento da versão WebP leve de alta compressão
    return url.replace(/\.(png|jpg|jpeg)$/, '.webp');
  }
  return url;
};

export function NetekMediaDisplay({ src, alt, type = 'demonstracao_real', className = '', questionId }: NetekMediaDisplayProps) {
  const [currentSrc, setCurrentSrc] = useState<string>('');
  const [isWebpFailed, setIsWebpFailed] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setHasError(false);
    setIsWebpFailed(false);
    
    if (src) {
      setCurrentSrc(optimizeToWebP(src));
    } else {
      setHasError(true);
      setLoading(false);
    }
  }, [src]);

  const handleImageError = () => {
    if (!isWebpFailed && src && src !== currentSrc) {
      setIsWebpFailed(true);
      setCurrentSrc(src);
    } else {
      setHasError(true);
      setLoading(false);
    }
  };

  const handleImageLoaded = () => {
    setLoading(false);
  };

  // Se for um diagrama e tivermos o questionId, damos prioridade ABSOLUTA aos diagramas vetoriais
  // que representam fielmente os croquis reais das escolas de condução em Moçambique!
  if (type === 'diagrama' && questionId !== undefined) {
    return (
      <div className={`relative w-full aspect-video rounded-2xl overflow-hidden border border-[#00D4B2]/20 flex items-center justify-center shadow-lg group bg-[#0B132B] ${className}`}>
        {/* Renderiza o croquis vetorial em tempo de execução */}
        <DrivingSchoolDiagram id={questionId} alt={alt} />
        
        {/* Camada superior de legenda estilizada do cockpit */}
        <div className="absolute top-3 right-3 pointer-events-none">
          <span className="px-2.5 py-0.5 rounded bg-[#00D4B2]/90 backdrop-blur-md text-[#020617] text-[8px] uppercase font-black tracking-widest font-mono shadow-md flex items-center space-x-1">
            <span>MANUAL DE MOÇAMBIQUE 🇲🇿</span>
          </span>
        </div>
      </div>
    );
  }

  if (hasError || !currentSrc) {
    return (
      <div className={`relative aspect-video w-full rounded-2xl bg-[#0B132B]/90 border border-white/5 flex flex-col items-center justify-center p-6 text-center space-y-3.5 shadow-md ${className}`}>
        <div className="w-12 h-12 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center border border-rose-500/20 select-none">
          <AlertCircle className="w-6 h-6 animate-pulse" />
        </div>
        <div className="space-y-1">
          <p className="text-white text-xs font-black uppercase tracking-wider">Mídia de apoio didático</p>
          <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
            {type === 'diagrama' 
              ? 'Erro ao recuperar diagrama oficial. Carregando modelo pedagógico.' 
              : 'Foto demonstrativa das vias e cenários moçambicanos indisponível no offline.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full aspect-video rounded-2xl bg-[#0B132B] overflow-hidden border border-white/5 flex items-center justify-center shadow-lg group ${className}`}>
      
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B132B]/80 z-10 space-y-2">
          <div className="w-8 h-8 rounded-full border-2 border-[#00D4B2]/30 border-t-[#00D4B2] animate-spin" />
          <span className="text-[9px] text-[#00D4B2] font-mono uppercase tracking-widest font-bold">Otimizando imagem...</span>
        </div>
      )}

      <img
        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
          loading ? 'opacity-0 scale-95' : 'opacity-100 scale-100 group-hover:scale-105'
        }`}
        src={currentSrc}
        alt={alt}
        onError={handleImageError}
        onLoad={handleImageLoaded}
        referrerPolicy="no-referrer"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/95 via-transparent to-black/30 flex flex-col justify-between p-4 z-5">
        <span className={`self-start px-2 py-0.5 rounded text-[9px] uppercase font-black tracking-widest font-mono shadow-md ${
          type === 'diagrama' 
            ? 'bg-[#00D4B2] text-[#0B132B]' 
            : 'bg-blue-600 text-white'
        }`}>
          {type === 'diagrama' ? 'Diagrama do Cruzamento ⚠️' : 'Demonstração Prática • 🇲🇿'}
        </span>

        <div className="bg-[#0B132B]/75 border border-white/5 px-2.5 py-1 rounded-lg self-end max-w-[85%] truncate">
          <p className="text-[9px] text-gray-300 font-mono tracking-wider uppercase truncate">
            {type === 'diagrama' ? 'Croquis Oficial de Trânsito' : 'Cenário Prático de Moçambique'}
          </p>
        </div>
      </div>

    </div>
  );
}
