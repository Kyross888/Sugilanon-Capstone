// ============================================================
//  sw.js — Luna's POS Service Worker
//  Provides offline support, asset caching, and background sync
// ============================================================

const CACHE_NAME    = 'lunas-pos-v1';
const OFFLINE_PAGE  = 'offline.html';

// Assets to pre-cache on install (shell)
const SHELL_ASSETS = [
  './',
  './login.html',
  './register.html',
  './forgot_password.html',
  './dashboard.html',
  './pos_terminal.html',
  './inventory.html',
  './salesreport.html',
  './customer.html',
  './analytics.html',
  './settings.html',
  './admin.html',
  './offline.html',
  './manifest.json',
  './favicon.ico',
  './js/api.js',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png',
  // CDN assets cached on first use (not pre-cached to avoid install failures)
];

// ── INSTALL ──────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting())
      .catch(err => console.error('[SW] Install cache error:', err))
  );
});

// ── ACTIVATE ─────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// ── FETCH ────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and API calls (always go to network for API)
  if (request.method !== 'GET') return;
  if (url.pathname.includes('/api/') || url.pathname.endsWith('.php')) return;

  // Strategy: Cache First for shell, Network First for everything else
  if (SHELL_ASSETS.some(asset => url.pathname.endsWith(asset.replace('./', '')))) {
    // Cache First
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          return response;
        });
      }).catch(() => caches.match(OFFLINE_PAGE))
    );
  } else {
    // Network First with cache fallback
    event.respondWith(
      fetch(request)
        .then(response => {
          // Cache CDN fonts, scripts, CSS
          if (
            url.hostname.includes('cdnjs') ||
            url.hostname.includes('fonts.googleapis') ||
            url.hostname.includes('cdn.tailwindcss')
          ) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then(cached => cached || caches.match(OFFLINE_PAGE))
        )
    );
  }
});

// ── BACKGROUND SYNC (offline order queue) ────────────────────
self.addEventListener('sync', event => {
  if (event.tag === 'sync-orders') {
    event.waitUntil(syncPendingOrders());
  }
});

async function syncPendingOrders() {
  // Reads pending orders stored in IndexedDB and retries them
  try {
    const db = await openDB();
    const tx = db.transaction('pending_orders', 'readwrite');
    const store = tx.objectStore('pending_orders');
    const orders = await getAllFromStore(store);

    for (const order of orders) {
      try {
        const res = await fetch('./api/orders.php?action=place', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(order.payload),
        });
        const data = await res.json();
        if (data.success) {
          await deleteFromStore(db, 'pending_orders', order.id);
          console.log('[SW] Synced order:', order.id);
        }
      } catch (e) {
        console.warn('[SW] Order sync failed for:', order.id, e);
      }
    }
  } catch (e) {
    console.error('[SW] syncPendingOrders error:', e);
  }
}

// ── IndexedDB helpers ─────────────────────────────────────────
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('lunas_pos_offline', 1);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('pending_orders')) {
        db.createObjectStore('pending_orders', { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}

function getAllFromStore(store) {
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = e => resolve(e.target.result);
    req.onerror   = e => reject(e.target.error);
  });
}

function deleteFromStore(db, storeName, id) {
  return new Promise((resolve, reject) => {
    const tx    = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req   = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror   = e  => reject(e.target.error);
  });
}

// ── PUSH NOTIFICATIONS (low-stock alerts) ────────────────────
self.addEventListener('push', event => {
  if (!event.data) return;
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title || "Luna's POS Alert", {
      body:    data.body  || '',
      icon:    './icons/icon-192x192.png',
      badge:   './icons/icon-72x72.png',
      vibrate: [200, 100, 200],
      data:    { url: data.url || './dashboard.html' },
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url || './dashboard.html')
  );
});
