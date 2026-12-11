// Bespoke RT Diagnostic Laboratories 2027 Brand Emblem & Logo Helpers

export function buildNewRtLogoSvg(size: number = 48, variant: 'color' | 'onDark' = 'color'): string {
  const rimStroke = variant === 'onDark' ? 'rgba(255,255,255,0.22)' : 'rgba(136,19,55,0.18)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" role="img" aria-label="RT Diagnostic Laboratories Logo">
  <defs>
    <linearGradient id="rt27Shell" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="52%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="rt27Crimson" x1="12" y1="8" x2="52" y2="54" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#e11d48"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="rt27Gold" x1="16" y1="10" x2="50" y2="52" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fcd34d"/>
      <stop offset="50%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
  </defs>
  <!-- Precision Hexagonal Diagnostic Shield -->
  <path d="M32 3L56 15.5V35.5C56 48.2 45.8 56.9 32 61C18.2 56.9 8 48.2 8 35.5V15.5L32 3Z" fill="url(#rt27Shell)" stroke="${rimStroke}" stroke-width="1.5"/>
  <!-- Inner Gold Clinical Ring -->
  <path d="M32 7.5L51.5 17.8V35C51.5 45.4 43.2 52.6 32 56.3C20.8 52.6 12.5 45.4 12.5 35V17.8L32 7.5Z" stroke="url(#rt27Gold)" stroke-width="1.4" stroke-opacity="0.9"/>
  <!-- Crimson Molecular Accent Arc -->
  <path d="M17.5 23.5C21.2 17.4 26.2 14.5 32 14.5C37.8 14.5 42.8 17.4 46.5 23.5" stroke="url(#rt27Crimson)" stroke-width="2.2" stroke-linecap="round"/>
  <!-- Crisp Geometric RT Monogram -->
  <path d="M19 40V23.5H27.2C30.4 23.5 32.3 25.2 32.3 28.1C32.3 30.3 31.1 31.8 29 32.4L32.8 40H28.8L25.5 33H22.6V40H19ZM22.6 30H26.7C28.1 30 28.8 29.3 28.8 28.2C28.8 27 28.1 26.3 26.7 26.3H22.6V30Z" fill="#ffffff"/>
  <path d="M34.5 26.6V23.5H46V26.6H42.1V40H38.4V26.6H34.5Z" fill="url(#rt27Gold)"/>
  <!-- Diagnostic Calibration Pulse Line -->
  <path d="M18.5 45.5H25.2L27.5 42L30.5 49L33.5 43.2L35.6 45.5H45.5" stroke="#38bdf8" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="32" cy="14.5" r="2.1" fill="#fbbf24"/>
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

export function getRtLogoDataUrl(customLogoUrl?: string): string {
  const custom = (customLogoUrl || getStoredCustomLogoUrl() || '').trim();
  if (custom) return custom;
  const svg = buildNewRtLogoSvg(128);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getRtLogoHtml(size: number = 48, customLogoUrl?: string, variant: 'color' | 'onDark' = 'color'): string {
  const custom = (customLogoUrl || getStoredCustomLogoUrl() || '').trim();
  if (custom) {
    return `<img src="${custom.replace(/"/g, '&quot;')}" alt="RT Diagnostic Laboratories" style="width:${size}px;height:${size}px;object-fit:contain;border-radius:10px;background:#ffffff;padding:2px;border:1px solid #e2e8f0;" />`;
  }
  return buildNewRtLogoSvg(size, variant);
}
