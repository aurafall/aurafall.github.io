// Builds the CrazyGames version of Aurafall from the website's files: node build.mjs <repo> <out>
// The website's own files are never changed. Every edit below must match exactly once, or the build stops.
import fs from 'fs'; import path from 'path'; import { transformSync } from 'esbuild';
const [, , SRC, OUT] = process.argv, HERE = path.dirname(new URL(import.meta.url).pathname), rd = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const one = (t, a, b, f) => { const n = typeof a === 'string' ? t.split(a).length - 1 : (t.match(new RegExp(a.source, a.flags + 'g')) || []).length; if (n !== 1) throw new Error(f + ': found ' + n + ' times: ' + String(a).slice(0, 80)); return t.replace(a, typeof b === 'string' ? () => b : b); };
// not on CrazyGames: outside sign-in, the player counter and links, and Jackpot (its slot reels could break the age-12 rule)
const OUTS = ['community', 'firebase-config', 'account', 'ranks', 'sig_dance', 'film_jackpot'];
const EDIT = {
  auras_data: [[/    \{ id: 'jackpot',[\s\S]*?\] \},\n/, '']],
  aura_body: [[/ jackpot: \[/, ' _off: [']],
  save: [['raw = window.localStorage.getItem(KEY)', 'raw = window.PORTAL.store.getItem(KEY)'], ['window.localStorage.setItem(KEY, ', 'window.PORTAL.store.setItem(KEY, '], ['window.localStorage.removeItem(KEY)', 'window.PORTAL.store.removeItem(KEY)']],
  plate: [['const oddsSize = Math.max(9, ', 'const oddsSize = Math.max(11, ']], // no text under 11px
  audio: [["if (ac.state === 'suspended') ac.resume(); return;", "if (ac.state !== 'running') ac.resume(); return;"]], // iPhones call it 'interrupted'
  mobile: [["const mobile = matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;", "const mobile = window.PORTAL.mobile !== undefined ? window.PORTAL.mobile : matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches;"],
    [/const fsOK = [^\n]*\n/, 'const fsOK = false;\n'], [/const standalone = [^\n]*\n/, 'const standalone = true;\n'], [/const goFull = \(\) => \{[\s\S]*?\n  \};\n/, 'const goFull = () => {};\n']], // CrazyGames has its own fullscreen button
  main: [["const k = e.key.toLowerCase();\n    keys[k] = true;", "const k = keyOf(e);\n    keys[k] = true;"], ["window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });", "window.addEventListener('keyup', (e) => { keys[keyOf(e)] = false; });\n  function keyOf(e) { const m = /^Key([WASD])$/.exec(e.code || ''); return m ? m[1].toLowerCase() : /^[wasd]$/i.test(e.key) ? 'x' + e.key.toLowerCase() : e.key.toLowerCase(); }"],
    ["const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;", "const isTouch = window.PORTAL.mobile !== undefined ? window.PORTAL.mobile : 'ontouchstart' in window || navigator.maxTouchPoints > 0;"]],
  ui: [["setText('h-coins', A.fmt(Math.floor(st.coins)));", "{ const c = Math.floor(st.coins), u = c >= 1e9 ? 1e9 : c >= 1e6 ? 1e6 : 1e3, v = c / u, d = v < 10 ? 100 : v < 100 ? 10 : 1; setText('h-coins', A.mobile && c >= 1e5 ? Math.floor(v * d) / d + (u === 1e9 ? 'B' : u === 1e6 ? 'M' : 'K') : A.fmt(c)); }"], // six digits or more don't fit the small box on phones
    ["Progress saves to this browser automatically'", "Progress saves automatically, and to your CrazyGames account when you\\'re signed in'"], [/\n\s*'<h4>Troubleshooting<\/h4>[^\n]*/, ''], ['<span><kbd>Esc</kbd> close / skip</span>', ''],
    // no save codes here: progress goes with the player's CrazyGames account
    ['. Copy a save code to move it elsewhere.</p>', '.</p>'], ['(this browser is blocking storage, so use a save code)', '(this browser is blocking storage)'],
    ['<button class="btn" data-a="export">Copy save code</button><button class="btn" data-a="import">Load save code</button>', ''],
    ['<textarea class="code" spellcheck="false" placeholder="Save code appears here, or paste one to load."></textarea>', ''],
    ["const ta = $('.code', body), msg = ", 'const msg = '], [/ else if \(a === 'export'\) \{[\s\S]*?\} else if \(a === 'import'\) \{[\s\S]*?\} else if \(a === 'reset'\)/, " else if (a === 'reset')"]],
};
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
let html = rd('index.html'); const files = [...html.matchAll(/<script src="js\/([\w.-]+)\.js"><\/script>/g)].map((m) => m[1]).filter((f) => !OUTS.includes(f));
for (const f of OUTS) if (!html.includes('js/' + f + '.js')) throw new Error('gone from index.html: ' + f);
files.splice(files.indexOf('mobile'), 1); files.splice(files.indexOf('main'), 0, 'mobile'); // the page has loaded by the time this runs, so the phone layout must come first
let used = 0; const js = files.map((f) => { let t = rd('js/' + f + '.js'); for (const [a, b] of EDIT[f] || []) { t = one(t, a, b, f); used++; } return transformSync(t, { minify: true, target: 'es2020', legalComments: 'none' }).code; }).join('');
if (used !== Object.values(EDIT).flat().length) throw new Error('an edited file is no longer in index.html');
fs.writeFileSync(OUT + '/game.js', js);
fs.writeFileSync(OUT + '/portal.js', transformSync(fs.readFileSync(HERE + '/portal.js', 'utf8'), { minify: true, target: 'es2020' }).code);
fs.writeFileSync(OUT + '/style.css', transformSync(fs.readFileSync(HERE + '/fonts.css', 'utf8') + rd('css/style.css') + fs.readFileSync(HERE + '/portal.css', 'utf8'), { loader: 'css', minify: true, target: ['chrome100', 'safari15'] }).code);
fs.cpSync(HERE + '/fonts', OUT + '/fonts', { recursive: true }); fs.copyFileSync(SRC + '/favicon.svg', OUT + '/favicon.svg');
let body = html.slice(html.indexOf('<canvas id="world">'), html.indexOf('<div id="title">')); body = one(body, /\s*<button data-panel="ranks"[^\n]*/, '', 'index.html').replace(/<!--[\s\S]*?-->\s*/g, '');
fs.writeFileSync(OUT + '/index.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Aurafall</title>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<link rel="preload" href="game.js" as="script">
<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>
</head>
<body class="portal">
${body.trim()}
<div id="title" style="display:none"><button id="b-begin"></button></div>
<script src="portal.js"></script>
</body>
</html>
`);
const all = fs.readdirSync(OUT, { recursive: true }).filter((f) => fs.statSync(path.join(OUT, f)).isFile()), size = all.reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0);
const text = all.filter((f) => /\.(js|css|html)$/.test(f)).map((f) => fs.readFileSync(path.join(OUT, f), 'utf8')).join('\n');
console.log(files.length + ' scripts in one, ' + all.length + ' files, ' + (size / 1048576).toFixed(2) + ' MB. Outside addresses: ' + [...new Set(text.match(/https?:\/\/[\w./-]+/g))].filter((u) => !u.includes('w3.org')).join(', '));
const bad = text.match(/aurafall\.github|abacus|firebase|firestore|requestFullscreen/gi); if (bad) throw new Error('still in there: ' + [...new Set(bad)].join(', '));
// the same game as one file, for uploading from a phone: <out>_single/index.html
const ONE = OUT + '_single'; fs.rmSync(ONE, { recursive: true, force: true }); fs.mkdirSync(ONE, { recursive: true });
const o = (f) => fs.readFileSync(path.join(OUT, f), 'utf8'), b64 = (f) => fs.readFileSync(path.join(OUT, f)).toString('base64');
const css = o('style.css').replace(/url\((fonts\/[\w.-]+\.woff2)\)/g, (m, f) => 'url(data:font/woff2;base64,' + b64(f) + ')'); if (/url\(fonts/.test(css)) throw new Error('a font was left out of the single file');
for (const f of ['game.js', 'portal.js']) if (/<\/script|<!--/i.test(o(f))) throw new Error(f + ' can\'t go inside the page');
let page = o('index.html'); const put = (a, b2) => { page = one(page, a, '@@HERE@@', 'single file').split('@@HERE@@').join(b2); };
put('<link rel="icon" href="favicon.svg" type="image/svg+xml">', '<link rel="icon" href="data:image/svg+xml;base64,' + b64('favicon.svg') + '">');
put('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>'); put('<link rel="preload" href="game.js" as="script">\n', '');
put('<script src="portal.js"></script>', '<script type="text/plain" id="game-code">' + o('game.js') + '</script>\n<script>' + o('portal.js') + '</script>');
fs.writeFileSync(ONE + '/index.html', page); console.log('single file: ' + (fs.statSync(ONE + '/index.html').size / 1048576).toFixed(2) + ' MB');
