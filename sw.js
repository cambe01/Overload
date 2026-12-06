// PURPOSE: offline cache, so the app works with no connection after the first load.
// IN: every request the app makes   OUT: a response from the internet or from the phone's cache
// SIDE EFFECTS: stores copies of the app files on the phone.
// NOTE: this only caches the app's FILES. Your workout data lives separately (localStorage) and is never touched here.
// Bump CACHE when you change any file so phones throw away the old copies.
const CACHE = 'overload-v6';                                             // name of this version's cache (v6 = colour themes + macros tab)
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png']; // the app's files
const NET_WAIT_MS = 3000;                                                // how long to wait for the internet before using the cached page (3s = gym wifi is often slow)

self.addEventListener('install', e => {                                  // when a new version of this file is installed...
  e.waitUntil(caches.open(CACHE).then(c =>                               // ...open this version's cache and...
    c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));       // ...download fresh copies of every file (skip the browser's own cache)
  self.skipWaiting();                                                    // take over straight away instead of waiting for the app to close
});                                                                      // end of install

self.addEventListener('activate', e => {                                 // when this version becomes the active one...
  e.waitUntil(caches.keys().then(keys => Promise.all(                    // ...list every cache on the phone and...
    keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));         // ...delete the ones from older versions
  self.clients.claim();                                                  // start handling the already-open app
});                                                                      // end of activate

self.addEventListener('fetch', e => {                                    // every time the app asks for a file...
  const req = e.request;                                                 // the request being made
  if (req.method !== 'GET') return;                                      // only handle plain downloads
  if (req.mode === 'navigate') {                                         // if it's opening the app page itself: try the internet first, so updates show at once
    const fromNet = fetch(req).then(res => {                             // ask the internet for the page
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); } // got it: keep a copy for offline use
      return res;                                                        // and use it
    });                                                                  // end of internet request
    const fallback = () => caches.match('./index.html');                 // the offline copy of the page
    const slow = new Promise(r => setTimeout(r, NET_WAIT_MS)).then(fallback).then(hit => hit || fromNet); // after 3s, use the cached page if there is one
    e.respondWith(Promise.race([fromNet.catch(fallback), slow]));        // whichever comes first: the internet (or cache if offline), or the 3s timeout
    return;                                                              // done with page requests
  }                                                                      // end of page handling
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req))); // everything else (icons etc.): cache first, internet if not cached
});                                                                      // end of fetch
