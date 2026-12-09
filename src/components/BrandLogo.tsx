import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40, className = '' }) => {
  const resolvedSize = Math.max(size, 40);

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg bg-white border border-[#D4DFCF] overflow-hidden shrink-0 ${className}`}
    >
      <img
        src="/assets/aistudio/image_044e0c15.png"
        alt="BHOO-MITRA Agriculture Logo"
        width={resolvedSize}
        height={resolvedSize}
        className="block object-contain scale-125"
      />
    </span>
  );
};
