/* sw.js - Service Worker */

const CACHE_NAME = 'inventario-pro-v7.4-cache-v1';

// Archivos a cachear para funcionamiento Offline
const urlsToCache = [
    './',
    './index.html',
    './manifest.json',
    './css/styles.css',
    './js/state.js',
    './js/ui.js',
    './js/files.js',
    './js/logic.js',
    './js/app.js',
    './logo.png',
    // Iconos (Asegúrate de tenerlos o la app no instalará correctamente)
    './icons/icon-192.png',
    './icons/icon-512.png',
    
    // Fuentes y Librerías Externas (CDNs)
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
    'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
    'https://unpkg.com/html5-qrcode',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
    'https://cdn.jsdelivr.net/npm/interactjs/dist/interact.min.js'
];

// Evento de Instalación: Cachear activos estáticos
self.addEventListener('install', event => {
    console.log('[Service Worker] Instalando...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[Service Worker] Cacheando archivos de la app');
                return cache.addAll(urlsToCache);
            })
            .catch(err => console.error('[Service Worker] Falló el caché inicial', err))
    );
    self.skipWaiting();
});

// Evento de Activación: Limpiar cachés viejos
self.addEventListener('activate', event => {
    console.log('[Service Worker] Activando...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        console.log('[Service Worker] Borrando caché antiguo:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    return self.clients.claim();
});

// Evento Fetch: Interceptar peticiones de red
self.addEventListener('fetch', event => {
    // Estrategia: Cache First, falling back to Network
    // (Primero busca en caché, si no está, va a internet)
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response; // Retornar desde caché
                }
                
                // Si no está en caché, intentar red
                return fetch(event.request).then(networkResponse => {
                    // Opcional: Podríamos cachear dinámicamente aquí las nuevas peticiones
                    // pero para esta app, es mejor mantener el control estricto en 'urlsToCache'
                    return networkResponse;
                }).catch(() => {
                    // Si falla la red y no está en caché (Offline total)
                    // Aquí podrías retornar una página de "Estás offline" si fuera una web normal
                    console.log('[Service Worker] Fetch fallido (Offline): ', event.request.url);
                });
            })
    );
});