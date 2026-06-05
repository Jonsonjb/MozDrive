import React from 'react';

interface MozDriveLogoProps {
  className?: string;
  size?: number | string;
  animated?: boolean;
}

export const MozDriveLogo: React.FC<MozDriveLogoProps> = ({ 
  className = '', 
  size = 120, 
  animated = true 
}) => {
  return (
    <div 
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Self-contained CSS Animation Styles for fluid and performance-friendly driving effects */}
      {animated && (
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes steer_move {
            0% { transform: rotate(-8deg); }
            50% { transform: rotate(10deg); }
            100% { transform: rotate(-8deg); }
          }
          @keyframes road_slide {
            0% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: -40; }
          }
          @keyframes glow_pulse {
            0%, 100% { filter: drop-shadow(0 0 4px rgba(0,212,178,0.3)) brightness(1); }
            50% { filter: drop-shadow(0 0 15px rgba(0,212,178,0.7)) brightness(1.25); }
          }
          @keyframes hand_sway_left {
            0% { transform: translate(-1px, 0px) rotate(-1deg); }
            50% { transform: translate(1.5px, -1px) rotate(1deg); }
            100% { transform: translate(-1px, 0px) rotate(-1deg); }
          }
          @keyframes hand_sway_right {
            0% { transform: translate(1px, 0px) rotate(1deg); }
            50% { transform: translate(-1.5px, -1px) rotate(-1deg); }
            100% { transform: translate(1px, 0px) rotate(1deg); }
          }
          .animate-steer-wheel {
            animation: steer_move 4.5s ease-in-out infinite;
            transform-origin: 100px 105px;
          }
          .animate-road-dash {
            animation: road_slide 1.2s linear infinite;
          }
          .animate-logo-glow {
            animation: glow_pulse 3s ease-in-out infinite;
          }
          .animate-left-hand {
            animation: hand_sway_left 4.5s ease-in-out infinite;
            transform-origin: 50px 75px;
          }
          .animate-right-hand {
            animation: hand_sway_right 4.5s ease-in-out infinite;
            transform-origin: 150px 75px;
          }
        `}} />
      )}

      <svg 
        viewBox="0 0 200 200" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${animated ? 'animate-logo-glow' : ''}`}
      >
        {/* Sky Background / Night Space */}
        <circle cx="100" cy="100" r="95" fill="#0A0F1E" stroke="#121D3A" strokeWidth="4" />
        
        {/* Subtle horizon stars */}
        <circle cx="45" cy="60" r="1.2" fill="#FFFFFF" opacity="0.6" />
        <circle cx="155" cy="50" r="1" fill="#FFFFFF" opacity="0.4" />
        <circle cx="100" cy="40" r="1.5" fill="#FFFFFF" opacity="0.75" />
        <circle cx="75" cy="70" r="0.8" fill="#FFFFFF" opacity="0.5" />
        <circle cx="125" cy="65" r="1.2" fill="#FFFFFF" opacity="0.8" />

        {/* 1. Perspective Road containing the colors of the Mozambique Flag */}
        <g id="Road-Moz-Bandeira">
          {/* Base asphalt wedge */}
          <polygon points="40,175 92,95 108,95 160,175" fill="#111827" />
          
          {/* Left Grass Shoulder (Green) */}
          <polygon points="10,175 40,175 92,95 86,95" fill="#009739" />
          
          {/* Right Soil Shoulder (Yellow) */}
          <polygon points="160,175 190,175 114,95 108,95" fill="#FFD200" />

          {/* Road Flag Stripes: Green, Black with White lines, and Yellow */}
          {/* Green left lane */}
          <polygon points="40,175 60,175 94,95 92,95" fill="#009739" opacity="0.85" />
          
          {/* Left White separator */}
          <polygon points="61,175 63,175 95,95 94.5,95" fill="#FFFFFF" />

          {/* Central Black asphalt core */}
          <polygon points="64,175 136,175 102.5,95 97.5,95" fill="#000000" />
          
          {/* Right White separator */}
          <polygon points="137,175 139,175 105.5,95 105,95" fill="#FFFFFF" />

          {/* Yellow right lane */}
          <polygon points="140,175 160,175 108,95 106,95" fill="#FFD200" opacity="0.85" />

          {/* Dynamic dashboard lines matching central divider sliding forward */}
          <path 
            d="M100 95 L100 175" 
            stroke="#FFFFFF" 
            strokeWidth="3.5" 
            strokeDasharray="14 10" 
            className={animated ? 'animate-road-dash' : ''} 
          />

          {/* Red Flag Triangle / Chevron on left of flat road wedge */}
          {/* It spans as the triangle from the flag, beautifully integrated at the base of the highway! */}
          <polygon points="40,175 100,132 160,175" fill="#D21034" opacity="0.8" />
          
          {/* Bright gold star representing state safety */}
          <polygon points="100,150 102,154 106.5,154 103,157 104.5,162 100,159 95.5,162 97,157 93.5,154 98,154" fill="#FFD200" />
        </g>

        {/* 2. Interactive Steering Wheel layout (Grouping to animate steering) */}
        <g className={animated ? 'animate-steer-wheel' : ''}>
          {/* Outer Ring of Steering Wheel */}
          <circle cx="100" cy="105" r="58" stroke="#1F2937" strokeWidth="8" fill="none" />
          
          {/* High Tech Cyber Ring layer */}
          <circle cx="100" cy="105" r="58" stroke="#00D4B2" strokeWidth="1.8" strokeDasharray="50 18" fill="none" opacity="0.75" />
          <circle cx="100" cy="105" r="53" stroke="rgba(255,255,255,0.06)" strokeWidth="1" fill="none" />
          
          {/* Steer spokes */}
          {/* Left Spoke */}
          <path d="M42 105 H90" stroke="#1F2937" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M45 105 H85" stroke="#FFFFFF" strokeWidth="1" opacity="0.15" />
          
          {/* Right Spoke */}
          <path d="M110 105 H158" stroke="#1F2937" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M115 105 H155" stroke="#FFFFFF" strokeWidth="1" opacity="0.15" />
          
          {/* Bottom center spoke */}
          <path d="M100 115 V155" stroke="#1F2937" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M100 118 V150" stroke="#00D4B2" strokeWidth="1" opacity="0.4" />

          {/* Central Horn/Airbag Hub */}
          <circle cx="100" cy="105" r="16" fill="#111827" stroke="#1F2937" strokeWidth="2" />
          <circle cx="100" cy="105" r="14" fill="#1F2937" stroke="#00D4B2" strokeWidth="1.5" />
          
          {/* Minimal gold insignia star at the center of the wheel */}
          <polygon points="100,101 101.5,104 104.5,104 102,106 103,109 100,107.5 97,109 98,106 95.5,104 98.5,104" fill="#FFD200" />
        </g>

        {/* 3. Two Hands safety grip, placed beautifully at 10-2 driving positions */}
        {/* Left Hand */}
        <g className={animated ? 'animate-left-hand' : ''}>
          {/* Left wrist/carpal */}
          <path 
            d="M38 120 C38 108 43 95 49 84 C51 81 53 79 56 80 C59 81 57 86 54 92 C51 98 46 109 46 120" 
            fill="#00D4B2" 
            stroke="#078C76" 
            strokeWidth="1.2" 
          />
          {/* Left fingers wrapping steering wheel */}
          <circle cx="48" cy="85" r="4.5" fill="#00D4B2" stroke="#078C76" strokeWidth="1" />
          <circle cx="51" cy="90" r="4" fill="#00D4B2" stroke="#078C76" strokeWidth="1" />
          <circle cx="53" cy="95" r="4" fill="#00D4B2" stroke="#078C76" strokeWidth="1" />
        </g>

        {/* Right Hand */}
        <g className={animated ? 'animate-right-hand' : ''}>
          {/* Right wrist/carpal */}
          <path 
            d="M162 120 C162 108 157 95 151 84 C149 81 147 79 144 80 C141 81 143 86 146 92 C149 98 154 109 154 120" 
            fill="#00D4B2" 
            stroke="#078C76" 
            strokeWidth="1.2" 
          />
          {/* Right fingers wrapping steering wheel */}
          <circle cx="152" cy="85" r="4.5" fill="#00D4B2" stroke="#078C76" strokeWidth="1" />
          <circle cx="149" cy="90" r="4" fill="#00D4B2" stroke="#078C76" strokeWidth="1" />
          <circle cx="147" cy="95" r="4" fill="#00D4B2" stroke="#078C76" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
};
