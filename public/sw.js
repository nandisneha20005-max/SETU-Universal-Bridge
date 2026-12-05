const CACHE_VERSION = "v1";
const SHELL_CACHE = `setu-shell-${CACHE_VERSION}`;
const PAGE_CACHE = `setu-pages-${CACHE_VERSION}`;
const STATIC_CACHE = `setu-static-${CACHE_VERSION}`;
const NETWORK_STATE_CACHE = `setu-state-${CACHE_VERSION}`;
const NETWORK_STATE_URL = new URL("/__setu_network_state__", self.location.origin).href;
const OFFLINE_URL = "/offline.html";
const PRECACHE_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
];
const PRECACHE_PAGES = ["/", "/emergency"];
const ALLOWED_PAGES = new Set(PRECACHE_PAGES);
const STATIC_ASSETS = new Set([
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
]);

async function cachePageAndAssets(path) {
  const response = await fetch(new Request(path, { cache: "reload" }));
  if (!response.ok || response.type !== "basic") {
    throw new Error(`Failed to precache app page: ${path}`);
  }

  const pageCache = await caches.open(PAGE_CACHE);
  await pageCache.put(path, response.clone());

  const html = await response.text();
  const referencedAssets = [
    ...html.matchAll(/(?:src|href)=["']([^"']*\/_next\/static\/[^"']+)["']/g),
  ]
    .map((match) => new URL(match[1], self.location.origin))
    .filter((assetUrl) => assetUrl.origin === self.location.origin)
    .map((assetUrl) => `${assetUrl.pathname}${assetUrl.search}`);
  const uniqueAssets = [...new Set(referencedAssets)];
  const staticCache = await caches.open(STATIC_CACHE);

  await Promise.all(
    uniqueAssets.map(async (assetPath) => {
      const assetResponse = await fetch(assetPath);
      if (assetResponse.ok && assetResponse.type === "basic") {
        await staticCache.put(assetPath, assetResponse);
      }
    })
  );
}

async function setNetworkState(state) {
  const cache = await caches.open(NETWORK_STATE_CACHE);
  await cache.put(
    NETWORK_STATE_URL,
    new Response(state, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
  );
}

async function getNetworkState() {
  const cache = await caches.open(NETWORK_STATE_CACHE);
  const response = await cache.match(NETWORK_STATE_URL);
  return response ? response.text() : "unknown";
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      await Promise.all(
        PRECACHE_ASSETS.map(async (path) => {
          const response = await fetch(new Request(path, { cache: "reload" }));
          if (!response.ok || response.type !== "basic") {
            throw new Error(`Failed to precache app asset: ${path}`);
          }
          await shellCache.put(path, response);
        })
      );
      await Promise.all(PRECACHE_PAGES.map(cachePageAndAssets));
      await setNetworkState("online");
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const activeCaches = new Set([SHELL_CACHE, PAGE_CACHE, STATIC_CACHE, NETWORK_STATE_CACHE]);
      const existingCaches = await caches.keys();
      await Promise.all(
        existingCaches
          .filter((name) => name.startsWith("setu-") && !activeCaches.has(name))
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

async function networkFirstNavigation(request, path, event) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const pageCache = await caches.open(PAGE_CACHE);
      event.waitUntil(
        pageCache.put(path, response.clone()).catch((error) => {
          console.warn("SETU could not cache this offline page", error);
        })
      );
      await setNetworkState("online").catch((error) => {
        console.warn("SETU could not update network status", error);
      });
      return response;
    }
    const cachedPage = await (await caches.open(PAGE_CACHE)).match(path);
    return cachedPage || response;
  } catch {
    await setNetworkState("offline").catch((error) => {
      console.warn("SETU could not update network status", error);
    });
    const cachedPage = await (await caches.open(PAGE_CACHE)).match(path);
    if (cachedPage) return cachedPage;
    const offlineFallback = await (await caches.open(SHELL_CACHE)).match(OFFLINE_URL);
    return (
      offlineFallback ||
      new Response("Offline. Contact your local emergency service if you need urgent help.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      })
    );
  }
}

async function cacheFirstStaticAsset(request, event) {
  const staticCache = await caches.open(STATIC_CACHE);
  const cachedAsset = await staticCache.match(request);
  if (cachedAsset) return cachedAsset;

  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      event.waitUntil(
        staticCache.put(request, response.clone()).catch((error) => {
          console.warn("SETU could not cache a static asset", error);
        })
      );
    }
    return response;
  } catch {
    event.waitUntil(
      setNetworkState("offline").catch((error) => {
        console.warn("SETU could not update network status", error);
      })
    );
    return Response.error();
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type !== "SETU_GET_NETWORK_STATUS" || !event.ports[0]) return;
  event.waitUntil(
    getNetworkState().then((state) => {
      event.ports[0].postMessage({ type: "SETU_NETWORK_STATUS", state });
    })
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (
    requestUrl.origin !== self.location.origin ||
    requestUrl.pathname === "/api" ||
    requestUrl.pathname.startsWith("/api/")
  ) {
    return;
  }

  if (
    request.mode === "navigate" &&
    ALLOWED_PAGES.has(requestUrl.pathname) &&
    requestUrl.search === ""
  ) {
    event.respondWith(networkFirstNavigation(request, requestUrl.pathname, event));
    return;
  }

  const isNextStaticAsset = requestUrl.pathname.startsWith("/_next/static/");
  if (isNextStaticAsset || STATIC_ASSETS.has(requestUrl.pathname)) {
    event.respondWith(cacheFirstStaticAsset(request, event));
  }
});
