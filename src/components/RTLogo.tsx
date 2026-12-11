import React from 'react';
import { useApp } from '../context/AppContext';

interface RTLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSlogan?: boolean;
  variant?: 'full' | 'compact' | 'badge';
  sloganColor?: string;
  theme?: 'dark' | 'light' | string;
  logoUrl?: string;
}

export const RTLogo: React.FC<RTLogoProps> = ({
  className = '',
  size = 'md',
  showSlogan = true,
  variant = 'full',
  sloganColor,
  theme = 'dark',
  logoUrl
}) => {
  let contextLogo = '';
  let contextLabName = 'معامل رامي مختار';
  let contextSub = 'كلية طب قصر العيني';
  try {
    const app = useApp();
    contextLogo = app.labInfo?.logoDataUrl || '';
    if (app.labInfo?.supervisionAr) {
      contextSub = app.labInfo.supervisionAr;
    }
  } catch {
    // Allow rendering outside AppProvider if needed
  }

  const resolvedLogoUrl = (logoUrl ?? contextLogo).trim();
  const isLight = theme === 'light';

  const sizeMap = {
    sm: { icon: 'w-9 h-9', text: 'text-lg', badge: 'text-[9px]', sub: 'text-[10px]', slogan: 'text-[11px]' },
    md: { icon: 'w-12 h-12', text: 'text-2xl', badge: 'text-[10px]', sub: 'text-xs', slogan: 'text-xs' },
    lg: { icon: 'w-16 h-16', text: 'text-3xl', badge: 'text-xs', sub: 'text-sm', slogan: 'text-sm' },
    xl: { icon: 'w-24 h-24', text: 'text-5xl', badge: 'text-sm', sub: 'text-base', slogan: 'text-base' }
  };

  const currentSize = sizeMap[size];
  const resolvedSloganColor = sloganColor || (isLight ? 'text-rose-800' : 'text-rose-300');

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* New 2027 RT Diagnostic Crest (or Custom Admin Logo) */}
      <div
        className={`relative ${currentSize.icon} shrink-0 rounded-xl flex items-center justify-center overflow-hidden ${
          resolvedLogoUrl
            ? 'bg-white border border-slate-200 p-1 shadow-sm'
            : isLight
            ? 'bg-slate-900 border border-rose-900/20 shadow-sm'
            : 'bg-slate-950/90 border border-amber-400/25 shadow-md'
        }`}
      >
        {resolvedLogoUrl ? (
          <img
            src={resolvedLogoUrl}
            alt="RT Diagnostic Laboratories Logo"
            className="w-full h-full object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 64 64"
            className="w-full h-full"
            fill="none"
            role="img"
            aria-label="RT Diagnostic Laboratories Logo"
          >
            <defs>
              <linearGradient id="rtLogoShellGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="52%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
              <linearGradient id="rtLogoGoldGrad" x1="16" y1="10" x2="50" y2="52" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fcd34d" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="rtLogoCrimsonGrad" x1="12" y1="8" x2="52" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
            </defs>
            <path
              d="M32 3L56 15.5V35.5C56 48.2 45.8 56.9 32 61C18.2 56.9 8 48.2 8 35.5V15.5L32 3Z"
              fill="url(#rtLogoShellGrad)"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.4"
            />
            <path
              d="M32 7.5L51.5 17.8V35C51.5 45.4 43.2 52.6 32 56.3C20.8 52.6 12.5 45.4 12.5 35V17.8L32 7.5Z"
              stroke="url(#rtLogoGoldGrad)"
              strokeWidth="1.4"
              strokeOpacity="0.92"
            />
            <path
              d="M17.5 23.5C21.2 17.4 26.2 14.5 32 14.5C37.8 14.5 42.8 17.4 46.5 23.5"
              stroke="url(#rtLogoCrimsonGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M19 40V23.5H27.2C30.4 23.5 32.3 25.2 32.3 28.1C32.3 30.3 31.1 31.8 29 32.4L32.8 40H28.8L25.5 33H22.6V40H19ZM22.6 30H26.7C28.1 30 28.8 29.3 28.8 28.2C28.8 27 28.1 26.3 26.7 26.3H22.6V30Z"
              fill="#ffffff"
            />
            <path
              d="M34.5 26.6V23.5H46V26.6H42.1V40H38.4V26.6H34.5Z"
              fill="url(#rtLogoGoldGrad)"
            />
            <path
              d="M18.5 45.5H25.2L27.5 42L30.5 49L33.5 43.2L35.6 45.5H45.5"
              stroke="#38bdf8"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="14.5" r="2.1" fill="#fbbf24" />
          </svg>
        )}
      </div>

      {/* Typography & Brand Labels */}
      {variant !== 'badge' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`font-black tracking-wider ${isLight ? 'text-slate-900' : 'text-white'} ${currentSize.text} leading-tight`}>
              RT{' '}
              <span className={isLight ? 'text-rose-800' : 'text-amber-300'}>
                LAB
              </span>
            </span>
            <span
              className={`rounded px-1.5 py-0.5 font-bold tracking-wider border ${currentSize.badge} ${
                isLight
                  ? 'bg-rose-50 text-rose-900 border-rose-200'
                  : 'bg-rose-950/80 text-amber-200 border-rose-800/60'
              }`}
            >
              2027 EDITION
            </span>
          </div>

          <div className={`flex items-center gap-1.5 font-bold ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
            <span className={currentSize.sub}>{contextLabName}</span>
            <span className="text-rose-500/70 text-[10px]">·</span>
            <span className={`text-[11px] font-medium hidden sm:inline ${isLight ? 'text-slate-500' : 'text-rose-200/80'}`}>
              {contextSub}
            </span>
          </div>

          {showSlogan && (
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`font-black tracking-wide ${currentSize.slogan} ${resolvedSloganColor} flex items-center gap-1.5`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isLight ? 'bg-rose-700' : 'bg-amber-400'}`}></span>
                <span>التشخيص الصحيح يبدأ معنا</span>
              </span>
              <span className={`text-[10px] font-normal hidden md:inline ${isLight ? 'text-slate-500' : 'text-slate-400'}`} dir="ltr">
                | Accurate Diagnosis Starts With Us
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
