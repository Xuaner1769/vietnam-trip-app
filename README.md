# Vietnam Trip 越南旅行 🇻🇳

A small PWA for a group trip: itinerary, split bills (VND / MYR), places with map links, and a packing checklist.
Friends open the link on iPhone, **Add to Home Screen**, then sign up with a username + password (no email needed).

一个给朋友旅行用的网页 App：行程、分账（越南盾/马币）、景点地图、打包清单。

## Run locally
```bash
npm install
npm start          # http://localhost:3000 (uses an in-memory database)
```
Set `DATABASE_URL` to use a real Postgres database.

## Stack
Node.js · Express · PostgreSQL · vanilla JS PWA (no build step)
