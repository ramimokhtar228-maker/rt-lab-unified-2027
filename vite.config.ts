import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function oklabToSrgb(L: number, a: number, b: number, alpha = 1): string {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  const toSrgb = (c: number): number => {
    const clamped = c <= 0 ? 0 : c >= 1 ? 1 : c;
    const encoded = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.max(0, Math.min(255, Math.round(encoded * 255)));
  };
  const r = toSrgb(rLin), g = toSrgb(gLin), bl = toSrgb(bLin);
  if (alpha < 0.9999) {
    return `rgba(${r},${g},${bl},${Number(Math.max(0, Math.min(1, alpha)).toFixed(4))})`;
  }
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(bl)}`;
}

function parsePercentOrNumber(raw: string, percentScale = 1): number {
  const s = raw.trim();
  if (s === 'none') return 0;
  if (s.endsWith('%')) return (parseFloat(s.slice(0, -1)) / 100) * percentScale;
  return parseFloat(s);
}

function parseHueDegrees(raw: string): number {
  const s = raw.trim().toLowerCase();
  if (s === 'none') return 0;
  if (s.endsWith('deg')) return parseFloat(s.slice(0, -3));
  if (s.endsWith('rad')) return (parseFloat(s.slice(0, -3)) * 180) / Math.PI;
  if (s.endsWith('grad')) return parseFloat(s.slice(0, -4)) * 0.9;
  if (s.endsWith('turn')) return parseFloat(s.slice(0, -4)) * 360;
  return parseFloat(s);
}

function convertOklchExpr(inner: string): string {
  const [colorPart, alphaPart] = inner.split('/');
  const parts = colorPart.trim().split(/\s+/);
  if (parts.length < 3) return `oklch(${inner})`;
  const L = parsePercentOrNumber(parts[0], 1);
  const C = parsePercentOrNumber(parts[1], 0.4);
  const Hrad = (parseHueDegrees(parts[2]) * Math.PI) / 180;
  return oklabToSrgb(L, C * Math.cos(Hrad), C * Math.sin(Hrad), alphaPart ? parsePercentOrNumber(alphaPart, 1) : 1);
}

function convertOklabExpr(inner: string): string {
  const [colorPart, alphaPart] = inner.split('/');
  const parts = colorPart.trim().split(/\s+/);
  if (parts.length < 3) return `oklab(${inner})`;
  return oklabToSrgb(
    parsePercentOrNumber(parts[0], 1),
    parsePercentOrNumber(parts[1], 0.4),
    parsePercentOrNumber(parts[2], 0.4),
    alphaPart ? parsePercentOrNumber(alphaPart, 1) : 1
  );
}

function unwrapCssLayers(css: string): string {
  let out = '';
  let i = 0;
  while (i < css.length) {
    if (css.startsWith('@layer', i)) {
      const nextChar = css[i + 6];
      if (nextChar === ' ' || nextChar === '\t' || nextChar === '\n' || nextChar === '{') {
        let j = i + 6;
        while (j < css.length && css[j] !== '{' && css[j] !== ';') j++;
        if (css[j] === ';') { i = j + 1; continue; }
        if (css[j] === '{') {
          let depth = 1, k = j + 1;
          while (k < css.length && depth > 0) {
            if (css[k] === '{') depth++;
            else if (css[k] === '}') depth--;
            k++;
          }
          out += unwrapCssLayers(css.slice(j + 1, k - 1));
          i = k;
          continue;
        }
      }
    }
    out += css[i];
    i++;
  }
  return out;
}

function replaceUnsupportedColorMix(css: string): string {
  let result = css.replace(/(::placeholder\s*\{\s*color:\s*)currentColor(\s*;)/gi, '$1rgba(100,116,139,0.72)$2');
  let out = '', i = 0;
  while (i < result.length) {
    if (result.startsWith('@supports', i)) {
      let j = i + 9;
      while (j < result.length && result[j] !== '{' && result[j] !== ';') j++;
      const cond = result.slice(i + 9, j);
      if (result[j] === '{' && cond.includes('color-mix')) {
        let depth = 1, k = j + 1;
        while (k < result.length && depth > 0) {
          if (result[k] === '{') depth++;
          else if (result[k] === '}') depth--;
          k++;
        }
        i = k;
        continue;
      }
    }
    out += result[i];
    i++;
  }
  return out;
}

function makeCssWin7Compatible(rawCss: string): string {
  let css = rawCss;
  css = css.replace(/oklch\(([^)]+)\)/gi, (_m, inner) => convertOklchExpr(inner));
  css = css.replace(/oklab\(([^)]+)\)/gi, (_m, inner) => convertOklabExpr(inner));
  css = css.replace(/\s+in\s+(?:oklab|oklch|lab|lch|srgb(?:-linear)?|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d50|-d65)?)(?=\s*[;,)])/gi, '');
  css = replaceUnsupportedColorMix(css);
  css = unwrapCssLayers(css);
  css = css.replace(/@supports\s*\(\(\(-webkit-hyphens:\s*none\)\)[^{]*\{([\s\S]*?)\}\s*(?=\/\*|$|\}|@|[^}])/i, '$1');
  css = css.replace(/([^\-])backdrop-filter\s*:\s*([^;}]+)([;}])/gi, (_m, pre, val, end) => `${pre}-webkit-backdrop-filter:${val};backdrop-filter:${val}${end}`);
  css = css.replace(/([;{])\s*translate\s*:\s*var\(--tw-translate-x\)\s+var\(--tw-translate-y\)\s*([;}])/g,
    '$1transform:translate(var(--tw-translate-x,0),var(--tw-translate-y,0));translate:var(--tw-translate-x) var(--tw-translate-y)$2');
  css = css.replace(/([;{])\s*scale\s*:\s*var\(--tw-scale-x\)\s+var\(--tw-scale-y\)\s*([;}])/g,
    '$1transform:scale(var(--tw-scale-x,1),var(--tw-scale-y,1));scale:var(--tw-scale-x) var(--tw-scale-y)$2');
  css = css.replace(/([;{])\s*rotate\s*:\s*(-?[0-9.]+deg)\s*([;}])/g,
    '$1transform:rotate($2);rotate:$2$3');
  return css;
}

function win7LegacyCompatPlugin(): Plugin {
  return {
    name: 'win7-legacy-css-compat',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (asset.type === 'asset' && fileName.endsWith('.css')) {
          const source = typeof asset.source === 'string' ? asset.source : Buffer.from(asset.source).toString('utf8');
          asset.source = makeCssWin7Compatible(source);
        }
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      win7LegacyCompatPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [],
        manifest: {
          id: '/rt-lab-unified-2027/',
          name: 'RT Lab 2027 — منظومة معامل RT الموحدة',
          short_name: 'RT Lab 2027',
          description: 'النسخة الجديدة المحدثة من منظومة معامل RT الطبية والمالية الموحدة لإدارة الفروع، المرضى، التحاليل، الفواتير، وحسابات كل فرع.',
          theme_color: '#0f172a',
          background_color: '#090b10',
          display: 'standalone',
          display_override: ['standalone', 'minimal-ui'],
          orientation: 'any',
          dir: 'rtl',
          lang: 'ar',
          start_url: '/rt-lab-unified-2027/',
          scope: '/rt-lab-unified-2027/',
          icons: [
            {
              src: '/rt-lab-unified-2027/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/rt-lab-unified-2027/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/rt-lab-unified-2027/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        },
        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
          navigateFallback: 'index.html',
          ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^t$/, /^_$/],
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: [
            '**/rt-database-sync.json',
            '**/rt-cases-sync.json',
            '**/rt_lab_unified_backup.json',
            '**/*.bat',
            '**/*.cmd',
            '**/*.ps1',
            '**/*.zip'
          ],
          navigateFallbackDenylist: [
            /rt-database-sync\.json/,
            /rt-cases-sync\.json/,
            /\.(bat|cmd|ps1|zip|ico)$/i
          ],
          runtimeCaching: [
            {
              urlPattern: /rt-(database|cases)-sync\.json/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'rt-sync-data-cache',
                networkTimeoutSeconds: 3,
                matchOptions: {
                  ignoreSearch: true
                },
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 30
                },
                cacheableResponse: {
                  statuses: [0, 200]
                },
                plugins: [
                  {
                    cacheKeyWillBeUsed: async ({ request }) => request.url.split('?')[0]
                  }
                ]
              }
            },
            {
              urlPattern: /^https:\/\/(api\.github\.com|raw\.githubusercontent\.com)\/.*/i,
              handler: 'NetworkOnly'
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            }
          ]
        },
        devOptions: {
          enabled: false
        }
      }),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      }
    ],
    build: {
      target: ['es2018', 'chrome70', 'edge79', 'firefox68', 'safari12'],
      cssTarget: ['chrome70', 'edge79', 'firefox68', 'safari12'],
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
