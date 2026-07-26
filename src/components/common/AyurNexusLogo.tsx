import React from 'react';

interface AyurNexusLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
}

export const AyurNexusLogo: React.FC<AyurNexusLogoProps> = ({
  size = 'md',
  showText = true,
  showTagline = false,
  className = '',
}) => {
  // Dimensions for icon
  const dimensions = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }[size];

  const textSize = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none group ${className}`}>
      {/* SVG Emblem Icon */}
      <div className={`relative flex items-center justify-center shrink-0 ${dimensions}`}>
        {/* Soft Background Radial Glow on Hover */}
        <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-sm group-hover:bg-amber-500/20 transition-all duration-300" />

        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm transform group-hover:scale-105 transition-transform duration-300"
        >
          <defs>
            {/* Emerald Moon Gradient */}
            <linearGradient id="emeraldMoon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#065F46" />
              <stop offset="50%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064E3B" />
            </linearGradient>

            {/* Warm Gold Gradient */}
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>

            {/* Fresh Leaf Gradient */}
            <linearGradient id="leafGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>

          {/* Background Outer Ring Arc */}
          <path
            d="M 50 8 A 42 42 0 1 1 18 30"
            stroke="url(#emeraldMoon)"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.2"
          />

          {/* Deep Emerald Crescent Moon */}
          <path
            d="M 45 8 C 22 8 8 26 8 50 C 8 74 24 92 48 92 C 32 84 22 70 22 50 C 22 30 32 14 45 8 Z"
            fill="url(#emeraldMoon)"
          />

          {/* Celestial Constellation Line Arc on Right */}
          <path
            d="M 52 14 Q 85 30 85 50 Q 85 70 52 86"
            stroke="url(#goldGradient)"
            strokeWidth="2"
            strokeDasharray="3 3"
            strokeLinecap="round"
            opacity="0.75"
          />
          {/* Orbital Nodes */}
          <circle cx="85" cy="50" r="3" fill="#D97706" />
          <circle cx="78" cy="28" r="2" fill="#F59E0B" />
          <circle cx="78" cy="72" r="2" fill="#F59E0B" />

          {/* Central DNA Double Helix + Tree Trunk */}
          <path
            d="M 50 85 Q 40 70 50 55 Q 60 40 50 25 M 50 85 Q 60 70 50 55 Q 40 40 50 25"
            stroke="url(#goldGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Horizontal Helix Connectors */}
          <line x1="44" y1="75" x2="56" y2="75" stroke="#D97706" strokeWidth="1.5" />
          <line x1="42" y1="65" x2="58" y2="65" stroke="#D97706" strokeWidth="1.5" />
          <line x1="44" y1="45" x2="56" y2="45" stroke="#D97706" strokeWidth="1.5" />
          <line x1="42" y1="35" x2="58" y2="35" stroke="#D97706" strokeWidth="1.5" />

          {/* Tree Canopy Branch & Leaves */}
          {/* Top Leaf */}
          <path d="M 50 25 C 45 15 50 8 50 8 C 50 8 55 15 50 25 Z" fill="url(#leafGradient)" />
          {/* Left Branch Leaf */}
          <path d="M 45 35 C 32 30 28 38 28 38 C 28 38 38 42 45 35 Z" fill="url(#leafGradient)" />
          {/* Right Branch Leaf */}
          <path d="M 55 35 C 68 30 72 38 72 38 C 72 38 62 42 55 35 Z" fill="url(#leafGradient)" />

          {/* Mortar & Pestle Base Bowl */}
          <path
            d="M 35 68 L 38 82 C 38 85 62 85 62 82 L 65 68 Z"
            fill="url(#goldGradient)"
          />
          {/* Pestle Handle */}
          <path
            d="M 58 58 L 46 72"
            stroke="#B45309"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Medicinal Herbal Leaf in Mortar */}
          <path
            d="M 50 68 C 45 62 40 68 40 68 C 40 68 48 72 50 68 Z"
            fill="#10B981"
          />
        </svg>
      </div>

      {/* Brand Text */}
      {showText && (
        <div className="flex flex-col leading-none">
          <div className={`font-serif tracking-tight flex items-center ${textSize}`}>
            <span className="font-bold text-[#064E3B]">Ayur</span>
            <span className="font-medium text-[#B45309] ml-0.5">Nexus</span>
            {/* Small Verified Badge Sparkle */}
            <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
          </div>

          {showTagline && (
            <span className="text-[9px] font-mono tracking-widest uppercase text-emerald-800/70 font-medium mt-0.5">
              Verified Ayurvedic Intelligence
            </span>
          )}
        </div>
      )}
    </div>
  );
};
