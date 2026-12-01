import { useEffect, useState } from 'react';

interface BrandLogoProps {
  logoUrl: string;
  orgName: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-16 w-16',
  xl: 'h-20 w-20',
};

export function SafetyShieldFallback({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-slate-900 text-amber-400 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" fill="none" className="w-3/4 h-3/4">
        <path
          d="M18 3L5 8.5V17.5C5 25.1 10.5 31.8 18 34C25.5 31.8 31 25.1 31 17.5V8.5L18 3Z"
          stroke="currentColor"
          strokeWidth="2.2"
          fill="rgba(251, 191, 36, 0.14)"
        />
        <path
          d="M18 11V20M18 24.5H18.02"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function BrandLogo({ logoUrl, orgName, size = 'md', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const sizeClass = SIZE_CLASSES[size];

  if (!logoUrl || imgFailed) {
    return <SafetyShieldFallback className={`${sizeClass} ${className}`} />;
  }

  return (
    <img
      src={logoUrl}
      alt={orgName}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} object-contain shrink-0 ${className}`}
    />
  );
}
