import React, { useState } from 'react';

interface BrandLogoProps {
  className?: string;
}

const isFileOrigin =
  typeof window !== 'undefined' && window.location.protocol === 'file:';

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-7 w-auto' }) => {
  const [failed, setFailed] = useState(isFileOrigin);

  if (failed) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        role="img"
        aria-label="Logo Laras Etam"
        className={className}
      >
        <rect width="64" height="64" rx="12" fill="#15120F" />
        <circle cx="32" cy="32" r="22" fill="none" stroke="#E2A875" strokeWidth="2.5" />
        <path
          d="M22 20v24h10"
          fill="none"
          stroke="#F7F4EE"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M35 24h10M35 32h9M35 40h10"
          fill="none"
          stroke="#E2A875"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <img
      src={`${import.meta.env.BASE_URL}assets/aistudio/file_00000000dde482119ae8e5509b58d875_034b8170.png`}
      alt="Logo Laras Etam"
      className={`${className} object-contain`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
};
