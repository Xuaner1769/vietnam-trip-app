# Vietnam Trip App 越南旅行 App — project notes for Claude

## What this is
A PWA (web app added to iPhone home screen) for **5 friends' Vietnam trip, 16–25 Dec 2026**
(KL → Ho Chi Minh City 17th → Phu Quoc 19th → HCMC 22nd → fly home 24th). Itinerary + places come from the group Google Sheet "Vietnam Trip.xlsx" (tab Flow v2).
Owner / admin: Xuan Er (GitHub Xuaner1769). All 5 use **iPhone** → PWA chosen over native app
(no Mac / Apple Developer account; free Xcode installs expire after 7 days).

Owner prefers: explanations in **Chinese (中文) with English terms**, tables, plan first then build
("先给方案，别直接改"). Owner works mostly from phone; not available 16–25 Dec.

## Stack
- `server.js` — Node + Express 5, Postgres (`pg`). No `DATABASE_URL` → in-memory `pg-mem` for local dev.
- `seed.js` — itinerary (16–24 Dec, HCMC + Phu Quoc), 83 places, packing checklist. Inserted only when DB is empty. Untimed itinerary rows carry `sortTime` to keep sheet order.
- `public/` — vanilla JS PWA, no build step: `index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `icons/`.
- Run locally: `npm install` then `npm start` → http://localhost:3000
- Local (no `DATABASE_URL`) = test mode: 5 test members (`test1`..`test5` / `test123`) are seeded and the app auto-logs in; a 🧪 bar switches member (`/api/dev/*`, only when no DATABASE_URL). `NO_TEST_USERS=1` skips them to try the real first-sign-up flow.

## Features (done + tested)
| Tab | What |
|---|---|
| 🗓️ Plan 行程 | day-by-day itinerary, add/edit/delete |
| 💰 Money 分账 | expenses in VND/MYR with category + receipt photo; split equal or "各点各的" claim mode (each person claims own amount via split-screen calculator; shared dishes split equally; tax/service scaled proportionally); 今晚结算 with VND+MYR; payments: receiver's "收到了" = confirmed, payer's "我还了" = pending until receiver confirms; 🙋 我的花费 (my share by day/category) + private expenses only owner can see (filtered server-side) |
| 📍 Places 地点 | city filter, Google Maps link, "visited" toggle |
| ✅ Checklist 清单 | per-person ticks for "everyone" items, or assigned to one person |
| ⚙️ Settings | my name, trip name, rate, language 中/EN, change password, log out |

- Sync: client polls `/api/rev` every 15s; `/api/state` returns everything.
- Bilingual UI: `I18N.zh` / `I18N.en` in `app.js`. Dark mode via `prefers-color-scheme`.
- Delete uses two-tap confirm (no `confirm()`).

## Auth (decided by owner — don't change without asking)
- Open registration via shared link: **username** (2–20 letters/numbers/中文, case-insensitive, stored lowercase) + password (6+). No email at all (owner decided 13 Dec 2026), no invite code. Display name = username at first, changeable in Settings.
- **First person to register = admin 👑.** Member cap `maxMembers` (default 5), admin can change.
- Stays logged in: session token in localStorage (`token`), `Authorization: Bearer`.
- Passwords hashed with Node `crypto.scrypt`. Login lockout: 8 wrong tries → 10 min.
- **Forgot password = admin resets** (Settings → member → 重设密码 → temp password `trip-123456`);
  user must set a new password after logging in (`must_change`). No email anywhere
  (Render free tier blocks SMTP; Brevo HTTP API was considered and rejected).
- Admin only: see usernames, reset passwords, remove members, export backup.
- Member ids are `u<userId>`; expenses/checklists store these ids.

## Backup
Admin Settings → 备份资料: full JSON + expenses CSV (UTF-8 BOM for Excel). Owner wants data **kept**:
remind them to export before the free Render Postgres expires (~30 days after creation).

## Deploy plan (NOT done yet)
1. GitHub repo `Xuaner1769/vietnam-trip-app` (public) — not created yet.
2. Render (workspace `tea-dabq8artqb8s73d7unig`, account already connected): free Postgres + free web service
   (region singapore), build `npm install`, start `npm start`, env `DATABASE_URL`.
3. Free web service sleeps after idle → ~1 min wake; PWA shell is cached by `sw.js`.
4. Tell users: Add to Home Screen FIRST, then register inside the home-screen app (iOS keeps its storage separate from Safari).
Owner wants: push to GitHub only after approving; batch small changes before pushing (each push redeploys).

## Preview
A demo build (`window.DEMO = true`, data in localStorage, no server) is published as a Claude artifact
"Vietnam Trip Preview". Built by inlining `public/` + seed into one HTML (`node scripts/build-preview.js` → `preview/index.html`, gitignored).

## Open questions
- Add 25 Dec to itinerary if needed. 16 Dec JB→KL row kept from old notes, not in sheet.
