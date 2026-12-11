import React from 'react';
import { useApp } from '../context/AppContext';
import { RT_LOGO_DARK_SRC, RT_LOGO_LIGHT_SRC } from '../utils/rtLogoAssets';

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

  const customUploadedLogo = (logoUrl ?? contextLogo).trim();
  const isLight = theme === 'light';
  const defaultAssetSrc = isLight ? RT_LOGO_LIGHT_SRC : RT_LOGO_DARK_SRC;
  const imgSrc = customUploadedLogo || defaultAssetSrc;

  const sizeMap = {
    sm: { icon: 'w-10 h-10', text: 'text-lg', badge: 'text-[9px]', sub: 'text-[10px]', slogan: 'text-[11px]' },
    md: { icon: 'w-12 h-12', text: 'text-2xl', badge: 'text-[10px]', sub: 'text-xs', slogan: 'text-xs' },
    lg: { icon: 'w-16 h-16', text: 'text-3xl', badge: 'text-xs', sub: 'text-sm', slogan: 'text-sm' },
    xl: { icon: 'w-24 h-24', text: 'text-5xl', badge: 'text-sm', sub: 'text-base', slogan: 'text-base' }
  };

  const currentSize = sizeMap[size];
  const resolvedSloganColor = sloganColor || (isLight ? 'text-rose-800' : 'text-rose-300');

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Official RT Labs Yacoub Crest (or Custom Admin Logo) */}
      <div
        className={`relative ${currentSize.icon} shrink-0 flex items-center justify-center overflow-hidden ${
          customUploadedLogo
            ? 'rounded-xl bg-white border border-slate-200 p-1 shadow-sm'
            : isLight
            ? 'rounded-full bg-white border border-slate-300 shadow-sm'
            : 'rounded-xl bg-black border border-rose-700/45 shadow-md'
        }`}
      >
        <img
          src={imgSrc}
          alt="RT Labs Yacoub Logo"
          className={`w-full h-full ${customUploadedLogo ? 'object-contain' : 'object-cover'}`}
        />
      </div>

      {/* Typography & Brand Labels */}
      {variant !== 'badge' && (
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`font-black tracking-wider ${isLight ? 'text-slate-900' : 'text-white'} ${currentSize.text} leading-tight`}>
              RT{' '}
              <span className={isLight ? 'text-rose-800' : 'text-amber-300'}>
                LABS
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
