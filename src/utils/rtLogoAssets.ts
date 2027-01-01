// Official RT Labs — Yacoub Brand Emblem, Logo & Locked Branch Identity Helpers

export const RT_LOGO_LIGHT_SRC = './assets/aistudio/image_12298761.png';
export const RT_LOGO_DARK_SRC = './assets/aistudio/image_7ebc8c58.png';
export const RT_LOGO_PWA_SRC = './pwa-192x192.png';

/** Canonical, locked Main Branch identity across the entire RT Lab 2027 system */
export const OFFICIAL_MAIN_ADDRESS_AR = 'ميدان المساحة شارع الملك فيصل - الجيزة';
export const OFFICIAL_MAIN_ADDRESS_EN = 'ميدان المساحة شارع الملك فيصل - الجيزة';
export const OFFICIAL_MAIN_BRANCH_NAME_AR = 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة';
export const OFFICIAL_MAIN_BRANCH_NAME_EN = 'الفرع الرئيسي - ميدان المساحة شارع الملك فيصل - الجيزة';
export const OFFICIAL_MAIN_CITY_AR = 'الجيزة - شارع الملك فيصل';
export const OFFICIAL_GOOGLE_MAPS_URL = 'https://maps.google.com/?q=El-Mesaha+Square+King+Faisal+Street+Giza+Egypt';

const LEGACY_ADDRESS_REGEX = /بهتيم|العزبى|العزبي|برج صيدلي|behteem|el-ezaby|ezaby|shubra el-kheima|شبرا الخيمه|شبرا الخيمة/i;
const MISSING_GIZA_MAIN_REGEX = /ميدان المساح[ةه].*فيصل/i;

export function isLegacyMainAddress(addr?: string | null): boolean {
  if (!addr || !String(addr).trim()) return true;
  const str = String(addr).trim();
  if (LEGACY_ADDRESS_REGEX.test(str)) return true;
  if (MISSING_GIZA_MAIN_REGEX.test(str) && !str.includes('الجيزة')) return true;
  return false;
}

export function resolveLockedMainAddress(addr?: string | null): string {
  if (isLegacyMainAddress(addr)) return OFFICIAL_MAIN_ADDRESS_AR;
  return String(addr).trim();
}

export function resolveRtLogoAssetUrl(relativePath: string): string {
  if (typeof window !== 'undefined' && window.location) {
    try {
      const cleaned = relativePath.replace(/^\.\//, '');
      return new URL(cleaned, window.location.href).href;
    } catch {
      return relativePath;
    }
  }
  return relativePath;
}

export function buildNewRtLogoSvg(size: number = 48, variant: 'color' | 'onDark' = 'color'): string {
  const src = resolveRtLogoAssetUrl(variant === 'onDark' ? RT_LOGO_DARK_SRC : RT_LOGO_LIGHT_SRC);
  const clipId = `rt_logo_clip_${variant}_${size}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" role="img" aria-label="RT Labs Yacoub Logo">
  <defs>
    <clipPath id="${clipId}">
      ${variant === 'onDark' ? '<rect x="0" y="0" width="120" height="120" rx="18"/>' : '<circle cx="60" cy="60" r="58"/>'}
    </clipPath>
  </defs>
  <image href="${src}" x="0" y="0" width="120" height="120" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>
</svg>`;
}

export function getStoredCustomLogoUrl(): string {
  if (typeof window === 'undefined') return '';
  try {
    const raw = window.localStorage.getItem('rt_lab_2027_lab_info_v3');
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return typeof parsed?.logoDataUrl === 'string' ? parsed.logoDataUrl.trim() : '';
  } catch {
    return '';
  }
}

/**
 * Always resolves to the locked official RT Labs — Yacoub emblem by default.
 * A custom uploaded data URL is only used when explicitly passed or saved.
 */
export function getRtLogoDataUrl(customLogoUrl?: string, variant: 'color' | 'onDark' = 'color'): string {
  const custom = (customLogoUrl || getStoredCustomLogoUrl() || '').trim();
  if (custom && custom.startsWith('data:image/')) return custom;
  const targetPath = variant === 'onDark' ? RT_LOGO_DARK_SRC : RT_LOGO_LIGHT_SRC;
  return resolveRtLogoAssetUrl(targetPath);
}

export function getRtLogoHtml(size: number = 48, customLogoUrl?: string, variant: 'color' | 'onDark' = 'color'): string {
  const rawCustom = (customLogoUrl || getStoredCustomLogoUrl() || '').trim();
  const isCustom = Boolean(rawCustom && rawCustom.startsWith('data:image/'));
  const src = getRtLogoDataUrl(isCustom ? rawCustom : undefined, variant).replace(/"/g, '&quot;');

  if (isCustom) {
    return `<img src="${src}" alt="RT Labs Yacoub Official Logo" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:10px;background:#ffffff;padding:2px;border:1px solid #cbd5e1;display:block;" />`;
  }

  if (variant === 'onDark') {
    return `<img src="${src}" alt="RT Labs Yacoub Official Logo" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:10px;background:#000000;border:1px solid rgba(255,255,255,0.22);display:block;" />`;
  }

  return `<img src="${src}" alt="RT Labs Yacoub Official Logo" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:50%;background:#ffffff;border:1.5px solid #cbd5e1;display:block;" />`;
}
