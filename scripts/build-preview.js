// Inline the PWA into one self-contained preview page that runs in DEMO mode (no server).
const fs = require('fs'), path = require('path');
// usage: node scripts/build-preview.js [outFile]
const root = path.join(__dirname, '..'), out = process.argv[2] || path.join(root, 'preview', 'index.html');
const s = require(path.join(root, 'seed.js'));
const seed = { settings: s.settings, items: s.items };
const css = fs.readFileSync(path.join(root, 'public/style.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'public/app.js'), 'utf8');
const icon = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'public/icons/apple-touch-icon.png')).toString('base64');
const html = `<!DOCTYPE html>
<html lang="zh"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1">
<title>Vietnam Trip Preview</title>
<meta name="claude:search" content="A phone-sized trip planner app preview for a group of five friends travelling to Vietnam. People switch between tabs for a day-by-day itinerary, shared expenses with automatic settle-up in ringgit and dong, a list of places to visit with map links, and a packing checklist. Red header and bottom tab bar, bilingual Chinese and English. Similar to Splitwise plus a travel itinerary app."><meta name="theme-color" content="#c8102e">
<link rel="icon" href="${icon}"><style>${css}</style></head>
<body><div id="app"></div>
<script>window.DEMO = true; window.DEMO_SEED = ${JSON.stringify(seed).replace(/</g, '\\u003c')};</script>
<script>${js.replace(/<\/script/gi, '<\\/script')}</script>
</body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(1) + ' KB');
