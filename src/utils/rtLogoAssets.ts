// Official RT Labs — Yacoub Brand Emblem & Logo Helpers

export const RT_LOGO_LIGHT_SRC = './assets/aistudio/image_12298761.png';
export const RT_LOGO_DARK_SRC = './assets/aistudio/image_7ebc8c58.png';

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
  const rimStroke = variant === 'onDark' ? 'rgba(255,255,255,0.22)' : 'rgba(136,19,55,0.18)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" role="img" aria-label="RT Labs Yacoub Logo">
  <circle cx="32" cy="32" r="29" fill="#0b1222" stroke="${rimStroke}" stroke-width="2.5"/>
  <text x="32" y="38" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="900" font-size="22">RT</text>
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

export function getRtLogoDataUrl(customLogoUrl?: string, variant: 'color' | 'onDark' = 'color'): string {
  const custom = (customLogoUrl || getStoredCustomLogoUrl() || '').trim();
  if (custom) return custom;
  const targetPath = variant === 'onDark' ? RT_LOGO_DARK_SRC : RT_LOGO_LIGHT_SRC;
  return resolveRtLogoAssetUrl(targetPath);
}

export function getRtLogoHtml(size: number = 48, customLogoUrl?: string, variant: 'color' | 'onDark' = 'color'): string {
  const src = getRtLogoDataUrl(customLogoUrl, variant).replace(/"/g, '&quot;');
  const isCustom = Boolean((customLogoUrl || getStoredCustomLogoUrl() || '').trim());

  if (isCustom) {
    return `<img src="${src}" alt="RT Labs Yacoub" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:10px;background:#ffffff;padding:2px;border:1px solid #cbd5e1;display:block;" />`;
  }

  if (variant === 'onDark') {
    return `<img src="${src}" alt="RT Labs Yacoub" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:10px;background:#000000;border:1px solid rgba(255,255,255,0.22);display:block;" />`;
  }

  return `<img src="${src}" alt="RT Labs Yacoub" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:50%;background:#ffffff;border:1.5px solid #cbd5e1;display:block;" />`;
}
