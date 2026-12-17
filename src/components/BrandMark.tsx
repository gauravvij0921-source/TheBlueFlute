import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

interface FluteLeafLogoProps {
  className?: string;
  inverted?: boolean;
}

export function FluteLeafLogo({
  className = 'w-8 h-8',
  inverted = false,
}: FluteLeafLogoProps) {
  const fluteColor = inverted ? '#F9F7F2' : '#1E3A5F';
  const leafColor = inverted ? '#9BB89E' : '#5F7A61';
  const holeColor = inverted ? '#1E3A5F' : '#F9F7F2';

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Botanical leaf sprouting gently from the flute */}
      <path
        d="M21.5 14.5C22.2 9.2 26.8 6.4 31.4 6.6C31.2 11.4 28.4 15.6 22.8 16.2"
        fill={leafColor}
        fillOpacity="0.22"
        stroke={leafColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.2 15.2C25.2 12.2 27.6 10 30.2 7.8"
        stroke={leafColor}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Diagonal handcrafted bansuri flute */}
      <g transform="rotate(-32 18 19)">
        <rect
          x="3.5"
          y="16.4"
          width="29"
          height="5.2"
          rx="2.6"
          fill={fluteColor}
        />
        {/* Decorative warm terracotta binding ring near embouchure */}
        <rect x="8.2" y="16.4" width="1.6" height="5.2" fill="#C86D51" />
        {/* Flute finger holes */}
        <circle cx="14.5" cy="19" r="0.95" fill={holeColor} />
        <circle cx="18.2" cy="19" r="0.95" fill={holeColor} />
        <circle cx="21.9" cy="19" r="0.95" fill={holeColor} />
        <circle cx="25.6" cy="19" r="0.95" fill={holeColor} />
      </g>
    </svg>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFECE3] text-[#1E3A5F] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-7 h-7 text-[#5F7A61] mb-2" strokeWidth={1.6} />
        <span className="font-serif text-sm font-medium text-[#2B2B2B] max-w-[16rem]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
