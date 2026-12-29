const cacheName='filesure-18'
const files=['./','./index.html','./companies.js','./app.js','./search.js','./style.css','./mark.svg','./city.svg','./geist-latin-wght-normal.woff2']
files.push('./theme.css','./preview.js','./inspect.svg','./no-results.svg','./empty-search.svg','./long-search.svg')
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
  if(!files.some(file=>new URL(file,self.location).href===event.request.url))return
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(hit=>hit||fetch(event.request)))
})
