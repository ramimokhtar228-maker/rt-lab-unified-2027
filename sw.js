/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-43e44e5a'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "21e6b4b39b9efed6ecdbae99a7e77d02"
  }, {
    "url": "pwa-512x512.png",
    "revision": "a61e0bd280ae2002df6322274b931b4e"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e3b6c443205068af9f83c2936fe33038"
  }, {
    "url": "index.html",
    "revision": "ad20f1459dd8fce23d7cc894007e1f73"
  }, {
    "url": "icon.svg",
    "revision": "1cf3b51dec7aa74d492391033a9c44a4"
  }, {
    "url": "favicon.ico",
    "revision": "f3b8cdb3e744205012f2e1171f35632c"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "d4dcafb32910c53734f7b50e8d58ae1a"
  }, {
    "url": "404.html",
    "revision": "a7087ef8267aec617b2f0a8d284e94f2"
  }, {
    "url": "signatures/rehab-ali.png",
    "revision": "ed96a6cc67cf661114dac00e6098411e"
  }, {
    "url": "signatures/rami-mokhtar.png",
    "revision": "6844f8b1fd85b8b9121dd9ae9036f763"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/purify.es-BE41VYJF.js",
    "revision": null
  }, {
    "url": "assets/jspdf.es.min-BMOX5bMw.js",
    "revision": null
  }, {
    "url": "assets/index.es-COz6Gzcr.js",
    "revision": null
  }, {
    "url": "assets/index-N2grogUi.css",
    "revision": null
  }, {
    "url": "assets/index-ChEj9NOo.js",
    "revision": null
  }, {
    "url": "assets/html2canvas-B4ZKqdxr.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external-CRlldEcw.js",
    "revision": null
  }, {
    "url": "assets/aistudio/image_7ebc8c58.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_12298761.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "d4dcafb32910c53734f7b50e8d58ae1a"
  }, {
    "url": "favicon.ico",
    "revision": "f3b8cdb3e744205012f2e1171f35632c"
  }, {
    "url": "icon.svg",
    "revision": "1cf3b51dec7aa74d492391033a9c44a4"
  }, {
    "url": "pwa-192x192.png",
    "revision": "e3b6c443205068af9f83c2936fe33038"
  }, {
    "url": "pwa-512x512.png",
    "revision": "a61e0bd280ae2002df6322274b931b4e"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "21e6b4b39b9efed6ecdbae99a7e77d02"
  }, {
    "url": "manifest.webmanifest",
    "revision": "a08a1efb8f486b3b42d1d3edcb26edea"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/rt-database-sync\.json/, /rt-cases-sync\.json/]
  }));
  workbox.registerRoute(/rt-(database|cases)-sync\.json/i, new workbox.NetworkOnly(), 'GET');
  workbox.registerRoute(/^https:\/\/(api\.github\.com|raw\.githubusercontent\.com)\/.*/i, new workbox.NetworkOnly(), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
