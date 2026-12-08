/* ==========================================================================
   Dạ Khúc Piano — Service Worker v10 (Cô Finney + Hiệu ứng khen thưởng tiếng Anh)
   ========================================================================== */

const CACHE_NAME = "da-khuc-piano-v11";
const APP_SHELL_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/finney-teacher.png",
  "./icons/finney-clap.png",
  "./icons/finney-think.png",
  "./icons/finney-celebrate.png",
  "./audio/voice/cue_c.mp3",
  "./audio/voice/cue_d.mp3",
  "./audio/voice/cue_e.mp3",
  "./audio/voice/cue_f.mp3",
  "./audio/voice/cue_g.mp3",
  "./audio/voice/cue_black.mp3",
  "./audio/voice/cue_wrong.mp3",
  "./audio/voice/cue_win.mp3",
  "./audio/voice/praise_1.mp3",
  "./audio/voice/praise_2.mp3",
  "./audio/voice/praise_3.mp3"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request).then(function (response) {
      if (response && response.status === 200 && response.type === "basic") {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, clone);
        });
      }
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || caches.match("./index.html");
      });
    })
  );
});
