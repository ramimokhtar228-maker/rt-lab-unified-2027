/**
 * Direct in-app printing engine for Windows 7 / Chrome 109 / Edge 109 / Firefox 115 ESR
 * and standalone PWA / --app desktop windows.
 * Prints A4 reports, patient sheets, invoices, and loyalty cards straight from the
 * current window using an off-screen rendered A4 iframe (no popup blocker or extra tab).
 */
export function printHtmlDirectly(rawHtml: string, documentTitle?: string): void {
  // Remove any inline auto-print timers so the print dialog only opens ONCE.
  const sanitizedHtml = rawHtml
    .replace(/setTimeout\s*\(\s*function\s*\(\s*\)\s*\{[^}]*window\.print\s*\(\s*\)[^}]*\}\s*,\s*\d+\s*\)\s*;?/gi, '')
    .replace(/window\.addEventListener\s*\(\s*['"]load['"]\s*,\s*function\s*\(\s*\)\s*\{\s*\}\s*\)\s*;?/gi, '');

  try {
    const existing = document.getElementById('rt-direct-print-frame');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'rt-direct-print-frame';
    iframe.setAttribute('aria-hidden', 'true');
    // Real A4 dimensions off-screen (NOT display:none / visibility:hidden / 0x0)
    // so Windows 7 Chrome 109 always renders logos, signatures, charts, and Arabic text cleanly.
    iframe.style.position = 'fixed';
    iframe.style.left = '-10000px';
    iframe.style.top = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.border = '0';
    iframe.style.opacity = '0.01';
    iframe.style.pointerEvents = 'none';
    iframe.style.background = '#ffffff';
    iframe.style.zIndex = '-1';
    document.body.appendChild(iframe);

    const win = iframe.contentWindow;
    const doc = win ? win.document : iframe.contentDocument;
    if (!doc || !win) {
      iframe.remove();
      window.print();
      return;
    }

    doc.open();
    doc.write(sanitizedHtml);
    doc.close();

    if (documentTitle) {
      try {
        doc.title = documentTitle;
      } catch (_e) {}
    }

    let printed = false;
    let cleaned = false;
    const prevTitle = document.title;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      try {
        document.title = prevTitle;
        window.removeEventListener('afterprint', cleanup);
        win.removeEventListener('afterprint', cleanup);
      } catch (_e) {}
      try {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      } catch (_e) {}
    };

    const waitForAssets = (): Promise<void> => {
      const promises: Promise<void>[] = [];

      // Wait for fonts (max 800ms so offline printing never hangs)
      try {
        const fontsReady = (doc as any).fonts && (doc as any).fonts.ready;
        if (fontsReady && typeof fontsReady.then === 'function') {
          promises.push(
            new Promise<void>((resolve) => {
              const t = setTimeout(resolve, 800);
              fontsReady.then(() => { clearTimeout(t); resolve(); }).catch(() => { clearTimeout(t); resolve(); });
            })
          );
        }
      } catch (_e) {}

      // Wait for images / signatures / logos (max 1500ms)
      try {
        const imgs = Array.prototype.slice.call(doc.querySelectorAll('img')) as HTMLImageElement[];
        imgs.forEach((img) => {
          if (img.complete) return;
          promises.push(
            new Promise<void>((resolve) => {
              const t = setTimeout(resolve, 1500);
              img.addEventListener('load', () => { clearTimeout(t); resolve(); }, { once: true });
              img.addEventListener('error', () => { clearTimeout(t); resolve(); }, { once: true });
            })
          );
        });
      } catch (_e) {}

      if (promises.length === 0) return Promise.resolve();
      return Promise.all(promises).then(() => undefined);
    };

    const triggerPrint = () => {
      if (printed) return;
      printed = true;

      waitForAssets().then(() => {
        try {
          if (typeof (win as any).fitRtPagesToA4 === 'function') {
            (win as any).fitRtPagesToA4();
          }
        } catch (_e) {}

        setTimeout(() => {
          try {
            if (documentTitle) document.title = documentTitle;
            window.addEventListener('afterprint', cleanup);
            win.addEventListener('afterprint', cleanup);
            win.focus();
            win.print();
          } catch (_e) {
            try { window.print(); } catch (_e2) {}
          } finally {
            // Keep iframe alive long enough for slow Windows 7 print spoolers
            setTimeout(cleanup, 60000);
          }
        }, 120);
      });
    };

    iframe.onload = () => setTimeout(triggerPrint, 120);
    setTimeout(triggerPrint, 1200);
  } catch (_err) {
    try { window.print(); } catch (_e2) {}
  }
}
