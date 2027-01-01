import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Lightweight polyfills for full compatibility with Windows 7 / older Chrome, Edge, Firefox & Safari
if (typeof Object !== 'undefined' && typeof (Object as any).hasOwn !== 'function') {
  (Object as any).hasOwn = function (obj: object, prop: PropertyKey) {
    return Object.prototype.hasOwnProperty.call(obj, prop);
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
if (typeof String !== 'undefined' && typeof (String.prototype as any).replaceAll !== 'function') {
  (String.prototype as any).replaceAll = function (search: string | RegExp, replacement: any) {
    if (search instanceof RegExp) {
      if (!search.global) throw new TypeError('replaceAll must be called with a global RegExp');
      return this.replace(search, replacement);
    }
    return this.split(search).join(typeof replacement === 'function' ? replacement(search) : replacement);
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

try {
  registerSW({
    immediate: true,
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
