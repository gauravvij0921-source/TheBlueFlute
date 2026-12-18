import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const BRAND_LOGO_SRC =
  '/assets/aistudio/WhatsApp_Image_2026-12-17_at_6.59.59_PM_3adb4c0b.jpeg';

interface FluteLeafLogoProps {
  className?: string;
  inverted?: boolean;
}

export function FluteLeafLogo({
  className = 'w-10 h-10',
  inverted = false,
}: FluteLeafLogoProps) {
  return (
    <span
      className={`inline-block rounded-full overflow-hidden shrink-0 ${
        inverted ? 'bg-[#F9F7F2]' : 'mix-blend-multiply'
      } ${className}`}
      aria-hidden="true"
    >
      <img
        src={BRAND_LOGO_SRC}
        alt=""
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover scale-[1.62] origin-[50%_20%]"
      />
    </span>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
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
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
    />
  );
}
