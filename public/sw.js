// Service worker: keeps a copy of the PAGE on the phone, so the app opens
// right away even while the Render server is asleep.
// (The tire lists are saved by app.js in localStorage, not here.)
//
// RULE: when you change index.html, style.css, app.js or logo.svg, bump this number.
const BOX = "tire-v2";

const FILES = ["/", "/style.css", "/app.js", "/logo.svg"];

// Only keep answers that really came from our server.js. While the server is
// waking up, Render can answer with its own "loading" page: never save that.
function isOurs(res) {
  return res.ok && !res.redirected && res.headers.get("X-Tire-App") === "1";
}

// First visit (or new box number): download fresh copies of the files
self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(BOX).then(function (box) {
      return Promise.all(FILES.map(function (file) {
        return fetch(file, { cache: "no-cache" }).then(function (res) {
          if (!isOurs(res)) throw new Error("Could not save " + file);
          return box.put(file, res);
        });
      }));
    })
  );
});

// New version takes over: throw away the old boxes
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        if (name !== BOX) return caches.delete(name);
      }));
    })
  );
});

// Show the saved copy now, and quietly get a fresh one for next time.
// Everything else (/api, /login, /logout) goes straight to the server.
self.addEventListener("fetch", function (event) {
  let url = new URL(event.request.url);

  if (event.request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;
  if (!FILES.includes(url.pathname)) return;

  let fresh = fetch(event.request).then(function (res) {
    if (!isOurs(res)) return res;
    let copy = res.clone();
    return caches.open(BOX)
      .then(function (box) { return box.put(url.pathname, copy); })
      .then(function () { return res; });
  });

  event.waitUntil(fresh.catch(function () { }));

  event.respondWith(
    caches.open(BOX)
      .then(function (box) { return box.match(url.pathname); })
      .then(function (saved) { return saved || fresh; })
  );
});
