'use strict';
const CACHE='samawat-optical-v1-20261217-a';
const FILES=['./','./index.html','./style.css','./app.js','./astronomy.js','./optics.js','./ephemeris.js','./cities.js','./board-data.js','./vendor/cv.js','./vendor/aruco.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./Kalibrasi_Gnomon_A4.pdf','./Kalibrasi_Gnomon_A4.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('samawat-optical-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error())));});
