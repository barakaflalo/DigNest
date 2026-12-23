/* ── AppNest · Cloudflare Pages fix (Oct 2026) ──
Cloudflare redirects *.html to clean URLs (/index.html -> /). Chrome refuses a
"redirected" response that a Service Worker hands to a page load (ERR_FAILED).
This strips the redirect flag from every response the SW fetches or reads from cache. */
(function(){
var NB={101:1,204:1,205:1,304:1};
function clean(r){
if(!r||!r.redirected||NB[r.status])return r;
return r.blob().then(function(b){return new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers});});
}
var _fetch=self.fetch.bind(self);
self.fetch=function(input,init){
if(input&&typeof input==='object'&&input.mode==='navigate')input=input.url;
return _fetch(input,init).then(clean);
};
var cm=Cache.prototype.match;
Cache.prototype.match=function(){return cm.apply(this,arguments).then(clean);};
var sm=CacheStorage.prototype.match;
CacheStorage.prototype.match=function(){return sm.apply(this,arguments).then(clean);};
})();

/* DigNest service worker — cache name comes from the app version (set by build.py) */
var VERSION = 'dignest-0.6.1';
var SHELL = ['./', './manifest.json', './icon-192.png', './icon-512.png', './privacy_policy.html', './art/bag.webp', './art/bat-1.webp', './art/bat-2.webp', './art/bat-nap.webp', './art/boss1-attack.webp', './art/boss1-idle.webp', './art/boss1-stun.webp', './art/boss2-attack.webp', './art/boss2-idle.webp', './art/boss2-stun.webp', './art/boss3-attack.webp', './art/boss3-idle.webp', './art/boss3-stun.webp', './art/boss4-attack.webp', './art/boss4-idle.webp', './art/boss4-stun.webp', './art/boss5-attack.webp', './art/boss5-idle.webp', './art/boss5-stun.webp', './art/cherry.webp', './art/chest.webp', './art/crawler-1.webp', './art/crawler-2.webp', './art/dart.webp', './art/digger-black-1.webp', './art/digger-black-2.webp', './art/digger-blue-1.webp', './art/digger-blue-2.webp', './art/digger-gold-1.webp', './art/digger-gold-2.webp', './art/digger-green-1.webp', './art/digger-green-2.webp', './art/digger-purple-1.webp', './art/digger-purple-2.webp', './art/digger-red-1.webp', './art/digger-red-2.webp', './art/gateway-1.webp', './art/gateway-2.webp', './art/gem-1.webp', './art/gem-2.webp', './art/gem-3.webp', './art/ghost-1.webp', './art/ghost-2.webp', './art/gold.webp', './art/head.webp', './art/ice.webp', './art/imp-1.webp', './art/imp-2.webp', './art/lava.webp', './art/mummy-1.webp', './art/mummy-2.webp', './art/mummy-nap.webp', './art/redmon-1.webp', './art/redmon-2.webp', './art/relic-01.webp', './art/relic-02.webp', './art/relic-03.webp', './art/relic-04.webp', './art/relic-05.webp', './art/relic-06.webp', './art/relic-07.webp', './art/relic-08.webp', './art/relic-09.webp', './art/relic-10.webp', './art/relic-11.webp', './art/relic-12.webp', './art/relic-13.webp', './art/relic-14.webp', './art/relic-15.webp', './art/relic-16.webp', './art/relic-17.webp', './art/relic-18.webp', './art/relic-19.webp', './art/relic-20.webp', './art/relic-21.webp', './art/relic-22.webp', './art/relic-23.webp', './art/relic-24.webp', './art/relic-25.webp', './art/relic-26.webp', './art/relic-27.webp', './art/relic-28.webp', './art/relic-29.webp', './art/relic-30.webp', './art/relic-31.webp', './art/relic-32.webp', './art/relic-33.webp', './art/relic-34.webp', './art/relic-35.webp', './art/relic-36.webp', './art/relic-37.webp', './art/relic-38.webp', './art/relic-39.webp', './art/relic-40.webp', './art/relic-41.webp', './art/relic-42.webp', './art/relic-43.webp', './art/relic-44.webp', './art/relic-45.webp', './art/rock.webp', './art/scared-1.webp', './art/scared-2.webp', './art/tnt.webp', './art/world1-cave.webp', './art/world1-earth.webp', './art/world1-sky.webp', './art/world2-cave.webp', './art/world2-earth.webp', './art/world2-sky.webp', './art/world3-cave.webp', './art/world3-earth.webp', './art/world3-sky.webp', './art/world4-cave.webp', './art/world4-earth.webp', './art/world4-sky.webp', './art/world5-cave.webp', './art/world5-earth.webp', './art/world5-sky.webp'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // network-first for the app page, cache fallback offline
    e.respondWith(fetch(req).then(function (r) {
      if (r && r.ok && (url.pathname === '/' || /\/(index\.html)?$/.test(url.pathname))) { var cp = r.clone(); caches.open(VERSION).then(function (c) { c.put('./', cp); }); }
      return r;
    }).catch(function () { return caches.match('./'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, cp); }); } return r; });
  }));
});
