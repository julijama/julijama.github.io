// The old site (until December 2026) installed a service worker from this address in its visitors'
// browsers. This one takes its place once, clears what the old one stored and removes itself, so
// returning visitors simply get the website. The new site doesn't use a service worker.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key);
      await self.registration.unregister();
    })(),
  );
});
