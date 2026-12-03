// DP-2000 Sample Player - service worker (offline support).
// Bump VERSION whenever you upload a new index.html so phones pick up the update.
const VERSION = 'dp2000-v5';

const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const CDN = [
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap'
];

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(VERSION);
        await Promise.all([...CORE, ...CDN].map((url) => cache.add(url).catch(() => {})));
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/') || req.headers.has('Authorization') || req.headers.has('apikey')) return;

    // Page loads: try the network first (so updates arrive), fall back to the saved copy when offline.
    if (req.mode === 'navigate') {
        event.respondWith((async () => {
            try {
                const net = await Promise.race([
                    fetch(req),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 3500))
                ]);
                if (net && net.ok) {
                    const cache = await caches.open(VERSION);
                    cache.put('index.html', net.clone());
                }
                return net;
            } catch (err) {
                return (await caches.match('index.html')) || (await caches.match('./')) || fetch(req);
            }
        })());
        return;
    }

    // Everything else (scripts, fonts, icons): saved copy first, then network (and save it for next time).
    event.respondWith((async () => {
        const hit = await caches.match(req);
        if (hit) return hit;
        try {
            const net = await fetch(req);
            if (net && (net.ok || net.type === 'opaque')) {
                const cache = await caches.open(VERSION);
                cache.put(req, net.clone());
            }
            return net;
        } catch (err) {
            return Response.error();
        }
    })());
});
