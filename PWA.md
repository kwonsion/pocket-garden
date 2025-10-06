# PWA Guide

## Install
1. Build & preview: `npm run build && npm run preview`
2. Chrome > DevTools > Application > Manifest: fields + icons valid
3. Address bar "Install app" or custom Install button → click

## Offline Test
- DevTools > Network → Offline
- Refresh: `/onboarding`, `/garden`, `/embed` should load

## Update Service Worker
- Bump cache version (e.g., `pg-v2`)
- In `public/sw.js`: `self.skipWaiting()` on install, `clients.claim()` on activate
- DevTools > Application > Service Workers → Update/Unregister as needed

## Clear Cache
- DevTools > Application > Clear storage → Clear site data

## Common Pitfalls
- Manifest not found → link href, path, MIME (`application/manifest+json`)
- HTTPS required → localhost or deployed HTTPS
- Route 404 on hard refresh → fetch handler `Request.mode === "navigate"` fallback to `/index.html`
- Stale assets → bump cache name

## Acceptance Checklist
- Lighthouse PWA Installable ✅
- Icons 192/512 show ✅
- Offline render for 3 routes ✅
- Install button shows → installs → hides ✅
- i18n persists across reload and offline ✅
