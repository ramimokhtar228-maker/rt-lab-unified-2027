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
    "revision": "64cafd380b4f74caf672fbd2796a5891"
  }, {
    "url": "pwa-512x512.png",
    "revision": "36ba27a60b26a77c4fb6c63f10f777d2"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7931a53f004ca9ee1fa04138684e3c20"
  }, {
    "url": "index.html",
    "revision": "233147b837d4fe65a01c9fe23fc098a7"
  }, {
    "url": "icon.svg",
    "revision": "1cf3b51dec7aa74d492391033a9c44a4"
  }, {
    "url": "favicon.ico",
    "revision": "f3b8cdb3e744205012f2e1171f35632c"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "3fead7557c9f51288ddbecc28d885afc"
  }, {
    "url": "404.html",
    "revision": "a7087ef8267aec617b2f0a8d284e94f2"
  }, {
    "url": "signatures/rehab-ali.png",
    "revision": "d2be86fc6d249fdbd4931bd384be3241"
  }, {
    "url": "signatures/rami-mokhtar.png",
    "revision": "53b925cbb67ed415e3ecbf150c0bfcb8"
  }, {
    "url": "signatures/ahmed-zaytoun.png",
    "revision": "8ee6f06049028e326eef808f2ea4b7c7"
  }, {
    "url": "assets/workbox-window.prod.es5-zd_v-k4h.js",
    "revision": null
  }, {
    "url": "assets/purify.es-DAg-vCIN.js",
    "revision": null
  }, {
    "url": "assets/jspdf.es.min-C_jsQGkC.js",
    "revision": null
  }, {
    "url": "assets/index.es-Dj6yYkd4.js",
    "revision": null
  }, {
    "url": "assets/index-wVa2cRns.js",
    "revision": null
  }, {
    "url": "assets/index-0uM--1Mr.css",
    "revision": null
  }, {
    "url": "assets/html2canvas-D9zwQZVJ.js",
    "revision": null
  }, {
    "url": "assets/__vite-browser-external-FM5VRh1q.js",
    "revision": null
  }, {
    "url": "assets/aistudio/image_7ebc8c58.png",
    "revision": null
  }, {
    "url": "assets/aistudio/image_12298761.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "3fead7557c9f51288ddbecc28d885afc"
  }, {
    "url": "favicon.ico",
    "revision": "f3b8cdb3e744205012f2e1171f35632c"
  }, {
    "url": "icon.svg",
    "revision": "1cf3b51dec7aa74d492391033a9c44a4"
  }, {
    "url": "pwa-192x192.png",
    "revision": "7931a53f004ca9ee1fa04138684e3c20"
  }, {
    "url": "pwa-512x512.png",
    "revision": "36ba27a60b26a77c4fb6c63f10f777d2"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "64cafd380b4f74caf672fbd2796a5891"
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
