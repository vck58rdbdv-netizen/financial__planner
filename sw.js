const CACHE_NAME = 'fa-planner-cache-v2.2';

// รายการไฟล์และ CDN ที่ต้องการโหลดเก็บไว้ในเครื่อง
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192x192.png',
  './icon-512x512.png',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.0.0',
  'https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&display=swap'
];

// ติดตั้ง Service Worker และดึงไฟล์เข้า Cache
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// ดักจับการเรียกใช้ไฟล์ (ถ้ามีเน็ตดึงจากเน็ต ถ้าไม่มีดึงจาก Cache)
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // หากพบใน Cache ให้ส่งกลับไปเลย
        if (response) {
          return response;
        }
        
        // หากไม่พบ ให้พยายามดึงจาก Network
        let fetchRequest = event.request.clone();
        
        return fetch(fetchRequest).then(
          function(response) {
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            let responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(function(cache) {
                cache.put(event.request, responseToCache);
              });
              
            return response;
          }
        ).catch(() => {
            // กรณีออฟไลน์และไม่พบไฟล์ในแคช
            console.log('Offline and resource not found in cache:', event.request.url);
        });
      })
  );
});

// เคลียร์ Cache ตัวเก่าเมื่อมีการอัปเดตเวอร์ชัน
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});