import React, { useState } from 'react';
import { Compass, Gauge, Info, Volume2, ShieldAlert, Navigation, Sun, CloudRain, ShieldCheck, Activity, AlertOctagon } from 'lucide-react';

interface LimitadorVelocidadeProps {
  currentSpeed: number;
  setCurrentSpeed: (speed: number) => void;
  speedLimit: number;
  setSpeedLimit: (limit: number) => void;
  gpsActive: boolean;
  setGpsActive: (active: boolean) => void;
  theme: 'dark' | 'light';
  learnerProfileClass?: 'B' | 'C' | 'D';
}

export const LimitadorVelocidade: React.FC<LimitadorVelocidadeProps> = ({
  currentSpeed,
  setCurrentSpeed,
  speedLimit,
  setSpeedLimit,
  gpsActive,
  setGpsActive,
  theme,
  learnerProfileClass = 'B'
}) => {

  const mozRoadPresets = [
    { name: "Marginal de Maputo", limit: 60, desc: "Avenida costeira urbana, fiscalização acentuada." },
    { name: "Circular de Maputo", limit: 80, desc: "Via rápida periférica com fluxo elevado." },
    { name: "Estrada Nacional EN1", limit: 100, desc: "Principal corredor rodoviário inter-provincial." },
    { name: "Autoestrada Maputo-Catembe", limit: 120, desc: "Via rápida de portagem com limite máximo legal." }
  ];

  const handleTestSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const current = currentSpeed > 0 ? currentSpeed : 75;
      const speechMsg = `Demonstração do Alerta de Velocidade. Se estiver a rodar a ${current} quilómetros por hora numa zona de ${speedLimit}, o sistema emitirá este sinal sonoro. Reduza a velocidade por favor para evitar acidentes na via pública!`;
      const utterance = new SpeechSynthesisUtterance(speechMsg);
      utterance.lang = 'pt-PT';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("A síntese de voz não é suportada neste navegador.");
    }
  };

  const speedPercentage = Math.min((currentSpeed / 140) * 100, 100);
  const isOverLimit = currentSpeed > speedLimit;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header card with information */}
      <div className="frosted-glass p-5 rounded-3xl flex items-center justify-between shadow-lg border border-white/5">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 bg-[#00D4B2]/10 border border-[#00D4B2]/20 rounded-xl flex items-center justify-center">
            <Gauge className="w-5 h-5 text-[#00D4B2] animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase tracking-tight">Limitador de Velocidade Inteligente</h2>
            <p className="text-[10px] text-[#00D4B2] font-mono tracking-widest">COCKPIT DE SEGURANÇA RODOVIÁRIA SADC</p>
          </div>
        </div>
        <div className={`text-[9.5px] font-mono px-3 py-1 rounded-full font-bold ${
          gpsActive ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/10' : 'bg-amber-500/15 text-amber-500 border border-amber-500/10'
        }`}>
          {gpsActive ? '📡 MODO SATÉLITE ACTIVO' : '🎮 MODO SIMULADOR INTERACTIVO'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column: Speedometer Gauge */}
        <div className="lg:col-span-5 bg-white/5 border border-white/5 rounded-3xl p-6 flex flex-col justify-between items-center text-center shadow-xl space-y-6">
          <span className="text-[10px] text-gray-400 tracking-wider font-mono uppercase font-black">Velocímetro de Alta Precisão</span>

          <div className="relative w-56 h-56 flex items-center justify-center">
            {/* Speed circular radial representation */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="112"
                cy="112"
                r="90"
                stroke={theme === 'dark' ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)"}
                strokeWidth="12"
                fill="transparent"
              />
              <circle
                cx="112"
                cy="112"
                r="90"
                stroke={isOverLimit ? '#EF4444' : '#00D4B2'}
                strokeWidth="14"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 90}
                strokeDashoffset={2 * Math.PI * 90 * (1 - Math.min(currentSpeed, 140) / 140)}
                strokeLinecap="round"
                className="transition-all duration-300 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center select-none text-center">
              <span className={`text-6xl font-black font-mono tracking-tighter transition-all ${
                isOverLimit ? 'text-red-500 scale-110 font-extrabold animate-pulse' : theme === 'dark' ? 'text-white' : 'text-gray-950'
              }`}>
                {currentSpeed}
              </span>
              <span className="text-xs text-gray-400 font-mono uppercase font-bold mt-1 tracking-widest">KM/H</span>
              <span className="text-[9px] text-[#00D4B2] font-mono mt-0.5">Alvo: {speedLimit} km/h</span>
            </div>

            {/* Warning indicator floating inside */}
            {isOverLimit && (
              <div className="absolute -bottom-2 text-center animate-bounce">
                <span className="text-[10px] bg-red-500 text-white font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg flex items-center space-x-1 border border-white/20">
                  <ShieldAlert className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
                  <span>EXCESSO DETECTADO</span>
                </span>
              </div>
            )}
          </div>

          {/* Interactive slider */}
          <div className="w-full space-y-2 p-3.5 bg-black/10 border border-white/5 rounded-2xl">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-gray-400 uppercase">Simulador de Aceleração:</span>
              <span className="text-white font-black font-mono">{currentSpeed} km/h</span>
            </div>
            <input
              type="range"
              min="0"
              max="140"
              value={gpsActive ? 0 : currentSpeed}
              disabled={gpsActive}
              onChange={(e) => setCurrentSpeed(Number(e.target.value))}
              className="w-full accent-[#00D4B2] cursor-pointer h-2.5 rounded-lg"
            />
            {gpsActive ? (
              <span className="text-[9px] text-emerald-400 block text-center animate-pulse">
                A obter velocidade em tempo real através do sinal de GPS do seu smartphone.
              </span>
            ) : (
              <span className="text-[9.5px] text-gray-500 block text-center font-sans">
                Arraste a barra para simular o comportamento da viatura em circulação.
              </span>
            )}
          </div>

          {/* Test acoustic indicator button */}
          <button
            onClick={handleTestSpeech}
            className="w-full bg-[#0B132B] hover:bg-[#121c3b] border border-white/5 text-gray-300 font-bold text-xs uppercase py-3 rounded-2xl transition-all flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#00D4B2]" />
            <span>Testar Alarme Sintetizado</span>
          </button>
        </div>

        {/* Right column: Regulatory Controls and Moçambique Roads */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          {/* Section: GPS & Manual controls */}
          <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-5 shadow-xl">
            <h3 className="text-sm font-black text-white flex items-center space-x-2 border-b border-white/5 pb-3">
              <Compass className="w-4.5 h-4.5 text-[#00D4B2]" />
              <span className="uppercase tracking-wider font-mono text-xs">Captura Física do GPS Satélite</span>
            </h3>

            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Utilize o sensor de posicionamento global (GPS) do telemóvel para monitorizar a sua velocidade real enquanto conduz. O cockpit emitirá avisos por voz imediata em Português sempre que o limite for ultrapassado.
            </p>

            <button
              onClick={() => setGpsActive(!gpsActive)}
              className={`w-full py-4.5 px-4 rounded-2xl text-xs uppercase font-black tracking-wider transition-all cursor-pointer flex items-center justify-center space-x-2.5 border ${
                gpsActive
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                  : 'bg-blue-600/10 border-blue-600/35 text-blue-400 hover:bg-blue-600 hover:text-white hover:border-transparent'
              }`}
            >
              <Compass className={`w-5 h-5 ${gpsActive ? 'animate-spin' : ''}`} style={gpsActive ? { animationDuration: '4s' } : {}} />
              <span>{gpsActive ? 'DESACTIVAR CAPTURA REATIVADA GPS' : 'ACTIVAR VELOCÍMETRO GPS EM TEMPO REAL'}</span>
            </button>
          </div>

          {/* Section: Moçambique Regulatory Road Presets */}
          <div className="bg-white/5 border border-white/5 rounded-3xl p-6 space-y-4 shadow-xl">
            <h4 className="text-xs font-mono font-black text-[#00D4B2] tracking-wider uppercase">Rotas e Limites de Velocidade em Moçambique</h4>
            <p className="text-xs text-gray-400">
              Selecione uma via para configurar instantaneamente o limitador para a velocidade definida por lei pelo INATRO para automóveis ligeiros:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {mozRoadPresets.map((road) => (
                <button
                  key={road.name}
                  onClick={() => setSpeedLimit(road.limit)}
                  className={`p-4 rounded-2xl text-left border cursor-pointer transition-all ${
                    speedLimit === road.limit
                      ? 'bg-gradient-to-r from-red-500/10 to-red-500/5 border-red-500/45 text-red-400 shadow-[0_4px_12px_rgba(239,68,68,0.1)] scale-[1.01]'
                      : 'bg-[#0B132B]/40 border-white/5 hover:bg-white/5 hover:border-white/10 text-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-sm">{road.name}</span>
                    <span className="font-mono text-xs bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-lg font-black text-red-500 animate-pulse-slow">
                      {road.limit} km/h
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed">{road.desc}</p>
                </button>
              ))}
            </div>

            {/* Custom Limit setup */}
            <div className="border-t border-white/5 pt-4 space-y-2">
              <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider block font-black">Ajuste Livre do Limite Alvo:</span>
              <div className="flex items-center space-x-3.5">
                <input
                  type="range"
                  min="30"
                  max="145"
                  step="5"
                  value={speedLimit}
                  onChange={(e) => setSpeedLimit(Number(e.target.value))}
                  className="flex-1 accent-[#ef4444] cursor-pointer"
                />
                <span className="font-mono font-black text-sm text-red-400 shrink-0 w-16 text-right">
                  {speedLimit} KM/H
                </span>
              </div>
            </div>
          </div>

          {/* Legal and Educational insights */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex flex-col shadow-inner">
            <div className="flex items-start space-x-3.5">
              <Info className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <h5 className="text-[11px] font-black text-amber-400 tracking-wider uppercase font-mono">DICA DE PREVENÇÃO INATRO</h5>
                <p className="text-xs text-amber-100/90 mt-1 leading-relaxed">
                  "Exceder o limite de velocidade em mais de 20 km/h dentro das localidades em Moçambique constitui contra-ordenação grave, punível com multas severas e suspensão da carta de condução."
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NEW FEATURE: Braking & Stopping Distance Physics Simulator */}
      {(() => {
        const [roadCondition, setRoadCondition] = useState<'dry' | 'wet'>('dry');

        // Inertia mass multiplier based on INATRO vehicle categories
        const massMultiplier = learnerProfileClass === 'C' ? 1.6 : learnerProfileClass === 'D' ? 1.3 : 1.0;
        const vehicleTypeName = learnerProfileClass === 'C' 
          ? 'Pesado de Mercadorias (Inércia +60%)' 
          : learnerProfileClass === 'D' 
            ? 'Transporte Colectivo / Autocarro (Inércia +30%)' 
            : 'Automóvel Ligeiro Standard';

        // human reaction time: standard 1 second
        const reactionTime = 1;
        const speedMS = currentSpeed * 1000 / 3600;
        const reactionDistance = parseFloat((speedMS * reactionTime).toFixed(1));

        // friction coeff: dry = 0.7 (optimal tyres), wet = 0.35 (double stop distance)
        const frictionCoeff = roadCondition === 'dry' ? 0.7 : 0.35;
        const gravity = 9.81;

        const brakingDistance = currentSpeed > 0
          ? parseFloat(((Math.pow(speedMS, 2) / (2 * gravity * frictionCoeff)) * massMultiplier).toFixed(1))
          : 0;

        const totalStopDistance = parseFloat((reactionDistance + brakingDistance).toFixed(1));
        const safeFollowingDistance = parseFloat((speedMS * 2 * (learnerProfileClass !== 'B' ? 1.5 : 1.0)).toFixed(1));

        const maxScale = learnerProfileClass === 'C' ? 240 : 180; // Max visual meters scale adjusted for heavy loads
        const reactionPercent = Math.min((reactionDistance / maxScale) * 100, 100);
        const brakingPercent = Math.min((brakingDistance / maxScale) * 100, 100);
        const totalPercent = Math.min((totalStopDistance / maxScale) * 100, 100);

        return (
          <div className="w-full bg-white/5 border border-white/5 rounded-3xl p-6 shadow-xl space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center">
                  <Activity className="w-4.5 h-4.5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider font-sans">Simulador de Física de Paragem e Distâncias</h3>
                  <p className="text-[11px] text-[#00D4B2] leading-none mt-1 font-sans">Viatura activa: <strong className="underline decoration-dotted">{vehicleTypeName}</strong></p>
                </div>
              </div>

              {/* Surface Toggles */}
              <div className="flex bg-[#0B132B] p-1 rounded-xl border border-white/5 self-start md:self-center">
                <button
                  onClick={() => setRoadCondition('dry')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer ${
                    roadCondition === 'dry'
                      ? 'bg-amber-500/15 border border-amber-500/25 text-amber-400 font-extrabold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Piso Seco (🌞)</span>
                </button>
                <button
                  onClick={() => setRoadCondition('wet')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 cursor-pointer ${
                    roadCondition === 'wet'
                      ? 'bg-blue-500/15 border border-blue-500/25 text-blue-400 font-extrabold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>Chuva / Piso Molhado (🌧️)</span>
                </button>
              </div>
            </div>

            {/* Calculations Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-black/20 border border-white/5 rounded-2.5xl space-y-1">
                <span className="text-[9.5px] font-mono text-cyan-400 uppercase tracking-widest font-bold">1. Reacção (Humana)</span>
                <div className="text-2xl font-black text-white font-mono">{reactionDistance} m</div>
                <p className="text-[10px] text-gray-400 leading-normal">
                  Distância percorrida no tempo de reacção de <strong>1 segundo</strong> (antes de tocar no pedal).
                </p>
              </div>

              <div className="p-4 bg-black/20 border border-white/5 rounded-2.5xl space-y-1">
                <span className="text-[9.5px] font-mono text-orange-400 uppercase tracking-widest font-bold">2. Travagem (Física)</span>
                <div className="text-2xl font-black text-white font-mono">{brakingDistance} m</div>
                <p className="text-[10px] text-gray-400 leading-normal">
                  Espaço gasto após pressionar o travão até à imobilização total com coeficiente f = <strong>{frictionCoeff}</strong>.
                </p>
              </div>

              <div className="p-4 bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/20 rounded-2.5xl space-y-1">
                <span className="text-[9.5px] font-mono text-red-400 uppercase tracking-widest font-bold">3. Paragem Total</span>
                <div className="text-2xl font-black text-red-400 font-mono">{totalStopDistance} m</div>
                <p className="text-[10px] text-gray-300 leading-normal">
                  Soma absoluta da reacção e travagem. É o espaço <strong>mínimo necessário</strong> para evitar acidentes.
                </p>
              </div>

              <div className="p-4 bg-[#0B132B]/50 border border-white/5 rounded-2.5xl space-y-1">
                <span className="text-[9.5px] font-mono text-[#00D4B2] uppercase tracking-widest font-bold">4. Distância Segura (2s)</span>
                <div className="text-2xl font-black text-[#00D4B2] font-mono">{safeFollowingDistance} m</div>
                <p className="text-[10px] text-gray-300 leading-normal">
                  Distância mínima de segurança a manter do veículo da frente de acordo com a <strong>regra dos 2 segundos</strong>.
                </p>
              </div>
            </div>

            {/* Simulated Stopping Lane Track */}
            <div className="space-y-3 bg-black/30 border border-white/5 p-5 rounded-2.5xl">
              <div className="flex justify-between text-[10px] font-mono text-gray-400 uppercase tracking-wide">
                <span>Início do Perigo 🛑</span>
                <span>Escala do Simulator Física: {maxScale} metros Máx.</span>
              </div>

              <div className="relative w-full h-8 bg-zinc-900 border border-white/5 rounded-lg overflow-hidden flex">
                {/* Lane line dashes */}
                <div className="absolute top-1/2 left-0 right-0 h-[1.5px] border-t border-dashed border-gray-600/40 -translate-y-1/2 pointer-events-none" />
                
                {/* Reaction Distance visual Bar */}
                {currentSpeed > 0 && (
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-600/30 to-cyan-500/40 border-r border-[#00D4B2]/40 relative flex items-center pl-3 transition-all duration-300"
                    style={{ width: `${reactionPercent}%` }}
                    title={`Distância de Reacção: ${reactionDistance}m`}
                  >
                    <span className="text-[9.5px] text-cyan-300 font-black font-mono leading-none truncate select-none z-10">Reacção: {reactionDistance}m</span>
                  </div>
                )}

                {/* Braking Distance visual Bar */}
                {currentSpeed > 0 && (
                  <div 
                    className="h-full bg-gradient-to-r from-orange-600/30 to-orange-500/40 border-r border-red-500/40 relative flex items-center pl-3 transition-all duration-300"
                    style={{ width: `${brakingPercent}%` }}
                    title={`Distância de Travagem: ${brakingDistance}m`}
                  >
                    <span className="text-[9.5px] text-orange-300 font-black font-mono leading-none truncate select-none z-10">Travagem: {brakingDistance}m</span>
                  </div>
                )}
              </div>

              {/* Stopping Labels under bar */}
              {currentSpeed > 0 && (
                <div className="flex text-[9.5px] font-mono text-gray-400 pt-1 flex-wrap gap-x-4">
                  <span className="flex items-center space-x-1"><span className="w-2.5 h-2.5 bg-cyan-500/30 border border-cyan-400/40 rounded inline-block" /> <span>Percepção Humana ({reactionDistance}m)</span></span>
                  <span className="flex items-center space-x-1"><span className="w-2.5 h-2.5 bg-orange-500/30 border border-orange-400/40 rounded inline-block" /> <span>Travagem Activa ({brakingDistance}m)</span></span>
                  <span className="flex items-center space-x-1 text-red-400"><span className="w-2.5 h-2.5 bg-red-500/30 border border-red-400/40 rounded inline-block" /> <span>Espaço Total Mínimo: <strong>{totalStopDistance}m</strong></span></span>
                </div>
              )}
            </div>

            {/* Pedagogical Warnings based on speed & road condition */}
            {(() => {
              if (currentSpeed === 0) {
                return (
                  <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center space-x-3">
                    <ShieldCheck className="w-5 h-5 text-[#00D4B2]" />
                    <p className="text-xs text-gray-300 font-medium">
                      <strong>Viatura Parada.</strong> Acelere o simulador no painel esquerdo para observar a variação físico-cinética das distâncias de segurança no cockpit.
                    </p>
                  </div>
                );
              }

              if (totalStopDistance >= 90) {
                const equivalencyMetric = learnerProfileClass === 'C' ? 'camiões porta-contentores de grande porte' : learnerProfileClass === 'D' ? 'machibombos articulados de passageiros' : 'viaturas ligeiras';
                const equivalencyLength = learnerProfileClass === 'C' ? 12 : learnerProfileClass === 'D' ? 10 : 4.5;
                return (
                  <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-4 flex items-start space-x-3.5">
                    <AlertOctagon className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <h4 className="text-[11px] font-black text-red-400 uppercase tracking-wider font-sans">ALERTA CRÍTICO DE MANOBRA (INATRO)</h4>
                      <p className="text-xs text-red-100/90 mt-1 leading-relaxed font-sans">
                        A esta velocidade ({currentSpeed} km/h) operando um <strong>{vehicleTypeName}</strong> com piso {roadCondition === 'dry' ? 'seco' : 'molhado pela chuva'}, percorreria <strong>{totalStopDistance} metros</strong> antes da paragem total! Isso equivale a cerca de <strong>{Math.round(totalStopDistance / equivalencyLength)} {equivalencyMetric}</strong> enfileirados. Qualquer imprevisto resultará em colisão severa. Reduza imediatamente!
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start space-x-3.5">
                  <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-[11px] font-black text-amber-400 uppercase tracking-wider font-sans">AVISO PEDAGÓGICO DE CONDUÇÃO DEFENSIVA</h4>
                    <p className="text-xs text-amber-100/90 mt-1 leading-relaxed font-sans">
                      Prevenção física do MozDrive: O tempo mínimo de reacção padrão é de 1 segundo. Se estiver cansado, a usar auscultadores ou distraído no trânsito urbano de Moçambique, o tempo duplicará para 2s, aumentando a sua paragem involuntária total para <strong className="text-white">{parseFloat((reactionDistance * 2 + brakingDistance).toFixed(1))} metros</strong>! Mantenha a velocidade recomendada.
                    </p>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}
    </div>
  );
};
