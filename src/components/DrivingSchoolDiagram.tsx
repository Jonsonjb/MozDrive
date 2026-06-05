import React from 'react';

interface DrivingSchoolDiagramProps {
  id: number; // 1 to 25
  alt?: string;
  theme?: 'dark' | 'light';
}

export function DrivingSchoolDiagram({ id, alt = '', theme = 'dark' }: DrivingSchoolDiagramProps) {
  const normId = ((id - 1) % 25) + 1; // normalize to 1..25 range in case of offsets

  // Renders beautiful, fully local high-resolution SVGs resembling Mozambique Driving School manual books
  switch (normId) {
    case 1: // Rotunda Priority (Sinal R-08 + Yield)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Background grid */}
          <rect width="400" height="240" fill="#0C1322"/>
          <circle cx="200" cy="120" r="110" stroke="#1E293B" stroke-width="1" stroke-dasharray="4 4"/>
          
          {/* Asphalt Roads */}
          {/* Vertical road */}
          <rect x="150" y="0" width="100" height="240" fill="#1E293B"/>
          {/* Horizontal road */}
          <rect x="0" y="70" width="400" height="100" fill="#1E293B"/>
          
          {/* Central Circular Island */}
          <circle cx="200" cy="120" r="45" fill="#334155" stroke="#475569" stroke-width="3"/>
          <circle cx="200" cy="120" r="32" fill="#1E2530"/>
          {/* Botanical decorations in center */}
          <circle cx="200" cy="100" r="5" fill="#10B981" opacity="0.8"/>
          <circle cx="215" cy="130" r="6" fill="#10B981" opacity="0.8"/>
          <circle cx="182" cy="125" r="4" fill="#059669" opacity="0.9"/>
          
          {/* Road lane division markup */}
          <circle cx="200" cy="120" r="75" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="6 6" fill="none"/>
          
          {/* Yield / Stop markings at entries */}
          <line x1="150" y1="170" x2="200" y2="170" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="3 3"/>
          <line x1="200" y1="70" x2="250" y2="70" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="3 3"/>
          <line x1="250" y1="120" x2="250" y2="170" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="3 3" opacity="0"/>
          
          {/* Direction arrows on asphalt */}
          <path d="M 225,30 L 225,50 M 225,50 L 220,45 M 225,50 L 230,45" stroke="#94A3B8" stroke-width="2" fill="none"/>
          <path d="M 175,210 L 175,190 M 175,190 L 170,195 M 175,190 L 180,195" stroke="#94A3B8" stroke-width="2" fill="none"/>
          
          {/* Vehicles (overhead block representation) */}
          {/* CAR A: Inside the roundabout (Blue) - Has priority! */}
          <g transform="translate(190, 60) rotate(90)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#3B82F6" stroke="#FFFFFF" stroke-width="1.5"/>
            <rect x="-8" y="-10" width="16" height="8" rx="1" fill="#000000" opacity="0.6"/>
            <rect x="-8" y="4" width="16" height="8" rx="1" fill="#000000" opacity="0.6"/>
            {/* Labeled Car A */}
            <text x="0" y="4" font-family="sans-serif" font-weight="900" font-size="11" fill="#FFFFFF" text-anchor="middle" transform="rotate(-90)">A</text>
            {/* Movement Indicator Arc */}
            <path d="M -12,0 Q -24,20 -15,40" stroke="#60A5FA" stroke-width="2" stroke-dasharray="3 2" fill="none"/>
          </g>

          {/* CAR B: Approaching vehicle (Red) - Must yield to A! */}
          <g transform="translate(175, 195) rotate(0)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>
            <rect x="-8" y="-10" width="16" height="8" rx="1" fill="#000000" opacity="0.6"/>
            <rect x="-8" y="4" width="16" height="8" rx="1" fill="#000000" opacity="0.6"/>
            {/* Left yellow flasher active */}
            <circle cx="-8" cy="-16" r="2.5" fill="#FBBF24" className="animate-pulse"/>
            <text x="0" y="3" font-family="sans-serif" font-weight="900" font-size="11" fill="#FFFFFF" text-anchor="middle">B</text>
          </g>
          
          {/* INATRO Signs displayed in scene */}
          {/* Roundabout Mandatory Sign (R-08) at bottom entry */}
          <g transform="translate(115, 205)">
            <circle cx="0" cy="0" r="14" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="1.5"/>
            {/* 3 circular rotating arrows in whiteboard */}
            <path d="M -7,0 A 7,7 0 0,1 0,-7 M 0,-7 L -3,-5 M 0,-7 L -3,-9" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            <path d="M 0,-7 A 7,7 0 0,1 7,0 M 7,0 L 5,-3 M 7,0 L 9,-3" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            <path d="M 7,0 A 7,7 0 0,1 0,7 M 0,7 L 3,5 M 0,7 L 3,9" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            <path d="M 0,7 A 7,7 0 0,1 -7,0 M -7,0 L -5,3 M -7,0 L -9,3" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            <rect x="-1" y="14" width="2" height="15" fill="#64748B"/>
          </g>

          {/* Text annotations of Mozambique Code */}
          <rect x="250" y="180" width="140" height="50" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="196" font-family="sans-serif" font-weight="900" font-size="9" fill="#00D4B2" text-anchor="middle" letter-spacing="1" className="uppercase">Lei de Rotundas</text>
          <text x="320" y="210" font-family="sans-serif" font-weight="bold" font-size="8" fill="#FFFFFF" text-anchor="middle">A tem prioridade de via</text>
          <text x="320" y="222" font-family="sans-serif" font-weight="semibold" font-size="7.5" fill="#94A3B8" text-anchor="middle">B deve ceder passagem</text>
          
          <rect x="10" y="10" width="115" height="20" rx="4" fill="#0F172A/80" stroke="#00D4B2/40"/>
          <text x="15" y="23" font-family="sans-serif" font-weight="bold" font-size="9" fill="#00D4B2">CROQUIS DE ROTUNDA</text>
        </svg>
      );

    case 2: // Speed Limit (60 km/h) INATRO
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0E1626"/>
          
          {/* Horizon & Sky */}
          <rect width="400" height="100" fill="#1B283F"/>
          <circle cx="340" cy="50" r="18" fill="#FFFBEB" opacity="0.1"/>
          
          {/* Hills outline */}
          <path d="M0,100 Q120,60 250,90 T400,100 L400,105 L0,105 Z" fill="#1E293B"/>

          {/* Highway Asphalt Road perspective */}
          <polygon points="120,100 280,100 400,240 0,240" fill="#1E293B"/>
          
          {/* Road markers */}
          <polygon points="198,100 202,100 205,240 195,240" fill="#FFFFFF" opacity="0.3"/> {/* Center dashed outline simulated */}
          <line x1="200" y1="100" x2="200" y2="240" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="14 10" opacity="0.7"/>
          
          {/* Side boundaries */}
          <line x1="120" y1="100" x2="0" y2="240" stroke="#94A3B8" stroke-width="3"/>
          <line x1="280" y1="100" x2="400" y2="240" stroke="#94A3B8" stroke-width="3"/>

          {/* Environment details (African Acacia tree silhouettes) */}
          <g transform="translate(45, 75) scale(0.6)">
            <path d="M 30,50 L 30,10 L 25,18 L 30,10 L 38,20" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
            <ellipse cx="30" cy="5" rx="35" ry="12" fill="#047857" opacity="0.8"/>
            <ellipse cx="25" cy="-2" rx="20" ry="8" fill="#065F46" opacity="0.9"/>
          </g>
          
          <g transform="translate(320, 70) scale(0.7)">
            <path d="M 30,50 L 30,10 L 22,20" stroke="#0F172A" stroke-width="3" stroke-linecap="round"/>
            <ellipse cx="30" cy="5" rx="28" ry="10" fill="#047857" opacity="0.75"/>
          </g>

          {/* Official Speed Limit Sign on Highway (R-03) */}
          <g transform="translate(80, 140) scale(1.1)">
            {/* Pole shadow and physical line */}
            <line x1="0" y1="0" x2="0" y2="70" stroke="#10172A" stroke-width="4" stroke-linecap="round"/>
            <line x1="0" y1="0" x2="0" y2="70" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/>
            
            {/* Circular Sign */}
            <circle cx="0" cy="0" r="28" fill="#FFFFFF" stroke="#DC2626" stroke-width="6.5" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))"/>
            <text x="0" y="9" font-family="'JetBrains Mono', 'Fira Code', monospace" font-weight="950" font-size="24" fill="#000000" text-anchor="middle" letter-spacing="-1.5">60</text>
          </g>

          {/* Cruising Car - rear-view (illustrative) */}
          <g transform="translate(250, 160) scale(0.8)">
            <rect x="-24" y="-12" width="48" height="24" rx="6" fill="#3B82F6" stroke="#1D4ED8" stroke-width="1.5"/>
            <rect x="-20" y="-2" width="40" height="10" rx="3" fill="#1E293B"/> {/* Windshield */}
            <rect x="-22" y="12" width="10" height="4" fill="#E2E8F0"/> {/* Wheels */}
            <rect x="12" y="12" width="10" height="4" fill="#E2E8F0"/>
            <rect x="-20" y="-8" width="10" height="3" fill="#EF4444"/> {/* Brake lights */}
            <rect x="10" y="-8" width="10" height="3" fill="#EF4444"/>
            <rect x="-6" y="4" width="12" height="5" rx="1" fill="#F1F5F9"/> {/* license plate */}
            <text x="0" y="8" font-size="4" font-weight="bold" fill="#000000" text-anchor="middle">A-MZ-2026</text>
          </g>

          <rect x="250" y="10" width="140" height="45" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="24" font-family="sans-serif" font-weight="900" font-size="8.5" fill="#EF4444" text-anchor="middle" letter-spacing="0.5">ZONA HABITACIONAL</text>
          <text x="320" y="36" font-family="sans-serif" font-weight="semibold" font-size="8px" fill="#FFFFFF" text-anchor="middle">Máximo Legal: 60 km/h</text>
        </svg>
      );

    case 3: // Agent vs Traffic Light
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0A0F1D"/>
          
          {/* Crossroads */}
          <rect x="140" y="0" width="120" height="240" fill="#1E293B"/>
          <rect x="0" y="60" width="400" height="120" fill="#1E293B"/>
          
          {/* Pedestrian Crosswalk stripes (Zebra) */}
          <line x1="140" y1="45" x2="260" y2="45" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="10 6"/>
          <line x1="140" y1="195" x2="260" y2="195" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="10 6"/>
          
          {/* Passive traffic light pole at intersection showing GREEN */}
          <g transform="translate(100, 35)">
            <rect x="-8" y="-22" width="16" height="34" rx="4" fill="#020617" stroke="#334155" stroke-width="1.5"/>
            <circle cx="0" cy="-14" r="3.5" fill="#222" opacity="0.8"/> {/* Red */}
            <circle cx="0" cy="-5" r="3.5" fill="#222" opacity="0.8"/> {/* Yellow */}
            <circle cx="0" cy="4" r="3.5" fill="#10B981" filter="drop-shadow(0 0 4px #10B981)"/> {/* Glowing Green! */}
            <line x1="0" y1="12" x2="0" y2="45" stroke="#475569" stroke-width="2"/>
          </g>

          {/* Central Traffic Police Officer (Agente Sinaleiro) */}
          {/* In Mozambique driving law, outstretched arms means STOP for vehicles approaching from front or rear! */}
          <g transform="translate(200, 115)">
            {/* Ground shadow circle */}
            <ellipse cx="0" cy="30" rx="14" ry="5" fill="#000000" opacity="0.6"/>
            
            {/* outstretched arms (Yellow reflective) */}
            <line x1="-32" y1="-5" x2="32" y2="-5" stroke="#FBBF24" stroke-width="7" stroke-linecap="round"/>
            <line x1="-30" y1="-5" x2="30" y2="-5" stroke="#EF4444" stroke-width="2" stroke-linecap="round"/> {/* reflective orange stripe */}
            
            {/* White-gloved hands */}
            <circle cx="-32" cy="-5" r="4" fill="#FFFFFF"/>
            <circle cx="32" cy="-5" r="4" fill="#FFFFFF"/>
            
            {/* Officer Uniform Body */}
            <rect x="-8" y="-12" width="16" height="38" rx="4" fill="#1E3A8A"/> {/* Dark blue service tunic */}
            <rect x="-6" y="-12" width="12" height="15" fill="#FBBF24"/> {/* High-vis yellow chest panel */}
            
            {/* Face/Cap */}
            <circle cx="0" cy="-20" r="6.5" fill="#78350F"/> {/* skin */}
            <path d="M -7,-24 L 7,-24 L 5,-28 L -5,-28 Z" fill="#1E3A8A"/> {/* Service peaked cap */}
            <line x1="-7" y1="-23" x2="7" y2="-23" stroke="#FBBF24" stroke-width="1.5"/> {/* Gold cap band */}
            
            {/* Stop Whistle / Baton symbol */}
            <path d="M-6,2 Q-14,8 -20,1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>
          </g>

          {/* Approaching driver Car 'A' (White) - Must stop! */}
          <g transform="translate(200, 215)">
            <rect x="-11" y="-15" width="22" height="32" rx="4" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1.5"/>
            <text x="0" y="3" font-family="sans-serif" font-weight="900" font-size="10" fill="#020617" text-anchor="middle">A</text>
            <path d="M -8,-20 L 0,-25 L 8,-20" stroke="#EF4444" stroke-width="2" fill="none" stroke-linecap="round" className="animate-pulse"/>
            <text x="0" y="-28" font-size="7" font-weight="bold" fill="#EF4444" text-anchor="middle">ORDEM DE PARAR</text>
          </g>

          {/* Hierarchy box */}
          <rect x="255" y="10" width="135" height="48" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1"/>
          <text x="322" y="24" font-family="sans-serif" font-weight="950" font-size="8.5" fill="#FBBF24" text-anchor="middle">HIERARQUIA DE SINAIS</text>
          <text x="322" y="36" font-family="sans-serif" font-weight="bold" font-size="7.5" fill="#FFFFFF" text-anchor="middle">1. Agente de Trânsito</text>
          <text x="322" y="46" font-family="sans-serif" font-weight="semibold" font-size="6.5" fill="#94A3B8" text-anchor="middle">Prevalece sobre os Semáforos</text>
        </svg>
      );

    case 4: // Breathalyzer digital screen (0.3 g/l limit)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0B1220"/>
          
          {/* Grid backgrounds */}
          <rect x="20" y="20" width="360" height="200" rx="12" fill="#0F172A" stroke="#334155" stroke-width="2"/>
          
          {/* LCD glowing background */}
          <rect x="35" y="40" width="330" height="110" rx="6" fill="#0A2C2A" stroke="#0D9488" stroke-width="3" filter="drop-shadow(0 0 4px #0D9488)"/>
          
          {/* LED status indicators */}
          <circle cx="55" cy="180" r="8" fill="#EF4444" stroke="#7F1D1D" stroke-width="2" className="animate-bounce" filter="drop-shadow(0 0 6px #EF4444)"/> {/* Glowing RED alarm */}
          <text x="70" y="184" font-family="sans-serif" font-weight="bold" font-size="10" fill="#EF4444">CONTRA-ORDENAÇÃO GRAVE ⚠️</text>
          
          {/* LCD text elements */}
          <text x="50" y="65" font-family="monospace" font-weight="black" font-size="11" fill="#14B8A6" letter-spacing="1">POLÍCIA DA TRÂNSITO DE MOÇAMBIQUE</text>
          
          {/* Alcohol value digits */}
          <text x="200" y="115" font-family="'JetBrains Mono', monospace" font-weight="950" font-size="44" fill="#2DD4BF" text-anchor="middle" filter="drop-shadow(0 0 2px #2DD4BF)">
            0.30 g/L
          </text>
          
          <text x="200" y="138" font-family="monospace" font-weight="bold" font-size="10" fill="#0D9488" text-anchor="middle" letter-spacing="2">TAXA CONCURSO LIMITE DE ÁLCOOL</text>
          
          {/* Info block lines */}
          <rect x="200" y="170" width="150" height="38" rx="6" fill="#1E293B" stroke="#475569" stroke-width="1"/>
          <text x="275" y="182" font-family="sans-serif" font-weight="bold" font-size="7.5" fill="#F8FAFC" text-anchor="middle">LEI FISCAL MZ: Código 144</text>
          <text x="275" y="192" font-family="sans-serif" font-weight="black" font-size="7px" fill="#FBBF24" text-anchor="middle">≥ 0.3g/L = SANÇÃO COIMA</text>
          <text x="275" y="202" font-family="sans-serif" font-weight="semibold" font-size="6px" fill="#94A3B8" text-anchor="middle">A partir de 1.2g/L constitui Crime</text>
        </svg>
      );

    case 5: // Right Hand Priority (No signs crossroads)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0C1322"/>
          
          {/* Intersecting roads */}
          <rect x="150" y="0" width="100" height="240" fill="#1E293B"/>
          <rect x="0" y="70" width="400" height="100" fill="#1E293B"/>
          
          {/* No physical signals inside */}
          <circle cx="200" cy="120" r="1.5" fill="#FFFFFF"/>
          
          {/* CAR A (Blue Sedan - coming from bottom) */}
          <g transform="translate(175, 205)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#3B82F6" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="0" y="3" font-family="sans-serif" font-weight="900" font-size="11" fill="#FFFFFF" text-anchor="middle">A</text>
            {/* Dotted path of A crossing middle */}
            <path d="M 0,-25 Q 0,-65 30,-75" stroke="#3B82F6" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>
            <text x="-15" y="-30" font-size="10" font-weight="extrabold" fill="#EF4444">❌ Cede</text>
          </g>

          {/* CAR B (Red Hatchback - coming from eastern right) */}
          <g transform="translate(290, 120) rotate(-90)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>
            <text x="0" y="3" font-family="sans-serif" font-weight="950" font-size="11" fill="#FFFFFF" text-anchor="middle" transform="rotate(90)">B</text>
            {/* Arrow vector of B */}
            <path d="M 0,-25 L 0,-85" stroke="#10B981" stroke-width="3" stroke-linecap="round" fill="none"/>
            <polygon points="0,-88 -4,-82 4,-82" fill="#10B981"/>
            <text x="18" y="-40" font-family="sans-serif" font-size="9" font-weight="black" fill="#10B981" transform="rotate(90)">✓ Prioridade (Direita)</text>
          </g>

          {/* Priority compass visual */}
          <path d="M 195,190 Q 240,190 260,135" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="2 2" fill="none"/>
          <polygon points="260,131 256,137 263,136" fill="#F59E0B"/>
          
          <rect x="250" y="10" width="140" height="50" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="24" font-family="sans-serif" font-weight="900" font-size="8.5" fill="#00D4B2" text-anchor="middle" letter-spacing="0.5">REGRA GERAL</text>
          <text x="320" y="36" font-family="sans-serif" font-weight="bold" font-size="7px" fill="#FFFFFF" text-anchor="middle">B está à direita de A</text>
          <text x="320" y="45" font-family="sans-serif" font-weight="semibold" font-size="6.5" fill="#94A3B8" text-anchor="middle">Cruzamento Não Sinalizado</text>
        </svg>
      );

    case 6: // Emergency Stop Shoulder (Berma)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0D111A"/>
          
          {/* Vertical highway with a shoulder on the left */}
          <rect x="0" y="0" width="100" height="240" fill="#475569" opacity="0.3"/> {/* Sandy shoulder / berma */}
          <rect x="100" y="0" width="300" height="240" fill="#1E293B"/> {/* Main roadway */}
          
          {/* Lane dividers */}
          {/* Solid line between berma and roadway */}
          <line x1="100" y1="0" x2="100" y2="240" stroke="#FFFFFF" stroke-width="3"/>
          <line x1="240" y1="0" x2="240" y2="240" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="12 10" opacity="0.6"/>
          
          {/* BROKEN DOWN Vehicle 'A' on Sandy Berma (Authorized) */}
          <g transform="translate(50, 80)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#64748B" stroke="#FFFFFF" stroke-width="1"/>
            {/* Blinking 4-way flashers yellow */}
            <circle cx="-9" cy="-16" r="2" fill="#FBBF24" className="animate-pulse"/>
            <circle cx="9" cy="-16" r="2" fill="#FBBF24" className="animate-pulse"/>
            <circle cx="-9" cy="16" r="2" fill="#FBBF24" className="animate-pulse"/>
            <circle cx="9" cy="16" r="2" fill="#FBBF24" className="animate-pulse"/>
            {/* Car label */}
            <text x="0" y="3" font-size="10" font-weight="bold" fill="#FFFFFF" text-anchor="middle">A</text>
            <text x="0" y="30" font-size="8.5" font-weight="black" fill="#10B981" text-anchor="middle">🔧 AVARIADO</text>
            
            {/* Warning triangle behind */}
            <polygon points="0,50 -8,64 8,64" fill="#EF4444" stroke="#FFFFFF" stroke-width="1"/>
          </g>

          {/* ACTIVE ILLEGAL VEHICLE 'B' Driving on Berma */}
          <g transform="translate(50, 200)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#EF4444" stroke="#991B1B" stroke-width="1.5"/>
            <text x="0" y="3" font-size="10" font-weight="black" fill="#FFFFFF" text-anchor="middle">B</text>
            {/* Big RED Forbidden Cross */}
            <line x1="-12" y1="-12" x2="12" y2="12" stroke="#EF4444" stroke-width="4.5"/>
            <line x1="12" y1="-12" x2="-12" y2="12" stroke="#EF4444" stroke-width="4.5"/>
            <text x="0" y="-22" font-size="8" font-weight="black" fill="#EF4444" text-anchor="middle">PROIBIDO</text>
          </g>

          {/* Flowing fast traffic in main lanes */}
          <g transform="translate(170, 140)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#10B981" stroke="#FFFFFF" stroke-width="1"/>
            <text x="0" y="3" font-size="8" font-weight="bold" fill="#020617" text-anchor="middle">Fluxo</text>
          </g>

          <rect x="250" y="10" width="140" height="52" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="24" font-family="sans-serif" font-weight="900" font-size="8.5" fill="#EF4444" text-anchor="middle">BERMA DE ESTRADA</text>
          <text x="320" y="36" font-family="sans-serif" font-weight="semibold" font-size="7.5" fill="#F8FAFC" text-anchor="middle">Proibida a circulação</text>
          <text x="320" y="46" font-family="sans-serif" font-weight="medium" font-size="6px" fill="#94A3B8" text-anchor="middle">Exclusivo: Peões / Emergências</text>
        </svg>
      );

    case 7: // Yellow Glowing Traffic Light
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#090E1A"/>
          
          <line x1="0" y1="200" x2="400" y2="200" stroke="#334155" stroke-width="2"/>
          
          {/* Traffic light housing detail */}
          <rect x="160" y="20" width="80" height="170" rx="16" fill="#0B1329" stroke="#334155" stroke-width="3" filter="drop-shadow(0 10px 15px rgba(0,0,0,0.6))"/>
          
          {/* Active bright amber light glowing */}
          <circle cx="200" cy="55" r="18" fill="#3A1C1C" opacity="0.9"/> {/* Red off */}
          
          {/* Yellow ON and glowing extremely bright */}
          <circle cx="200" cy="105" r="18" fill="#EAB308" filter="drop-shadow(0 0 16px #EAB308)"/>
          <circle cx="200" cy="105" r="13" fill="#FFF" opacity="0.6" filter="blur(2px)"/>
          
          <circle cx="200" cy="155" r="18" fill="#0F382E" opacity="0.9"/> {/* Green off */}

          {/* Light visors */}
          <path d="M 175,45 Q 200,30 225,45" stroke="#334155" stroke-width="4" stroke-linecap="round" fill="none"/>
          <path d="M 175,95 Q 200,80 225,95" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none"/>
          <path d="M 175,145 Q 200,130 225,145" stroke="#334155" stroke-width="4" stroke-linecap="round" fill="none"/>

          <rect x="255" y="85" width="130" height="50" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5"/>
          <text x="320" y="102" font-family="sans-serif" font-weight="950" font-size="9" fill="#FBBF24" text-anchor="middle" letter-spacing="0.5">SINAL AMARELO</text>
          <text x="320" y="115" font-family="sans-serif" font-weight="bold" font-size="7.5" fill="#FFFFFF" text-anchor="middle">Paragem Obrigatória</text>
          <text x="320" y="125" font-family="sans-serif" font-weight="medium" font-size="6.5" fill="#94A3B8" text-anchor="middle">Salvo se já muito próximo</text>
        </svg>
      );

    case 8: // Safety 2-Second Rule
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0C1322"/>
          
          {/* Road */}
          <rect x="0" y="100" width="400" height="80" fill="#1E293B"/>
          <line x1="0" y1="140" x2="400" y2="140" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="14 10" opacity="0.4"/>
          <line x1="0" y1="100" x2="400" y2="100" stroke="#94A3B8" stroke-width="2"/>
          <line x1="0" y1="180" x2="400" y2="180" stroke="#94A3B8" stroke-width="2"/>

          {/* FRONT CAR 'A' (Blue sedan) */}
          <g transform="translate(320, 140)">
            <rect x="-18" y="-10" width="36" height="20" rx="4" fill="#3B82F6" stroke="#1D4ED8" stroke-width="1"/>
            <rect x="-10" y="-8" width="5" height="16" fill="#000" opacity="0.5"/>
            <rect x="8" y="-8" width="5" height="16" fill="#000" opacity="0.5"/>
            <text x="0" y="3.5" font-size="9" font-weight="bold" fill="#FFF" text-anchor="middle">A</text>
          </g>

          {/* REAR CAR 'B' (Yellow hatchback) */}
          <g transform="translate(80, 140)">
            <rect x="-18" y="-10" width="36" height="20" rx="4" fill="#FBBF24" stroke="#D97706" stroke-width="1"/>
            <rect x="-10" y="-8" width="5" height="16" fill="#000" opacity="0.5"/>
            <rect x="8" y="-8" width="5" height="16" fill="#000" opacity="0.5"/>
            <text x="0" y="3.5" font-size="9" font-weight="bold" fill="#000" text-anchor="middle">B</text>
          </g>

          {/* Safe timeline scale between cars */}
          <line x1="102" y1="140" x2="298" y2="140" stroke="#00D4B2" stroke-width="2" stroke-dasharray="4 4" className="animate-pulse"/>
          <path d="M 102,130 L 102,150 M 298,130 L 298,150" stroke="#00D4B2" stroke-width="2"/>
          
          {/* Stopwatch Chrono UI Overlay */}
          <g transform="translate(200, 140)">
            <circle cx="0" cy="0" r="16" fill="#0F172A" stroke="#00D4B2" stroke-width="1.5"/>
            <path d="M 0,-12 L 0,0 L 8,0" stroke="#00D4B2" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            <text x="0" y="24" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="bold" fill="#00D4B2" text-anchor="middle">⏱️ 2s</text>
          </g>

          <rect x="130" y="15" width="140" height="42" rx="6" fill="#1E293B" stroke="#334155" stroke-width="1"/>
          <text x="200" y="27" font-weight="bold" font-size="8.5" fill="#FFF" text-anchor="middle">REGRA DOS DOIS SEGUNDOS</text>
          <text x="200" y="38" font-size="7.5" fill="#94A3B8" text-anchor="middle">Distância segura preventiva</text>
        </svg>
      );

    case 9: // Level Crossing No Guards (Passagem de Nível)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#090E17"/>
          
          {/* Road */}
          <rect x="0" y="80" width="400" height="80" fill="#1E293B"/>
          <line x1="0" y1="80" x2="400" y2="80" stroke="#475569" stroke-width="2"/>
          <line x1="0" y1="160" x2="400" y2="160" stroke="#475569" stroke-width="2"/>
          
          {/* Railroad intersection (angled lines) */}
          <g transform="translate(250, 120) rotate(15)">
            <rect x="-15" y="-120" width="8" height="240" fill="#64748B" stroke="#334155" stroke-width="1"/>
            <rect x="15" y="-120" width="8" height="240" fill="#64748B" stroke="#334155" stroke-width="1"/>
            {/* Railroad ties/sleepers */}
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="-25" y1={-100 + i * 20} x2="25" y2={-100 + i * 20} stroke="#78350F" stroke-width="4.5" opacity="0.8"/>
            ))}
          </g>

          {/* St. Andrews Cross Warning Sign "Passagem de Nível Sem Guarda" */}
          <g transform="translate(150, 60)">
            <line x1="0" y1="0" x2="0" y2="50" stroke="#64748B" stroke-width="2"/>
            {/* Cross plates red/white border */}
            <path d="M-15,-20 L15,10" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M-15,10 L15,-20" stroke="#DC2626" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M-15,-20 L15,10" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M-15,10 L15,-20" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
          </g>

          {/* STOP SIGN (R-01) mandatory */}
          <g transform="translate(110, 60)">
            <line x1="0" y1="0" x2="0" y2="40" stroke="#64748B" stroke-width="1.5"/>
            <polygon points="0,-12 8,-8 8,0 0,4 -8,0 -8,-8" fill="#DC2626" stroke="#FFF" stroke-width="1"/>
            <text x="0" y="-1.5" font-family="sans-serif" font-weight="900" font-size="5" fill="#FFFFFF" text-anchor="middle">STOP</text>
          </g>

          {/* Train silhouette approach */}
          <g transform="translate(290, 110) scale(0.65)">
            <rect x="-30" y="-20" width="60" height="30" fill="#0F172A" stroke="#475569" stroke-width="2" rx="4"/>
            <circle cx="-15" cy="15" r="5" fill="#475569"/>
            <circle cx="15" cy="15" r="5" fill="#475569"/>
            {/* Front golden lamp active */}
            <circle cx="-25" cy="-2" r="6" fill="#FBBF24" filter="drop-shadow(0 0 10px #FBBF24)"/>
            <path d="M-30,-22 L-20,-35 L25,-35 L30,-22 Z" fill="#334155"/>
            <text x="0" y="-3" font-size="10" font-weight="black" fill="#FFF" text-anchor="middle">🚂 COMBOIO</text>
          </g>

          {/* Lighter waiting */}
          <g transform="translate(50, 120)">
            <rect x="-16" y="-9" width="32" height="18" rx="3" fill="#EF4444" stroke="#FFFFFF" stroke-width="1"/>
            <text x="0" y="3" font-size="8" font-weight="black" fill="#FFF" text-anchor="middle">CARRO</text>
          </g>

          <rect x="250" y="180" width="140" height="50" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="196" font-family="sans-serif" font-weight="900" font-size="8px" fill="#FBBF24" text-anchor="middle">PASSAGEM DE NÍVEL</text>
          <text x="320" y="209" font-family="sans-serif" font-weight="bold" font-size="7px" fill="#FFFFFF" text-anchor="middle">Sem Cancelas / Guarda</text>
          <text x="320" y="219" font-family="sans-serif" font-weight="semibold" font-size="6px" fill="#94A3B8" text-anchor="middle">Paragem Obrigatória 100%</text>
        </svg>
      );

    case 10: // Continuous center line (Linha Contínua)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0C1322"/>
          
          {/* Road */}
          <rect x="0" y="100" width="400" height="85" fill="#1E293B"/>
          <line x1="0" y1="100" x2="400" y2="100" stroke="#475569" stroke-width="2"/>
          <line x1="0" y1="185" x2="400" y2="185" stroke="#475569" stroke-width="2"/>
          
          {/* SOLID BRIGHT WHITE LINE */}
          <line x1="0" y1="142" x2="400" y2="142" stroke="#FFFFFF" stroke-width="4.5"/>
          
          {/* Car A attempting to cross the continuous line */}
          <g transform="translate(120, 160)">
            <rect x="-16" y="-9" width="32" height="18" rx="3" fill="#3B82F6" stroke="#FFF" stroke-width="1"/>
            <text x="0" y="2.5" font-size="6" font-weight="black" fill="#FFF" text-anchor="middle">CARRO A</text>
            
            {/* Overtaking trajectory crossing centerline */}
            <path d="M 16,-5 Q 35,-15 50,-10" stroke="#EF4444" stroke-width="2" stroke-dasharray="3 3" fill="none"/>
          </g>

          {/* Slow Truck in front */}
          <g transform="translate(250, 160)">
            <rect x="-22" y="-11" width="44" height="22" rx="2" fill="#4B5563" stroke="#FFF" stroke-width="1"/>
            <rect x="10" y="-8" width="10" height="16" fill="#1F2937"/>
            <text x="-4" y="3" font-size="7" font-weight="bold" fill="#F9FAFC" text-anchor="middle">LENTO</text>
          </g>

          {/* Giant prohibited marker */}
          <g transform="translate(180, 137)">
            <circle cx="0" cy="0" r="15" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>
            <line x1="-8" y1="-8" x2="8" y2="8" stroke="#FFFFFF" stroke-width="3"/>
            <line x1="8" y1="-8" x2="-8" y2="8" stroke="#FFFFFF" stroke-width="3"/>
            <text x="0" y="-18" font-size="7.5" font-weight="black" fill="#EF4444" text-anchor="middle">PROIBIDO TRANSPOR</text>
          </g>

          <rect x="130" y="15" width="140" height="42" rx="6" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="200" y="27" font-weight="950" font-size="8.5" fill="#EF4444" text-anchor="middle">LINHA CONTÍNUA</text>
          <text x="200" y="38" font-size="7.5" fill="#94A3B8" text-anchor="middle">Proibição total de pisar ou transpor</text>
        </svg>
      );

    case 11: // Fog Lights (Luzes de Nevoeiro)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#1B2430"/>
          
          {/* Dense fog overlays */}
          <ellipse cx="100" cy="120" rx="140" ry="80" fill="#94A3B8" opacity="0.1" filter="blur(20px)"/>
          <ellipse cx="300" cy="100" rx="160" ry="90" fill="#94A3B8" opacity="0.1" filter="blur(20px)"/>
          
          {/* Car front view perspective */}
          <g transform="translate(200, 120) scale(1.6)">
            {/* Chassis */}
            <rect x="-35" y="-12" width="70" height="24" rx="4" fill="#374151" stroke="#4B5563" stroke-width="1"/>
            <path d="M-30,-12 L-20,-28 L20,-28 L30,-12 Z" fill="#1F2937" opacity="0.9"/> {/* Cab */}
            
            {/* Grille */}
            <rect x="-20" y="2" width="40" height="6" fill="#111" rx="1"/>
            
            {/* Normal Headlights (LOW-BEAM CONVENTIONAL) */}
            <circle cx="-28" cy="-3" r="5" fill="#FEF08A" stroke="#EAB308" stroke-width="1" filter="drop-shadow(0 0 5px #FBBF24)"/>
            <circle cx="28" cy="-3" r="5" fill="#FEF08A" stroke="#EAB308" stroke-width="1" filter="drop-shadow(0 0 5px #FBBF24)"/>
            
            {/* BRIGHT YELLOW FOG LAMPS (Glowing down below bumper level) */}
            <circle cx="-26" cy="7" r="4" fill="#F59E0B" filter="drop-shadow(0 0 10px #F59E0B)"/>
            <polygon points="-26,7 -80,18 -80,30" fill="#FBBF24" opacity="0.4" filter="blur(2px)"/>
            
            <circle cx="26" cy="7" r="4" fill="#F59E0B" filter="drop-shadow(0 0 10px #F59E0B)"/>
            <polygon points="26,7 80,18 80,30" fill="#FBBF24" opacity="0.4" filter="blur(2px)"/>
            
            <text x="0" y="-18" font-size="6.5" font-weight="black" fill="#94A3B8" text-anchor="middle">CONDUÇÃO EM NEVOEIRO</text>
          </g>

          <rect x="250" y="10" width="140" height="42" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="24" font-family="sans-serif" font-weight="900" font-size="8px" fill="#FBBF24" text-anchor="middle">LUZES DE NEVOEIRO</text>
          <text x="320" y="35" font-family="sans-serif" font-weight="bold" font-size="7px" fill="#FFFFFF" text-anchor="middle">Ativação apenas em névoa</text>
        </svg>
      );

    case 12: // Prohibited curves overtaking
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0C1322"/>
          
          {/* Curved road */}
          <path d="M 0,220 Q 200,200 220,120 Q 240,40 400,20 L 400,50 Q 284,65 260,115 Q 240,175 0,240 Z" fill="#1E293B"/>
          
          {/* SOLID CENTER LINE ON BLIND CURVE */}
          <path d="M 0,230 Q 242,187 240,118 Q 262,52 400,35" stroke="#FFFFFF" stroke-width="3" fill="none"/>
          
          {/* Warning sign indicator */}
          <g transform="translate(110, 60)">
            <polygon points="0,-18 -18,12 18,12" fill="#FFFFFF" stroke="#DC2626" stroke-width="3"/>
            {/* Curve symbol right */}
            <path d="M-4,4 L0,-2 L6,-2" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <polygon points="7,-2 4,-5 6,1" fill="#000"/>
            <text x="0" y="24" font-size="7" font-weight="bold" fill="#F8FAFC" text-anchor="middle">CURVA PERIGOSA</text>
          </g>

          {/* Overtaking car crossed out with red */}
          <g transform="translate(160, 160)">
            <rect x="-10" y="-18" width="20" height="36" rx="4" fill="#EF4444" stroke="#FFF" stroke-width="1.5"/>
            <text x="0" y="3.5" font-size="8.5" font-weight="black" fill="#FFF" text-anchor="middle" transform="rotate(-65)">A</text>
            <line x1="-12" y1="-12" x2="12" y2="12" stroke="#EF4444" stroke-width="4"/>
          </g>
          
          <rect x="250" y="180" width="140" height="50" rx="8" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
          <text x="320" y="196" font-family="sans-serif" font-weight="900" font-size="8.5" fill="#EF4444" text-anchor="middle">CURVA SEM VISIBILIDADE</text>
          <text x="320" y="209" font-family="sans-serif" font-weight="bold" font-size="7.5" fill="#FFFFFF" text-anchor="middle">Ultrapassagem Proibida</text>
        </svg>
      );

    case 13: // Triangle placement (50m backward)
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0A0F1D"/>
          
          {/* Long Road stretch */}
          <rect x="0" y="110" width="400" height="80" fill="#1E293B"/>
          <line x1="0" y1="110" x2="400" y2="110" stroke="#334155" stroke-width="2"/>
          <line x1="0" y1="190" x2="400" y2="190" stroke="#334155" stroke-width="2"/>
          
          {/* Main disabled hazard car */}
          <g transform="translate(320, 150)">
            {/* Wheels and hazard outline */}
            <rect x="-20" y="-12" width="40" height="24" rx="4" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5"/>
            <circle cx="-16" cy="-12" r="2.5" fill="#FBBF24" className="animate-pulse"/>
            <circle cx="16" cy="-12" r="2.5" fill="#FBBF24" className="animate-pulse"/>
            <text x="0" y="3.5" font-size="7.5" font-weight="bold" fill="#FFF" text-anchor="middle">AVARIA</text>
          </g>

          {/* Warning sign placed 50m behind */}
          <g transform="translate(100, 150)">
            {/* Glowing Emergency Triangle */}
            <polygon points="0,-16 -16,12 16,12" fill="#EF4444" stroke="#FFFFFF" stroke-width="2.5" filter="drop-shadow(0 0 8px #EF4444)"/>
            <polygon points="0,-10 -10,8 10,8" fill="#0F172A"/>
            <text x="0" y="24" font-size="7" font-weight="black" fill="#EF4444" text-anchor="middle">TRIÂNGULO RECTO</text>
          </g>

          {/* Dimension line labeled 50 metros */}
          <line x1="100" y1="150" x2="300" y2="150" stroke="#FBBF24" stroke-width="2" stroke-dasharray="6 4"/>
          <path d="M 100,143 L 100,157 M 300,143 L 300,157" stroke="#FBBF24" stroke-width="2"/>
          
          <rect x="150" y="152" width="100" height="18" rx="4" fill="#0B121F" stroke="#FBBF24" stroke-width="1"/>
          <text x="200" y="164" font-family="monospace" font-weight="bold" font-size="8.5" fill="#FBBF24" text-anchor="middle">MÍNIMO: 50m</text>

          <rect x="130" y="24" width="150" height="36" rx="6" fill="#1E293B" stroke="#334155" stroke-width="1"/>
          <text x="205" y="36" font-weight="extrabold" font-size="8.5" fill="#FFF" text-anchor="middle">PRÉ-SINALIZAÇÃO</text>
          <text x="205" y="46" font-size="7.5" fill="#94A3B8" text-anchor="middle">Distância regulamentar: 50 metros atrás</text>
        </svg>
      );

    case 24: // Characteristics of prohibition symbols
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0B0F19"/>
          
          <rect x="20" y="20" width="360" height="200" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2"/>

          {/* Group of Prohibition Signs */}
          {/* Sign 1: No Entry */}
          <g transform="translate(90, 80) scale(0.9)">
            <circle cx="0" cy="0" r="34" fill="#DC2626" stroke="#FFFFFF" stroke-width="3"/>
            <rect x="-22" y="-6" width="44" height="12" fill="#FFFFFF" rx="1"/>
          </g>

          {/* Sign 2: No Stopping/Parking */}
          <g transform="translate(200, 80) scale(0.9)">
            <circle cx="0" cy="0" r="34" fill="#3B82F6" stroke="#DC2626" stroke-width="7"/>
            <line x1="-20" y1="-20" x2="20" y2="20" stroke="#DC2626" stroke-width="7"/>
            <line x1="20" y1="-20" x2="-20" y2="20" stroke="#DC2626" stroke-width="7"/>
          </g>

          {/* Sign 3: Speed limit */}
          <g transform="translate(310, 80) scale(0.9)">
            <circle cx="0" cy="0" r="34" fill="#FFFFFF" stroke="#DC2626" stroke-width="7"/>
            <text x="0" y="11" font-family="'JetBrains Mono', monospace" font-weight="950" font-size="32" fill="#000000" text-anchor="middle">80</text>
          </g>

          {/* Callouts and labels */}
          <text x="200" y="160" font-family="sans-serif" font-weight="950" font-size="14" fill="#EF4444" text-anchor="middle">SINAIS DE PROIBIÇÃO ⛔</text>
          
          <rect x="50" y="174" width="300" height="32" rx="4" fill="#0F172A" stroke="#475569" stroke-width="1"/>
          <text x="200" y="188" font-family="'JetBrains Mono', monospace" font-weight="bold" font-size="9" fill="#00D4B2" text-anchor="middle">CIRCULARES • ORLA VERMELHA • FUNDO BRANCO</text>
          <text x="200" y="199" font-family="sans-serif" font-weight="semibold" font-size="7.5" fill="#94A3B8" text-anchor="middle">Norma Oficial de Trânsito em Moçambique (Convenção de Viena)</text>
        </svg>
      );

    case 25: // Energy kinetic quadruple distance
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0E1321"/>
          <rect x="20" y="20" width="360" height="200" rx="12" fill="#1E293B" stroke="#334155" stroke-width="2"/>

          <text x="200" y="42" font-family="sans-serif" font-weight="900" font-size="12" fill="#EF4444" text-anchor="middle">FÍSICA DA VELOCIDADE vs TRAVAGEM</text>
          
          {/* Comparison line 1: 50 km/h */}
          <g transform="translate(40, 80)">
            <rect x="0" y="-12" width="40" height="24" rx="4" fill="#1E293B" stroke="#00D4B2" stroke-width="1"/>
            <text x="20" y="3" font-size="9" font-weight="bold" fill="#00D4B2" text-anchor="middle">50 km/h</text>
            
            {/* Brake line */}
            <line x1="50" y1="0" x2="110" y2="0" stroke="#00D4B2" stroke-width="3" stroke-linecap="round"/>
            <circle cx="110" cy="0" r="3.5" fill="#00D4B2"/>
            <text x="125" y="3.5" font-size="8.5" font-weight="bold" fill="#F8FAFC">15 metros (1x)</text>
          </g>

          {/* Comparison line 2: 100 km/h (Duplo!) */}
          <g transform="translate(40, 135)">
            <rect x="0" y="-12" width="40" height="24" rx="4" fill="#1E293B" stroke="#EF4444" stroke-width="1"/>
            <text x="20" y="3" font-size="9" font-weight="bold" fill="#EF4444" text-anchor="middle">100 km/h</text>
            
            {/* Brake line (4x as long) */}
            <line x1="50" y1="0" x2="290" y2="0" stroke="#EF4444" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="290" cy="0" r="4.5" fill="#EF4444"/>
            <text x="160" y="-10" font-size="7.5" font-weight="black" fill="#EF4444">A VELOCIDADE DUPLICOU ➔ TRAVAGEM QUADRUPLICOU!</text>
            <text x="300" y="4" font-size="8.5" font-weight="black" fill="#EF4444">60 metros (4x!)</text>
          </g>

          {/* Kinetic Equation annotation */}
          <rect x="40" y="175" width="320" height="32" rx="4" fill="#0F172A" stroke="#334155" stroke-width="1"/>
          <text x="200" y="188" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="black" fill="#FBBF24" text-anchor="middle">ENERGIA CINÉTICA: Ec = 1/2 • m • v²</text>
          <text x="200" y="198" font-family="sans-serif" font-weight="semibold" font-size="7.5" fill="#94A3B8" text-anchor="middle">Por lei física, a distância necessária para parar cresce ao quadrado.</text>
        </svg>
      );

    default: // Dynamic fallback block diagram presenting high-fidelity graphic
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-slate-900 rounded-2xl select-none font-sans" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="240" fill="#0A0F1D"/>
          <rect x="15" y="15" width="370" height="210" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" stroke-dasharray="3 3"/>
          
          {/* General street with traffic light post */}
          <rect x="0" y="90" width="400" height="80" fill="#1A2536"/>
          <line x1="0" y1="130" x2="400" y2="130" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="14 10" opacity="0.3"/>
          
          {/* General signpost */}
          <g transform="translate(200, 110)">
            <line x1="0" y1="0" x2="0" y2="50" stroke="#64748B" stroke-width="2.5"/>
            <circle cx="0" cy="-20" r="18" fill="#FFFFFF" stroke="#DC2626" stroke-width="4.5"/>
            <polygon points="-5,-25 5,-25 5,-15 -5,-15" fill="#000000" opacity="0.1"/>
            <path d="M-6,-22 L3,-17 L2,-25" stroke="#10B981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <circle cx="0" cy="-20" r="5" fill="#3B82F6" opacity="0.8"/>
          </g>

          <g transform="translate(70, 130)">
            <rect x="-16" y="-9" width="32" height="18" rx="3" fill="#3B82F6" stroke="#FFFFFF" stroke-width="1"/>
            <text x="0" y="3" font-size="8" font-weight="bold" fill="#FFF" text-anchor="middle">VEÍCULO</text>
          </g>

          {/* Maputo details overlay */}
          <text x="200" y="45" font-family="sans-serif" font-weight="900" font-size="12" fill="#00D4B2" text-anchor="middle" letter-spacing="0.5">SIMULADOR OFICIAL MOÇAMBIQUE</text>
          <text x="200" y="60" font-family="sans-serif" font-weight="bold" font-size="8.5" fill="#FFFFFF" text-anchor="middle" opacity="0.85">Diagrama Pedagógico de Apoio {alt.length > 35 ? `nº ${normId}` : `"${alt}"`}</text>
          
          <rect x="130" y="185" width="140" height="24" rx="4" fill="#0F172A" stroke="#00D4B2" stroke-width="1"/>
          <text x="200" y="199" font-family="monospace" font-weight="bold" font-size="7.5" fill="#00D4B2" text-anchor="middle">CÓDIGO DE TRÂNSITO MZ</text>
        </svg>
      );
  }
}
