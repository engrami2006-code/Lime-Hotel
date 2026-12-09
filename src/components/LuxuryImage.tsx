import React, { useState } from 'react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const LuxuryImage: React.FC<LuxuryImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel = 'LIME HOTEL',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#143024] via-[#1B3F30] to-[#0D2118] text-[#FAF8F4] p-6 text-center ${className}`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#8EC43B]"
        >
          <rect x="4" y="6" width="24" height="20" stroke="currentColor" strokeWidth="1.25" />
          <path d="M9 20L14 14L19 19L22 16L26 21" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="11.5" cy="11.5" r="1.5" fill="currentColor" />
        </svg>
        <span className="font-serif text-lg tracking-wide text-[#FAF8F4]">{fallbackLabel}</span>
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
    />
  );
};
