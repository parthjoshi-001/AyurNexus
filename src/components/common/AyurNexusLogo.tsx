import React from 'react';

interface AyurNexusLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export const AyurNexusLogo: React.FC<AyurNexusLogoProps> = ({
  size = 'md',
  className = '',
  showText = true,
}) => {
  const iconDimensions = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  }[size];

  const textSize = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  }[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Minimal Dark Grey Three-Leaf Herb Emblem */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0`}
      >
        {/* Center Leaf */}
        <path
          d="M50 10 C36 28 36 50 50 66 C64 50 64 28 50 10 Z"
          fill="#333333"
        />
        {/* Left Leaf */}
        <path
          d="M44 42 C22 36 12 54 26 68 C38 72 46 58 44 42 Z"
          fill="#333333"
        />
        {/* Right Leaf */}
        <path
          d="M56 42 C78 36 88 54 74 68 C62 72 54 58 56 42 Z"
          fill="#333333"
        />
        {/* Stem */}
        <path
          d="M50 62 L50 88"
          stroke="#333333"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span className={`font-sans font-medium tracking-tight text-[#333333] ${textSize}`}>
          AyurNexus
        </span>
      )}
    </div>
  );
};
