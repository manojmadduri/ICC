# ICC Portal PWA

This app is a Progressive Web App (PWA) with install support, offline capability, and fast repeat loads.

What’s cached (and how)
- App shell: index.html, offline.html, manifest, core icons
  - Strategy: pre-cached on install
- Static assets (js/css/fonts)
  - Strategy: stale-while-revalidate (fast loads, refreshes in background)
- API GET reads (same-origin /api, Supabase REST)
  - Strategy: stale-while-revalidate (no caching of auth/session endpoints)
- Images
  - Strategy: cache-first with a soft cap of 100 entries and 7-day practical behavior
- Navigations when offline
  - Strategy: serve offline.html fallback

Not cached
- Auth-sensitive endpoints (URLs containing "/auth", "token", "session")
- Non-GET API calls (mutations)

Forcing an update
- When a new version is available, a toast appears: “New version ready”.
- Click Refresh to update. It triggers skipWaiting and reloads the page.
- To force manually: hard refresh or clear site data.

Install flow
- Desktop/Mobile: You’ll see an “Install App” item in the profile menu when eligible.
- We track acceptance/dismiss via simple toasts.

Offline behavior
- When offline: you’ll see a toast and the app switches to read-only expectations.
- If a route isn’t cached, offline.html is shown for navigations.

Notes
- Service Worker is not registered on /auth pages.
- Files live in public/: manifest.webmanifest, service-worker.js, offline.html, icons/.
- Serve the app over HTTPS for the SW to work (localhost also works).
