import React, { useState } from 'react';
import { 
  Search, Volume2, VolumeX, ShieldAlert, BookOpen, 
  Octagon as OctagonIcon, Ban as BanIcon, Clock as ClockIcon, 
  ChevronRight as ChevronRightIcon, MapPin as MapPinIcon, 
  User as UserIcon, Activity as ActivityIcon, ArrowUp as ArrowUpIcon, 
  Flame as FlameIcon, AlertTriangle as AlertTriangleIcon, HelpCircle
} from 'lucide-react';
import { codeArticles, Article } from '../data/articles';
import { trafficSigns, Sinal } from '../data/sinais';

const iconMap: { [key: string]: React.ComponentType<any> } = {
  Octagon: OctagonIcon,
  Ban: BanIcon,
  Clock: ClockIcon,
  ChevronRight: ChevronRightIcon,
  MapPin: MapPinIcon,
  User: UserIcon,
  Activity: ActivityIcon,
  ArrowUp: ArrowUpIcon,
  Flame: FlameIcon,
  AlertTriangle: AlertTriangleIcon
};

export const LegislativeModule: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'artigos' | 'sinais'>('artigos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [speakingSignId, setSpeakingSignId] = useState<string | null>(null);

  // Sign filter
  const [selectedSignType, setSelectedSignType] = useState<'Todos' | 'Regulamentação' | 'Indicação' | 'Perigo'>('Todos');

  // Categories extraction
  const categories = ['Todos', ...Array.from(new Set(codeArticles.map(a => a.category)))];

  // Filtering articles
  const filteredArticles = codeArticles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.number.toString().includes(searchQuery);

    const matchesCategory = selectedCategory === 'Todos' || article.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Filtering traffic signs
  const filteredSigns = trafficSigns.filter((sign) => {
    const matchesSearch =
      sign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sign.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sign.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedSignType === 'Todos' || sign.type === selectedSignType;

    return matchesSearch && matchesType;
  });

  const speakArticle = (article: Article) => {
    if ('speechSynthesis' in window) {
      if (speakingId === article.number) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }
      
      window.speechSynthesis.cancel();
      const speakText = `Artigo número ${article.number}: ${article.title}. ${article.text}. Dica de exame: ${article.rasteiraExame || 'Sem rasteiras conhecidas'}`;
      const utterance = new SpeechSynthesisUtterance(speakText);
      
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find(v => v.lang.startsWith('pt') || v.lang.includes('PT'));
      if (ptVoice) {
        utterance.voice = ptVoice;
      }
      
      utterance.onend = () => {
        setSpeakingId(null);
      };
      
      window.speechSynthesis.speak(utterance);
      setSpeakingId(article.number);
    } else {
      alert("A reprodução de áudio não é suportada no seu navegador actual.");
    }
  };

  const speakSign = (sign: Sinal) => {
    if ('speechSynthesis' in window) {
      if (speakingSignId === sign.id) {
        window.speechSynthesis.cancel();
        setSpeakingSignId(null);
        return;
      }
      
      window.speechSynthesis.cancel();
      const speakText = `Sinal ${sign.id}: ${sign.title}. É um sinal de ${sign.type}. Descrição: ${sign.description}. Exemplo prático em Moçambique: ${sign.exampleScenario}`;
      const utterance = new SpeechSynthesisUtterance(speakText);
      
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find(v => v.lang.startsWith('pt') || v.lang.includes('PT'));
      if (ptVoice) {
        utterance.voice = ptVoice;
      }
      
      utterance.onend = () => {
        setSpeakingSignId(null);
      };
      
      window.speechSynthesis.speak(utterance);
      setSpeakingSignId(sign.id);
    } else {
      alert("A reprodução de áudio não é suportada no seu navegador actual.");
    }
  };

  // Helper to render beautiful visual sign representations using premium vector-grade SVG
  const renderSignShape = (sign: Sinal) => {
    if (sign.customSvg) {
      return (
        <svg
          viewBox="0 0 100 100"
          className="w-16 h-16 shrink-0 select-none drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)] transition-transform duration-300 group-hover:scale-105"
          dangerouslySetInnerHTML={{ __html: sign.customSvg }}
        />
      );
    }
    return (
      <div className="w-16 h-16 bg-[#121212] rounded-2xl flex items-center justify-center shrink-0 border border-white/5">
        <HelpCircle className="w-8 h-8 text-gray-400" />
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Top Toggle Bars: Artigos vs Sinais */}
      <div className="grid grid-cols-2 gap-3.5 bg-[#1E1E1E] p-1.5 rounded-2xl border border-white/5">
        <button
          onClick={() => {
            setActiveMode('artigos');
            setSearchQuery('');
          }}
          className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
            activeMode === 'artigos'
              ? 'bg-[#00D4B2] text-[#121212] shadow-md shadow-[#00D4B2]/10Scale font-black'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Manual de Artigos</span>
        </button>
        <button
          onClick={() => {
            setActiveMode('sinais');
            setSearchQuery('');
          }}
          className={`py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center space-x-2.5 cursor-pointer ${
            activeMode === 'sinais'
              ? 'bg-[#00D4B2] text-[#121212] shadow-md shadow-[#00D4B2]/10Scale font-black'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <OctagonIcon className="w-4 h-4" />
          <span>Biblioteca de Sinais</span>
        </button>
      </div>

      {/* Main Search Bar Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1E1E1E] p-5 rounded-3xl shadow-lg border border-white/5">
        <div className="flex items-center space-x-3 text-white">
          <div className="w-9 h-9 bg-[#00D4B2]/10 border border-[#00D4B2]/20 rounded-xl flex items-center justify-center">
            {activeMode === 'artigos' ? (
              <BookOpen className="w-5 h-5 text-[#00D4B2]" />
            ) : (
              <OctagonIcon className="w-5 h-5 text-[#00D4B2]" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider">
              {activeMode === 'artigos' ? 'Código da Estrada de Moçambique' : 'Biblioteca Oficial de Sinais de Trânsito'}
            </h2>
            <p className="text-[10px] text-gray-400 tracking-widest font-mono">SINALIZAÇÃO REGULAMENTAR OFICIAL</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00D4B2] w-4 h-4" />
          <input
            type="text"
            placeholder={activeMode === 'artigos' ? "Pesquisar por Artigo ou conteúdo..." : "Pesquisar sinal por título, finalidade..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#121212] text-white pl-10 pr-4 py-2.5 rounded-xl border border-white/5 focus:outline-none focus:border-[#00D4B2] text-xs font-mono"
          />
        </div>
      </div>

      {/* Mode 1: Code Articles view */}
      {activeMode === 'artigos' && (
        <div className="space-y-6">
          {/* Categories Horizontal Scrolling Filter */}
          <div className="flex space-x-2.5 overflow-x-auto pb-2 scrollbar-none border-b border-white/5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-all mb-2 ${
                  selectedCategory === cat
                    ? 'bg-[#00D4B2]/15 text-[#00D4B2] border border-[#00D4B2]/30 font-extrabold shadow-sm'
                    : 'bg-white/5 border border-white/5 text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Articles list */}
          <div className="grid grid-cols-1 gap-5">
            {filteredArticles.length > 0 ? (
              filteredArticles.map((article) => (
                <div
                  key={article.number}
                  className="relative bg-[#1E1E1E] border border-white/5 hover:border-white/10 rounded-2xl p-6 shadow-md flex flex-col justify-between hover:bg-white/10 transition-all group"
                >
                  {/* Top Row */}
                  <div className="flex justify-between items-center mb-4">
                    <span className="px-3 py-1 rounded-lg bg-[#00D4B2]/10 text-[#00D4B2] text-[10px] font-mono font-black uppercase tracking-wider">
                      ARTIGO {article.number}
                    </span>
                    
                    <button
                      onClick={() => speakArticle(article)}
                      className={`p-2 rounded-xl transition-all border cursor-pointer ${
                        speakingId === article.number
                          ? 'bg-[#00D4B2] border-[#00D4B2] text-[#121212]'
                          : 'bg-white/5 border-white/15 text-gray-400 hover:text-white'
                      }`}
                      title={speakingId === article.number ? "Parar leitura" : "Ouvir Artigo"}
                    >
                      {speakingId === article.number ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Body Content */}
                  <h3 className="text-white font-extrabold text-sm leading-snug mb-2 group-hover:text-[#00D4B2] transition-colors uppercase tracking-wide">
                    {article.title}
                  </h3>
                  <p className="text-gray-300 text-xs leading-relaxed mb-4">
                    {article.text}
                  </p>

                  {/* Penalties */}
                  {article.penalties && (
                    <div className="mb-4 text-xs bg-red-950/20 text-red-300 px-4 py-3 rounded-xl border border-red-500/15 flex items-start space-x-2">
                      <span className="font-bold text-red-400 shrink-0 uppercase tracking-wider font-mono text-[9px] mt-0.5">Punição:</span>
                      <p className="text-[11px]">{article.penalties}</p>
                    </div>
                  )}

                  {/* Rasteira Exame */}
                  {article.rasteiraExame && (
                    <div className="relative mt-auto bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-start space-x-3 shadow-inner">
                      <ShieldAlert className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-[10px] font-black text-amber-400 tracking-wider uppercase font-mono">
                          💥 RASTEIRA DE EXAME OFICIAL
                        </h5>
                        <p className="text-xs text-amber-100/95 mt-1 leading-relaxed italic">
                          "{article.rasteiraExame}"
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12 bg-white/5 rounded-3xl border border-dashed border-white/10">
                <p className="text-sm text-gray-400">Nenhum artigo encontrado para a pesquisa actual.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Traffic Signs view */}
      {activeMode === 'sinais' && (
        <div className="space-y-6">
          {/* Sign Category filter */}
          <div className="flex space-x-2.5 overflow-x-auto pb-2 scrollbar-none border-b border-white/5">
            {(['Todos', 'Regulamentação', 'Indicação', 'Perigo'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedSignType(type)}
                className={`px-4 py-2 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-all mb-2 ${
                  selectedSignType === type
                    ? 'bg-[#00D4B2]/15 text-[#00D4B2] border border-[#00D4B2]/30 font-extrabold shadow-sm'
                    : 'bg-white/5 border border-white/5 text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {type === 'Todos' ? 'Todos os Sinais' : `Sinais de ${type}`}
              </button>
            ))}
          </div>

          {/* Traffic signals cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredSigns.length > 0 ? (
              filteredSigns.map((sign) => {
                let badgeColor = 'bg-red-500/10 text-red-400 border-red-500/20';
                if (sign.type === 'Indicação') {
                  badgeColor = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                }

                return (
                  <div
                    key={sign.id}
                    className="bg-[#1E1E1E] border border-white/5 rounded-2xl p-5 flex space-x-4.5 hover:bg-white/10 transition-all shadow-md group"
                  >
                    {/* Visual diagram shape renderer */}
                    <div className="flex items-center justify-center bg-[#121212] p-1.5 rounded-2xl border border-white/5 w-24 h-24 shrink-0 shadow-inner">
                      {renderSignShape(sign)}
                    </div>

                    <div className="flex-1 flex flex-col justify-between space-y-1.5">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-mono text-gray-400 font-black">{sign.id}</span>
                          <div className="flex items-center space-x-1.5">
                            <button
                              onClick={() => speakSign(sign)}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                speakingSignId === sign.id
                                  ? 'bg-[#00D4B2] border-[#00D4B2] text-[#121212]'
                                  : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                              }`}
                              title={speakingSignId === sign.id ? "Parar leitura" : "Ouvir descrição"}
                            >
                              {speakingSignId === sign.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            </button>
                            <span className={`text-[9px] font-bold uppercase py-0.5 px-2 rounded-full border ${badgeColor}`}>
                              {sign.type}
                            </span>
                          </div>
                        </div>
                        <h4 className="text-white text-sm font-extrabold group-hover:text-[#00D4B2] transition-all">
                          {sign.title}
                        </h4>
                        <p className="text-gray-400 text-xs mt-1 line-clamp-2 leading-relaxed">
                          {sign.description}
                        </p>
                      </div>

                      <div className="text-[10px] text-gray-500 border-t border-white/5 pt-1.5">
                        <span className="font-mono uppercase font-bold text-gray-400">Contexto Real:</span>{' '}
                        <span className="italic">{sign.exampleScenario}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 bg-white/5 col-span-2 rounded-3xl border border-dashed border-white/10">
                <p className="text-sm text-gray-400">Nenhum sinal rodoviário encontrado.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Territory validation credit */}
      <div className="text-center text-[10px] text-gray-500 font-mono py-2 uppercase tracking-widest">
        Todos os sinais e símbolos respeitam estritamente o Regulamento do Trânsito da República de Moçambique.
      </div>
    </div>
  );
};
