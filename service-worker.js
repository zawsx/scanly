importScripts('https://storage.googleapis.com/workbox-cdn/releases/7.4.0/workbox-sw.js');
workbox.core.skipWaiting();
workbox.core.clientsClaim();
if (workbox) {console.log('Workbox loaded successfully');
    workbox.precaching.precacheAndRoute([ { url: '/index.htm', revision: '3' }, { url: '/style.css', revision: '11' },   { url: '/js/app.js', revision: '7' }, { url: '/images/HFlogo.png', revision: '3' },
    { url: '/manifest.json', revision: '5' },  { url: '/offline.htm', revision: '1' },  ]);
    // Cache API requests 
    workbox.routing.registerRoute( ({ url }) => url.origin === 'https://api.openweathermap.org',
    new workbox.strategies.NetworkFirst({ cacheName: 'weather-api-cache',  plugins: [ new workbox.expiration.ExpirationPlugin({ maxAgeSeconds: 24 * 60 * 60, maxEntries: 10, }), ], })
    );

    // Cache images
    workbox.routing.registerRoute( ({ request }) => request.destination === 'image',
    new workbox.strategies.StaleWhileRevalidate({ cacheName: 'image-cache',  })
    );

    // Serve Cached Resources 
    workbox.routing.registerRoute( ({url}) => url.origin === self.location.origin,  
    new workbox.strategies.CacheFirst({cacheName: 'static-cache', plugins: [new workbox.expiration.ExpirationPlugin({ maxAgeSeconds: 7 * 24 * 60 * 60,  }), ], }) // Cache static resources for 7 days
    );

    // Serve HTML pages with Network First and offline fallback
    workbox.routing.registerRoute(
    ({ request }) => request.mode === 'navigate',
    async ({ event }) => {
            try {
                const response = await workbox.strategies.networkFirst({ cacheName: 'pages-cache', plugins: [new workbox.expiration.ExpirationPlugin({ maxEntries: 50,  }),  ],  }).handle({ event });
                return response || await caches.match('/offline.htm');
            } catch (error) { return await caches.match('/offline.htm');  }
        }
    );

} else {console.log('❌ Workbox failed to load'); }
// Clean up old/unused caches during activation
self.addEventListener('activate', event => {  const currentCaches = [ workbox.core.cacheNames.precache, 'weather-api-cache', 'image-cache', 'pages-cache', 'static-cache'  ];
  event.waitUntil(caches.keys().then(cacheNames => {return Promise.all( cacheNames.map(cacheName => {if (!currentCaches.includes(cacheName)) {return caches.delete(cacheName); }  })    );   })  );
});