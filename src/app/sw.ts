/// <reference lib="webworker" />

import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { ExpirationPlugin, NetworkFirst, NetworkOnly, Serwist, StaleWhileRevalidate } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    // Di-inject oleh @serwist/next saat build
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: WorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  fallbacks: { entries: [{url:"/offline",matcher:({request})=>request.mode==="navigate"}] },
  runtimeCaching: [
    { matcher: ({url,request}) => url.origin===self.location.origin && (url.pathname.startsWith("/api/") || /^\/(akun|pesanan|tagihan|checkout|admin|login|otp|keranjang|dashboard|platform-admin|s|masuk)(\/|$)/.test(url.pathname) || request.headers.has("RSC")), handler: new NetworkOnly() },
    {
      matcher: ({ request,url }) => request.mode === "navigate" && url.origin===self.location.origin && (url.pathname==="/" || url.pathname==="/produk" || url.pathname==="/tentang"),
      handler: new NetworkFirst({ cacheName: "qurbi-public-pages-v2", networkTimeoutSeconds: 4 }),
    },
    // Foto hewan qurban: tampil instan dari cache, diperbarui di background.
    // Penting saat sinyal lemah di lapangan/kandang.
    {
      matcher: ({ request }) => request.destination === "image",
      handler: new StaleWhileRevalidate({
        cacheName: "livestock-images",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 120,
            maxAgeSeconds: 7 * 24 * 60 * 60,
          }),
        ],
      }),
    },

  ],
});

serwist.addEventListeners();

self.addEventListener("activate",event=>{(event as ExtendableEvent).waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k==="pages"||k==="apis"||k.startsWith("next-data")||k.startsWith("rsc")).map(k=>caches.delete(k)))));});
