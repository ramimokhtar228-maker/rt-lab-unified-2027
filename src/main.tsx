import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Comprehensive lightweight polyfills for Windows 7 (Chrome 70-109, Edge 79-109, Firefox 68-115 ESR)
(function applyWin7Polyfills() {
  if (typeof globalThis === 'undefined' && typeof window !== 'undefined') {
    (window as any).globalThis = window;
  }
  if (typeof window !== 'undefined' && typeof (window as any).queueMicrotask !== 'function') {
    (window as any).queueMicrotask = function (cb: () => void) {
      Promise.resolve().then(cb).catch(function (err) {
        setTimeout(function () { throw err; }, 0);
      });
    };
  }
  if (typeof Object !== 'undefined' && typeof (Object as any).hasOwn !== 'function') {
    (Object as any).hasOwn = function (obj: object, prop: PropertyKey) {
      return Object.prototype.hasOwnProperty.call(obj, prop);
    };
  }
  if (typeof Object !== 'undefined' && typeof (Object as any).fromEntries !== 'function') {
    (Object as any).fromEntries = function (entries: Iterable<[PropertyKey, any]>) {
      const obj: Record<PropertyKey, any> = {};
      for (const pair of entries as any) {
        if (pair && pair.length >= 2) obj[pair[0]] = pair[1];
      }
      return obj;
    };
  }
  if (typeof Array !== 'undefined' && typeof (Array.prototype as any).at !== 'function') {
    (Array.prototype as any).at = function (index: number) {
      const n = Math.trunc(index) || 0;
      const k = n >= 0 ? n : this.length + n;
      if (k < 0 || k >= this.length) return undefined;
      return this[k];
    };
  }
  if (typeof Array !== 'undefined' && typeof (Array.prototype as any).flat !== 'function') {
    (Array.prototype as any).flat = function (depth?: number) {
      const d = depth === undefined ? 1 : Math.floor(Number(depth)) || 0;
      const flatten = (arr: any[], lvl: number): any[] => {
        const res: any[] = [];
        for (let i = 0; i < arr.length; i++) {
          if (!(i in arr)) continue;
          const v = arr[i];
          if (Array.isArray(v) && lvl > 0) {
            res.push(...flatten(v, lvl - 1));
          } else {
            res.push(v);
          }
        }
        return res;
      };
      return flatten(this, d);
    };
  }
  if (typeof Array !== 'undefined' && typeof (Array.prototype as any).flatMap !== 'function') {
    (Array.prototype as any).flatMap = function (callback: any, thisArg?: any) {
      return (this.map(callback, thisArg) as any).flat(1);
    };
  }
  if (typeof String !== 'undefined' && typeof (String.prototype as any).replaceAll !== 'function') {
    (String.prototype as any).replaceAll = function (search: string | RegExp, replacement: any) {
      if (search instanceof RegExp) {
        if (!search.global) throw new TypeError('replaceAll must be called with a global RegExp');
        return this.replace(search, replacement);
      }
      return this.split(search).join(typeof replacement === 'function' ? replacement(search) : replacement);
    };
  }
  if (typeof String !== 'undefined' && typeof (String.prototype as any).trimStart !== 'function') {
    (String.prototype as any).trimStart = function () {
      return this.replace(/^\s+/, '');
    };
  }
  if (typeof String !== 'undefined' && typeof (String.prototype as any).trimEnd !== 'function') {
    (String.prototype as any).trimEnd = function () {
      return this.replace(/\s+$/, '');
    };
  }
  if (typeof Promise !== 'undefined' && typeof (Promise as any).allSettled !== 'function') {
    (Promise as any).allSettled = function (promises: Iterable<any>) {
      return Promise.all(
        Array.from(promises).map(function (p) {
          return Promise.resolve(p).then(
            function (value) { return { status: 'fulfilled', value }; },
            function (reason) { return { status: 'rejected', reason }; }
          );
        })
      );
    };
  }
  if (typeof globalThis !== 'undefined' && typeof (globalThis as any).structuredClone !== 'function') {
    (globalThis as any).structuredClone = function (value: any) {
      return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
    };
  }
  if (typeof crypto !== 'undefined' && typeof (crypto as any).randomUUID !== 'function') {
    (crypto as any).randomUUID = function () {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    };
  }
})();

try {
  registerSW({
    immediate: true,
    onOfflineReady() {
      try { localStorage.setItem('rt_lab_offline_ready', '1'); } catch (_e) {}
    },
    onRegisteredSW(_swUrl, registration) {
      if (registration && typeof registration.update === 'function') {
        try {
          Promise.resolve(registration.update()).catch(() => {});
        } catch (_err) {
          // Ignore update errors on offline/legacy browsers
        }
      }
    },
    onRegisterError(error) {
      console.warn('PWA service worker registration note:', error);
    }
  });
} catch (err) {
  console.warn('PWA SW skipped on legacy browser:', err);
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
