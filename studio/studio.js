// /studio — isometric office over the real pipeline.
// Modes: "live" (events from StudioActivity, default), "replay" (today's events played back fast),
// "demo" (the original simulated office). Mounted by Components/Pages/Studio.razor.
// Looks (2026-12-16): "modern" (default) = the same office and staff drawn as smooth vector at
// high resolution (soft shading, glass doors that slide open, blinking faces); "pixel" = the
// original pixel art. The menu's Px/HD button switches (saved in localStorage 'studio.look').
import { LINES, GOSSIP, ROAST, TIME_TALK, BREAK_TALK, HANDOFF, HANDOFF_ANY, CAPTCHA_THANKS, NOCREDIT_TALK, PETS, MOODS, MILESTONES, SEASON, FUN, FREELANCER, COURIER, OPENING } from './lines.js?v=8';
// December: Santa hats + blinking lights on the office trees.
const DECEMBER = new Date().getMonth() === 11;

const W = 456, H = 260, OX = 224, OY = 26, GX = 28, GY = 27, WALLH = 14;
// SMOOTH (modern look): no snapping to the pixel grid, so people glide instead of stepping.
let SMOOTH = false;
const iso = (x, y, z = 0) => SMOOTH
  ? [OX + (x - y) * 8, OY + (x + y) * 4 - z]
  : [Math.round(OX + (x - y) * 8), Math.round(OY + (x + y) * 4 - z)];
const rnd = (a, b) => a + Math.random() * (b - a);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');

const TEMPLATE = `
<section class="st-floor" aria-label="Office floor">
  <div class="st-stage">
    <canvas class="st-office" role="img" aria-label="Isometric pixel-art office where each AI worker is one step of the Stitchify pipeline"></canvas>
    <div class="st-ov"></div>
  </div>
</section>

<div class="st-toprow">
<div class="st-brandbox">
  <h1 class="st-brand-title">Stitchify Studio</h1>
  <span class="st-note" data-id="note"></span>
</div>

<section class="st-glass st-top st-board-ov" aria-label="Today's board">
  <b class="st-clock" data-id="clock">--:--</b>
  <dl class="st-stats" data-id="stats"></dl>
</section>
</div>

<div class="st-menu" id="st-menu" style="--n:12">
  <button class="st-glass st-ibtn st-speed" data-act="look" data-id="lookBtn" data-label="Pixel look" aria-label="Switch between the modern and the pixel look" style="--i:11">Px</button>
  <button class="st-glass st-ibtn st-speed" data-act="floor" data-id="floorBtn" aria-pressed="false" data-label="Go up to the Fun Floor" aria-label="Switch floor" style="--i:10">2F</button>
  <button class="st-glass st-ibtn" data-act="chatter" data-id="chatBtn" aria-pressed="true" data-label="Office chatter" aria-label="Office chatter" style="--i:9"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2Zm-3 9H7V9h10v2Zm-4 4H7v-2h6v2Zm4-8H7V5h10v2Z"/></svg></button>
  <button class="st-glass st-ibtn" data-act="alarm" data-id="alarmBtn" aria-pressed="true" data-label="Cap's CAPTCHA alarm" aria-label="Cap's CAPTCHA alarm" style="--i:8"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2Zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2Z"/></svg></button>
  <button class="st-glass st-ibtn" data-act="breaks" data-id="breaksBtn" aria-pressed="true" data-label="Take a break" aria-label="Take a break" style="--i:7"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2Zm0 5h-2V5h2v3ZM4 19h16v2H4v-2Z"/></svg></button>
  <button class="st-glass st-ibtn" data-act="fullscreen" data-id="fsBtn" aria-pressed="false" data-label="Fullscreen" aria-label="Fullscreen" style="--i:6"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3Zm-2-4h2V7h3V5H5v5Zm12 7h-3v2h5v-5h-2v3ZM14 5v2h3v3h2V5h-5Z"/></svg></button>
  <button class="st-glass st-ibtn" data-act="boards" data-id="boardsBtn" aria-pressed="true" data-label="Boards" aria-label="Boards" style="--i:5"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z"/></svg></button>
  <button class="st-glass st-ibtn st-speed" data-act="speedcycle" data-id="speedBtn" data-grp="play" data-label="Replay speed" aria-label="Replay speed" style="--i:4">1×</button>
  <button class="st-glass st-ibtn" data-act="pause" data-id="pause" data-grp="play" aria-pressed="false" data-label="Pause replay" aria-label="Pause replay" style="--i:3"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M6 19h4V5H6v14Zm8-14v14h4V5h-4Z"/></svg></button>
  <button class="st-glass st-ibtn" data-act="mode" data-v="replay" aria-pressed="false" data-label="Replay today" aria-label="Replay today" style="--i:2"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8Z"/></svg></button>
  <button class="st-glass st-ibtn" data-act="mode" data-v="live" aria-pressed="true" data-label="Live" aria-label="Live" style="--i:1"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z"/></svg></button>
  <a class="st-glass st-ibtn" href="/" data-label="Back to app" aria-label="Back to app" style="--i:0"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 3.2 2.5 11.1l1.3 1.5L5 11.6V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1v-8.4l1.2 1 1.3-1.5Z"/></svg></a>
</div>
<button class="st-glass st-menubtn st-autohide" data-act="menu" data-id="menuBtn" aria-expanded="false" aria-controls="st-menu" data-label="Studio controls" aria-label="Studio controls"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14Z"/></svg></button>

<div class="st-alert" data-id="alert" hidden>
  <p><b>Cap needs you.</b> <span data-id="alertText"></span></p>
</div>

<section class="st-glass st-side st-board-ov" aria-label="Inspector">
  <div class="st-insp" data-id="insp"></div>
  <details class="st-staffbox"><summary>Staff</summary><div class="st-staff" data-id="staff"></div></details>
</section>

<section class="st-glass st-logbox st-board-ov" aria-label="Activity log">
  <h2>Activity</h2>
  <ol class="st-log" data-id="log"></ol>
</section>`;

const ROOMS = {
  writers: { x: 1, y: 1, w: 6, h: 6, label: "Writers' room", floor: ['#e8c79c', '#dfbb8e'] },
  art: { x: 9, y: 1, w: 6, h: 6, label: 'Art studio', floor: ['#f0d2a8', '#e6c497'] },
  film: { x: 17, y: 1, w: 6, h: 6, label: 'Film set', floor: ['#8a5636', '#7e4d30'] },
  front: { x: 1, y: 9, w: 6, h: 6, label: 'TikTok desk', floor: ['#ecd0a6', '#e2c398'] },
  boss: { x: 9, y: 9, w: 6, h: 6, label: 'Boss office', floor: ['#a8673a', '#9c5d33'] },
  voice: { x: 17, y: 9, w: 6, h: 6, label: 'Voice booth', floor: ['#6e4440', '#653d39'] },
  archive: { x: 1, y: 17, w: 6, h: 4, label: 'Security room', floor: ['#7a5240', '#704a39'] },
  brk: { x: 9, y: 17, w: 6, h: 4, label: 'Break room', floor: ['#f1d6ae', '#e8caa0'] },
  edit: { x: 17, y: 17, w: 6, h: 4, label: 'Editing bay', floor: ['#7a5034', '#70482f'] },
  out: { x: 1, y: 23, w: 22, h: 3, label: 'Import Desk', floor: ['#e2b07a', '#d8a46d'] },
  annex: { x: 24, y: 1, w: 3, h: 14, label: 'Add-on annex', floor: ['#d9b48a', '#cfa87c'] },
};
// Walls: every room is closed except one doorway (a pair of neighbouring tiles: inside → corridor).
// Workers route through doorways along the corridors instead of walking through glass.
const DOORS = [
  [4, 6, 4, 7],      // writers' room → south corridor
  [12, 6, 12, 7],    // art studio
  [20, 6, 20, 7],    // film set
  [6, 12, 7, 12],    // TikTok desk → east corridor
  [1, 12, 0, 12],    // TikTok desk side door (outside)
  [12, 14, 12, 15],  // boss office → south
  [17, 12, 16, 12],  // voice booth → west
  [6, 19, 7, 19],    // security room → east
  [12, 17, 12, 16],  // break room → north
  [17, 19, 16, 19],  // editing bay → west
  [12, 23, 12, 22],  // import desk → north
  [12, 25, 12, 26],  // import desk → the front entrance (visitors)
  [24, 8, 23, 8],    // annex → west
];
const DOOR_SET = new Set(DOORS.flatMap(([a, b, c, d]) => [`${a},${b}|${c},${d}`, `${c},${d}|${a},${b}`]));
const isDoor = (ax, ay, bx, by) => DOOR_SET.has(`${ax},${ay}|${bx},${by}`);
// Level 5 — the 2nd floor ("Fun Floor"). Same grid; the stairs sit at the same spot on both floors
// (1F: the break room corner; 2F: the landing).
const STAIRS = { x: 14.5, y: 17.7 };
// The whole floor is used: two rows of glass rooms, then an outdoor rooftop (hedges, no glass) and an
// open lounge (no walls at all) on either side of the stairwell.
const ROOMS2 = {
  coffee: { x: 1, y: 1, w: 7, h: 7, label: 'Coffee bar', floor: ['#c99a68', '#be8e5c'], accent: '#ffb347' },
  gaming: { x: 10, y: 1, w: 8, h: 7, label: 'Gaming room', floor: ['#3b2d52', '#342846'], accent: '#5fd3e6' },
  karaoke: { x: 20, y: 1, w: 7, h: 7, label: 'Karaoke', floor: ['#5a2740', '#502238'], accent: '#ff5aa8' },
  pantry: { x: 1, y: 10, w: 7, h: 6, label: 'Pantry', floor: ['#efe3c8', '#e4d6b8'], accent: '#86d993' },
  pingpong: { x: 10, y: 10, w: 8, h: 6, label: 'Ping-pong', floor: ['#d79a5c', '#cf9152'], accent: '#ffd34a' },
  nap: { x: 20, y: 10, w: 7, h: 6, label: 'Nap pods', floor: ['#3e3e5e', '#383855'], accent: '#9fb4ff' },
  rooftop: { x: 1, y: 19, w: 12, h: 7, label: 'Rooftop garden', floor: ['#7fae62', '#74a258'], accent: '#86d993', outdoor: true },
  lounge: { x: 16, y: 19, w: 11, h: 7, label: 'Lounge', floor: ['#e2c9a6', '#d9bf9a'], accent: '#ff8a2a', open: true },
};
const DOORS2 = [[4, 7, 4, 8], [14, 7, 14, 8], [23, 7, 23, 8], [7, 13, 8, 13], [14, 15, 14, 16], [20, 13, 19, 13], [12, 22, 13, 22], [6, 19, 6, 18]];
const DOOR_SET2 = new Set(DOORS2.flatMap(([a, b, c, d]) => [`${a},${b}|${c},${d}`, `${c},${d}|${a},${b}`]));
const isDoor2 = (ax, ay, bx, by) => DOOR_SET2.has(`${ax},${ay}|${bx},${by}`);
// Where someone sits/stands (x, y, height) in each room, what they do there, and the bubble while they do it.
const NAP_X = [20.5, 22.65, 24.8];
const FUN_ROOMS = {
  coffee: { act: 'coffee', bub: 'sip...', spots: [[3.4, 2.9, 0], [1.9, 6.3, 0], [3.7, 5.6, 0], [4.9, 5.6, 0], [6.6, 5.6, 0]] },
  gaming: { act: 'game', bub: 'GG!', spots: [[12.4, 4.8, 1.2], [14.0, 4.8, 1.2], [15.6, 4.8, 1.2], [11.6, 2.8, 0], [11.6, 4.1, 0]] },
  karaoke: { act: 'sing', bub: '♪ ♫ ♪', spots: [[23.4, 2.5, 1.5], [21.6, 5.4, 0], [21.6, 6.8, 0], [25.2, 6.0, 0]] },
  pantry: { act: 'eat', bub: 'nom nom', spots: [[3.6, 14.7, 0], [5.0, 14.7, 0], [6.4, 13.4, 0], [4.2, 11.7, 0]] },
  pingpong: { act: 'pong', bub: 'pok! pok!', spots: [[11.1, 12.9, 0], [16.9, 12.9, 0], [10.5, 14.6, 2.4]] },
  nap: { act: 'nap', bub: 'z z', spots: NAP_X.map(x => [x + .9, 11.7, 2.2]) },
  rooftop: { act: 'chill', bub: '~ chill ~', spots: [[3.0, 21.9, 1.6], [3.0, 24.0, 1.6], [8.6, 22.6, 0], [10.6, 22.6, 0], [11.4, 20.8, 0]] },
  lounge: { act: 'soda', bub: 'chika...', spots: [[18.6, 24.0, 2.2], [20.1, 24.0, 2.2], [21.6, 24.0, 2.2], [24.9, 21.0, 0], [25.4, 24.4, 0]] },
};
// Favourite rooms (repeats = more likely). Staff with noBreak never come up.
const FUN_FAV = {
  banana: ['pantry', 'pantry', 'coffee', 'gaming', 'lounge'], eleven: ['karaoke', 'karaoke', 'coffee', 'lounge'],
  tok: ['gaming', 'gaming', 'rooftop', 'pingpong', 'lounge'], stitch: ['nap', 'nap', 'coffee'],
  gem: ['coffee', 'coffee', 'rooftop', 'lounge'], flo: ['rooftop', 'karaoke', 'coffee', 'lounge'],
};

const STAFF = [
  // Looks: hair colour, style (bob / long / short / spiky / bun / ponytail), extra (a personal detail), hat.
  { id: 'rica', name: 'Rica', role: 'Receptionist', home: [12, 23.9], deskZ: 7, noBreak: true, jacket: '#e0782c', hair: '#3a2a22', style: 'bun', acc: 'clipboard', stage: 'intake', vibe: 'Chika queen with a clipboard. Logs everything, including gossip.', real: 'Product Import + the product queue' },
  { id: 'gem', name: 'Gem', role: 'Scriptwriter', home: [4, 3.4], deskZ: 7, jacket: '#c9542a', hair: '#6a2a4a', style: 'long', extra: 'scarf', noBow: true, acc: 'quill', stage: 'script', vibe: 'Dramatic poet. Every caption is a masterpiece (says Gem).', real: 'Gemini: caption + voiceover script' },
  { id: 'banana', name: 'Banana', role: 'Illustrator', home: [12.3, 3.5], deskZ: 6, jacket: '#f0a830', hair: '#ffd34a', style: 'short', extra: 'banana', noBow: true, acc: 'palette', stage: 'image', vibe: 'Always snacking. Will draw for bananas.', real: 'Flow / Gemini / ChatGPT image: montage + cover' },
  { id: 'flo', name: 'Flo', role: 'Director', home: [20, 4], deskZ: 6, jacket: '#a8442a', hair: '#1f1a1a', style: 'long', extra: 'shades', noBow: true, acc: 'beret', stage: 'video', vibe: 'Diva director. Free credits only, darling.', real: 'Google Flow: the product video clips' },
  { id: 'cap', name: 'Cap', role: 'CAPTCHA checker', home: [4, 18.6], deskZ: 6, jacket: '#7a3d2e', hair: '#4a3a30', style: 'short', hat: '#2e3d5c', noBow: true, acc: 'magnifier', stage: 'captcha', noBreak: true, vibe: 'Paranoid guard. Suspects everyone of being a robot.', real: 'Every TikTok Shop CAPTCHA: importing, Find products and posting (the upload queue)' },
  { id: 'eleven', name: 'Eleven', role: 'Voice actor', home: [20.4, 10.9], deskZ: 4, jacket: '#d9653b', hair: '#9a5ad0', style: 'long', noBow: true, acc: 'headphones', stage: 'voice', vibe: 'Theatre kid. Every voiceover is Broadway.', real: 'ElevenLabs: voiceover audio' },
  { id: 'stitch', name: 'Stitch', role: 'Editor', home: [20, 18.4], deskZ: 7, jacket: '#8a5a3a', hair: '#7a6a5a', style: 'spiky', extra: 'bags', noBow: true, acc: 'glasses', stage: 'stitch', vibe: 'Tired, sarcastic, on coffee number five.', real: 'FFmpeg: stitch, music, watermark' },
  { id: 'tok', name: 'Tok', role: 'Social manager', home: [3.8, 11.3], deskZ: 6, jacket: '#e8892f', hair: '#1d1d1f', style: 'spiky', extra: 'streak', noBow: true, acc: 'phone', stage: 'post', platform: 'tiktok', vibe: 'Speaks fluent trend. No cap, fr fr.', real: 'TikTok: schedule + post' },
  { id: 'pina', name: 'Pina', role: 'Pinner', home: [25.6, 9.4], deskZ: 6, jacket: '#d2452f', hair: '#c2352f', acc: 'pin', stage: 'post', platform: 'pinterest', annex: true, noBreak: true, vibe: 'Font snob. Aesthetic or nothing.', real: 'Pin Maker: Pinterest pins' },
  { id: 'shoppy', name: 'Shoppy', role: 'Shop clerk', home: [25.6, 12.8], deskZ: 6, jacket: '#f06a28', hair: '#ff8a2a', style: 'ponytail', acc: 'bag', stage: 'post', platform: 'shopee', annex: true, noBreak: true, vibe: 'Suki! Bili na! Never stops selling.', real: 'Shopee Videos: phone-site sync' },
  { id: 'boss', name: 'You', role: 'Boss', home: [12, 11.3], deskZ: 8, jacket: '#5a3524', hair: '#5a3a2a', acc: 'mug', noBow: true, noBreak: true, vibe: 'Runs on coffee. Gets roasted by the staff.', real: 'Approvals, overrides and CAPTCHAs' },
  { id: 'scenia', name: 'Scenia', role: 'Scene maker', home: [25.6, 2.6], deskZ: 6, jacket: '#b86a3a', hair: '#2a2a3a', style: 'bun', noBow: true, acc: 'clapper', annex: true, noBreak: true, vibe: 'Yells "Action!" even when nobody is there.', real: 'Scene Maker' },
  { id: 'clip', name: 'Clip', role: 'Clipper', home: [25.6, 6.0], deskZ: 6, jacket: '#c98a4a', hair: '#e8e0d4', style: 'short', noBow: true, acc: 'scissors', annex: true, noBreak: true, vibe: 'Quiet snipper. *snip*', real: 'Agent Clipper' },
];
// Live event stage -> desk.
const STAGE_WORKER = { pinimage: 'pina', pinvideo: 'pina', intake: 'rica', script: 'gem', caption: 'gem', image: 'banana', video: 'flo', captcha: 'cap', voice: 'eleven', stitch: 'stitch', tiktok: 'tok', pinterest: 'pina', shopee: 'shoppy', scene: 'scenia', clip: 'clip' };
const STAGE_LABEL = { pinimage: 'pin image enhance', pinvideo: 'pin video (Flow)', intake: 'product intake', script: 'voiceover script', caption: 'TikTok caption', image: 'image', video: 'Flow video', captcha: 'Security Check', voice: 'voiceover', stitch: 'stitch', tiktok: 'TikTok post', pinterest: 'Pinterest pin', shopee: 'Shopee sync', scene: 'scene', clip: 'clip' };
const STAT_FOR_DONE = { intake: 'in', video: 'videos', stitch: 'stitched', tiktok: 'tiktok', pinterest: 'pinterest', shopee: 'shopee' };
const BREAK_SPOTS = [[10.6, 18.3], [13.2, 18.2], [10.5, 19.9], [13.3, 19.9], [12, 20.5], [11.9, 17.7], [9.8, 20.4], [14.3, 20.4], [14.4, 19.1]];
const PLATFORM = { tiktok: 'TikTok', pinterest: 'Pinterest', shopee: 'Shopee' };
const PRODUCTS = [
  ['Mini Portable Fan', 'Mini fan', 'minifan', 'electricfan'], ['Wireless Earbuds Pro', 'Earbuds', 'wirelessearbuds', 'earbuds'],
  ['Oversized Cotton Tee', 'Oversized tee', 'oversizedtee', 'tshirt'], ['Running Shoes Air Lite', 'Running shoes', 'runningshoes', 'sneakers'],
  ['LED Strip Lights 5m', 'LED strip', 'ledstrip', 'roomdecor'], ['Stainless Tumbler 900ml', 'Tumbler', 'tumbler', 'drinkware'],
  ['Car Phone Holder', 'Phone holder', 'phoneholder', 'caraccessories'], ['Ionic Hair Dryer', 'Hair dryer', 'hairdryer', 'haircare'],
  ['Bluetooth Speaker Mini', 'BT speaker', 'bluetoothspeaker', 'gadgets'], ["Men's Cargo Shorts", 'Cargo shorts', 'cargoshorts', 'mensfashion'],
];
const STAGE = { intake: { dur: 3 }, script: { dur: 5 }, image: { dur: 6 }, video: { dur: 10 }, voice: { dur: 4 }, stitch: { dur: 6 }, post: { dur: 3 } };
const CREDIT_COST = 20;
const DOOR = { x: 12, y: 28.4, z: 10 }, HATCH = { x: -1.4, y: 12, z: 6 };
const STATE_LABEL = { working: 'Working', idle: 'At desk', break: 'On break', walking: 'Walking', blocked: 'CAPTCHA: needs you', nocredit: 'Out of credits', error: 'Failed', off: 'Lights off', waiting: 'Waiting on Cap', watch: 'On watch' };
const STAT_DEFS = [['in', 'Products in'], ['videos', 'Videos'], ['stitched', 'Stitched'], ['tiktok', 'TikTok'], ['pinterest', 'Pins'], ['shopee', 'Shopee'], ['captchas', 'CAPTCHAs'], ['retries', 'Failures']];
const zeroStats = () => ({ in: 0, scripts: 0, videos: 0, stitched: 0, tiktok: 0, pinterest: 0, shopee: 0, captchas: 0, retries: 0 });

// opts.off = worker ids whose add-on this licence doesn't include: their desk stays, empty.
export function mount(root, initialEvents, opts) {
  const OFF = new Set((opts && Array.isArray(opts.off)) ? opts.off : []);
  // No add-on at all in this licence: the whole annex (room, walls, doorway) isn't built.
  const NO_ANNEX = ['scenia', 'clip', 'pina', 'shoppy'].every(id => OFF.has(id));
  const hasRoom = id => id !== 'annex' || !NO_ANNEX;
  // Each add-on desk's strip of the annex (tile rows y from..to, x 24-27). A strip whose add-on
  // isn't in the licence becomes a small garden instead of dark empty floor.
  const ANNEX_SLOTS = [['scenia', 1, 4], ['clip', 4, 8], ['pina', 8, 11], ['shoppy', 11, 15]];
  const GARDENS = ANNEX_SLOTS.filter(([id]) => OFF.has(id));
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The look: modern unless the owner switched back to pixel (menu → Px/HD).
  const LOOK_KEY = 'studio.look';
  const MODERN = (() => { try { return localStorage.getItem(LOOK_KEY) !== 'pixel'; } catch { return true; } })();
  SMOOTH = MODERN;
  // Modern draws the same 456×260 scene SC times larger (logical coordinates unchanged), so every
  // edge is drawn at screen resolution instead of being blown up from tiny pixels.
  // Capped at 3× (owner saw lag at 4×, 2026-12-16): the copy to the screen is smoothed anyway.
  const SC = MODERN ? Math.min(3, Math.max(2, Math.ceil((root.clientWidth || 1280) * (window.devicePixelRatio || 1) / W))) : 1;
  const LW = MODERN ? .6 : 1;   // line width: the pixel look's 1-px lines are too heavy when smooth
  const hiCanvas = () => { const c = document.createElement('canvas'); c.width = W * SC; c.height = H * SC; c.getContext('2d').setTransform(SC, 0, 0, SC, 0, 0); return c; };
  root.classList.toggle('st-modern', MODERN);
  root.innerHTML = TEMPLATE;
  const q = id => root.querySelector(`[data-id="${id}"]`);
  { const lb = q('lookBtn'); if (lb) { lb.textContent = MODERN ? 'Px' : 'HD'; lb.dataset.label = MODERN ? 'Pixel look' : 'Modern look'; } }
  const cv = root.querySelector('canvas.st-office');
  const ov = root.querySelector('.st-ov');
  // The scene is drawn in 456×260 logical units on an off-screen canvas, then copied to the visible
  // one at the screen's real pixel size. Pixel look: 1:1 with smoothing off, so every pixel edge stays
  // sharp. Modern look: the off-screen canvas is SC× larger and copied with smoothing on.
  const lo = hiCanvas();
  const ctx = lo.getContext('2d');
  const out = cv.getContext('2d');
  const fitCanvas = () => {
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(W, Math.round(r.width * dpr)), h = Math.max(H, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  };
  cv.width = W; cv.height = H;
  const sizeObs = new ResizeObserver(fitCanvas); sizeObs.observe(cv);
  function present() {
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.clearRect(0, 0, cv.width, cv.height);   // the scene has transparent edges: without this the glows pile up frame after frame
    out.imageSmoothingEnabled = MODERN;
    if (MODERN) out.imageSmoothingQuality = 'high';
    out.drawImage(lo, 0, 0, cv.width, cv.height);
    renderGlows();
  }
  let g = ctx;

  function px(x, y, w, h, c) {
    g.fillStyle = c;
    if (!SMOOTH) { g.fillRect(Math.round(x), Math.round(y), w, h); return; }
    // Modern: small details become soft rounded shapes instead of hard pixel squares.
    const r = Math.min(w, h) * .32;
    if (r < .12 || !g.roundRect) { g.fillRect(x, y, w, h); return; }
    g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  }
  // Modern helpers: smooth circles / ellipses / round strokes in logical units.
  function dot(x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = c; g.fill(); }
  function oval(x, y, rx, ry, c) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = c; g.fill(); }
  function line(x1, y1, x2, y2, c, w) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
  function rrect(x, y, w, h, r, c) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = c; g.fill(); }
  // Gradients are made once and reused (making hundreds every frame was the modern look's lag).
  // Most are built around (0,0) and drawn under a translate, so one gradient serves every position.
  const GRAD = new Map();
  const grad = (key, make) => { let gr = GRAD.get(key); if (!gr) { gr = make(ctx); GRAD.set(key, gr); } return gr; };
  const moved = (x, y, draw) => { g.save(); g.translate(x, y); draw(); g.restore(); };
  // A vertical fade over a face: a light top to a slightly darker bottom (modern shading).
  function shadeFace(pts, top, bottom) {
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    if (y1 - y0 < .5) return;
    poly(pts, grad(`f${y0.toFixed(1)}|${y1.toFixed(1)}|${top}|${bottom}`, c => {
      const gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, top); gr.addColorStop(1, bottom); return gr;
    }));
  }
  function poly(pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); const r = n >> 16, gg = n >> 8 & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
    return `rgb(${m(r)},${m(gg)},${m(b)})`;
  }
  const tone = hex => ({ t: shade(hex, .2), l: hex, r: shade(hex, -.25) });
  const rgbOf = hex => { const n = parseInt(hex.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
  const rgba = (hex, a) => `rgba(${rgbOf(hex)},${a})`;
  function box(x, y, z, w, d, h, c) {
    const A = iso(x, y, z + h), B = iso(x + w, y, z + h), C = iso(x + w, y + d, z + h), D = iso(x, y + d, z + h);
    const C0 = iso(x + w, y + d, z), D0 = iso(x, y + d, z), B0 = iso(x + w, y, z);
    if (!SMOOTH) { poly([D, C, C0, D0], c.l); poly([B, C, C0, B0], c.r); poly([A, B, C, D], c.t); return; }
    const solid = !String(c.l).startsWith('rgba');   // glass stays flat and clear
    // Modern: a soft contact shadow where furniture meets the floor, faces fading darker toward
    // the floor, and a thin light edge along the top — reads as lit 3D instead of flat blocks.
    if (solid && z === 0 && h > 1.2) {
      const e = .16; poly([iso(x - e, y - e), iso(x + w + e, y - e), iso(x + w + e, y + d + e), iso(x - e, y + d + e)], 'rgba(25,12,6,.2)');
    }
    poly([D, C, C0, D0], c.l); poly([B, C, C0, B0], c.r); poly([A, B, C, D], c.t);
    if (!solid) return;
    if (h > .6) {
      shadeFace([D, C, C0, D0], 'rgba(255,255,255,.05)', 'rgba(20,8,2,.22)');
      shadeFace([B, C, C0, B0], 'rgba(255,255,255,.02)', 'rgba(20,8,2,.26)');
    }
    g.beginPath(); g.moveTo(D[0], D[1]); g.lineTo(C[0], C[1]); g.lineTo(B[0], B[1]);
    g.strokeStyle = 'rgba(255,240,220,.22)'; g.lineWidth = .3; g.lineJoin = 'round'; g.stroke();
  }
  let seed = 11;
  function srand() { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  /* ---------- State ---------- */
  let mode = 'live';
  const S = { // demo simulation
    t: 0, credits: 100, account: 1, annex: false, archived: 0, solved: 0, stats: zeroStats(),
    jobs: [], spawnIn: .6, jid: 0, pi: 0, forceCaptcha: false,
  };
  const L = { // live / replay
    events: Array.isArray(initialEvents) ? initialEvents.slice() : [], stats: zeroStats(), archived: 0,
    lastAt: {}, account: null, creditOutAt: 0, annexAt: 0, cursorMs: 0, queueOn: false,
  };
  let R = null; // replay cursor
  let viewFloor = 1;   // 1 = the office, 2 = the Fun Floor
  let speed = 1, paused = false, breaksOn = true, flights = [], logs = [], logId = 0, sel = { kind: 'w', id: 'rica' };
  let breakIdx = 0;
  const workers = STAFF.map(def => ({
    def, pos: { x: def.home[0], y: def.home[1] }, at: 'home', walk: null, phase: 0,
    job: null, queue: [], state: 'idle', progress: 0, dur: 1, timer: 0, idle: rnd(0, 4), done: 0, last: '', flash: 0, failChecked: false,
    floor: 1, fun: null, lift: 0, rush: false, stretchT: 0, microT: rnd(30, 60),
    active: new Map(), streak: 0, failT: 0, failText: '', noCreditT: 0, noteT: 0, noteText: '', sayT: 0, sayText: '', sayCls: '',
    spot: def.noBreak ? null : BREAK_SPOTS[breakIdx++ % BREAK_SPOTS.length],
    off: OFF.has(def.id),
  }));
  const WK = Object.fromEntries(workers.map(w => [w.def.id, w]));
  const curMs = () => mode === 'replay' ? L.cursorMs : Date.now();
  // The Annex lights up while any add-on desk has work (and for 10 minutes after, live).
  const annexLit = () => mode === 'demo'
    ? (S.annex || ['pina', 'shoppy'].some(id => WK[id].job || WK[id].queue.length || WK[id].flash > 0))
    : (workers.some(w => w.def.annex && (w.active.size > 0 || w.noteT > 0)) || (L.annexAt && curMs() - L.annexAt < 10 * 60000));
  const demoAddon = w => w.def.id === 'scenia' || w.def.id === 'clip';
  const archived = () => mode === 'demo' ? S.archived : L.archived;
  // "350 / 600 left · about 14 videos (8s)" — the video count is per account (leftovers don't add up).
  const flowCreditsText = () => { const c = L.flowCredits; return c ? `${c.left} / ${c.full} left · about ${c.videos} video${c.videos === 1 ? '' : 's'} (8s)` : ''; };
  // Tank water = the Gmail pool's Flow credits left (350/600 → 58% full). Before the first count
  // arrives (or in Replay), the old signal: drained for 5 minutes after Flow reports running out.
  const creditsPct = () => mode === 'demo' ? S.credits
    : mode === 'live' && L.flowCredits?.full ? Math.round(L.flowCredits.left / L.flowCredits.full * 100)
    : (L.creditOutAt && curMs() - L.creditOutAt < 5 * 60000 ? 0 : 100);

  /* ---------- Static scenery ---------- */
  const floorCv = hiCanvas();
  let floorLit = null;
  function renderFloor() {
    const lit = !!annexLit(); floorLit = lit;
    const prev = g; g = floorCv.getContext('2d'); g.clearRect(0, 0, W, H);
    const a = iso(0, 0), b = iso(GX, 0), c = iso(GX, GY), d = iso(0, GY), T = 10;
    poly([d, c, [c[0], c[1] + T], [d[0], d[1] + T]], '#4b372b');
    poly([c, b, [b[0], b[1] + T], [c[0], c[1] + T]], '#382820');
    if (MODERN) poly([a, b, c, d], '#bfad9c');   // a base under the tiles: no hairline seams between smooth tiles
    for (let x = 0; x < GX; x++) for (let y = 0; y < GY; y++) poly([iso(x, y), iso(x + 1, y), iso(x + 1, y + 1), iso(x, y + 1)], (x + y) % 2 ? '#b9a796' : '#c4b3a2');
    for (const [id, r] of Object.entries(ROOMS)) {
      if (!hasRoom(id)) continue;
      const on = id !== 'annex' || lit;
      const [c1, c2] = on ? r.floor : ['#4a382d', '#433228'];
      if (MODERN) poly([iso(r.x, r.y), iso(r.x + r.w, r.y), iso(r.x + r.w, r.y + r.h), iso(r.x, r.y + r.h)], c2);
      for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) poly([iso(x, y), iso(x + 1, y), iso(x + 1, y + 1), iso(x, y + 1)], (x + y) % 2 ? c1 : c2);
      g.strokeStyle = on ? 'rgba(255,170,90,.7)' : 'rgba(150,110,80,.5)'; g.lineWidth = LW; g.beginPath();
      const p1 = iso(r.x, r.y + r.h), p2 = iso(r.x + r.w, r.y + r.h), p3 = iso(r.x + r.w, r.y);
      g.moveTo(p1[0], p1[1] + .5); g.lineTo(p2[0], p2[1] + .5); g.lineTo(p3[0], p3[1] + .5); g.stroke();
    }
    // gardens where an add-on desk would be: grass, always lit (never the dark annex floor)
    for (const [, a, b] of GARDENS)
      for (let x = 24; x < 27; x++) for (let y = a; y < b; y++) poly([iso(x, y), iso(x + 1, y), iso(x + 1, y + 1), iso(x, y + 1)], (x + y) % 2 ? '#e2b07a' : '#d8a46d');
    poly([iso(18.5, 10.2), iso(22.4, 10.2), iso(22.4, 13.2), iso(18.5, 13.2)], '#4a2a2a');
    poly([iso(10, 12.9), iso(14.4, 12.9), iso(14.4, 14.6), iso(10, 14.6)], '#c2552a');
    poly([iso(10.8, 18), iso(13.9, 18), iso(13.9, 20.3), iso(10.8, 20.3)], '#e7a86a');
    poly([iso(0, 11), iso(1, 11), iso(1, 13), iso(0, 13)], '#ff8a2a');
    // a mat at every doorway (corridor side), so the openings read
    for (const [ax, , cx, cy] of DOORS) if (!(NO_ANNEX && ax === 24)) poly([iso(cx + .12, cy + .12), iso(cx + .88, cy + .12), iso(cx + .88, cy + .88), iso(cx + .12, cy + .88)], '#9a6440');
    poly([iso(11, 26), iso(13, 26), iso(13, 27), iso(11, 27)], '#ff8a2a');
    for (let i = 0; i < 4; i++) poly([iso(11 + i * .5, 26), iso(11.25 + i * .5, 26), iso(11.25 + i * .5, 27), iso(11 + i * .5, 27)], '#3b2b23');
    g = prev;
  }

  const statics = [];
  const add = (k, draw) => statics.push({ k, draw });
  const addBox = (x, y, z, w, d, h, c) => add(x + w / 2 + y + d / 2, () => box(x, y, z, w, d, h, c));
  const MON = { t: '#2a1d18', l: '#ffd08a', r: '#2a1d18' };
  const monitors = [];
  function addMon(x, y, z, w, h) {
    if (!MODERN) addBox(x, y, z, w, .15, h, MON);
    else add(x + w / 2 + y + .075, () => { box(x, y, z, w, .15, h, MON); screenFx(x, y + .15, z, w, h); });
    monitors.push({ p: iso(x + w / 2, y + .15, z + h / 2), annex: x > 23.5 });
  }
  // Modern: a lit screen with lines of "work" scrolling up it.
  function screenFx(x, y, z, w, h) {
    const t = REDUCE ? 0 : anim, m = .13;
    poly([iso(x + m, y, z + m * 1.6), iso(x + w - m, y, z + m * 1.6), iso(x + w - m, y, z + h - m * 1.6), iso(x + m, y, z + h - m * 1.6)], 'rgba(255,250,235,.2)');
    for (let k = 0; k < 4; k++) {
      const v = (k * .26 + t * .11 + x * .37) % 1, zz = z + m * 2 + (h - m * 4) * (1 - v);
      const len = .3 + .55 * (((k * 7 + Math.floor(x * 3)) % 5) / 5);
      const a = iso(x + m + .06, y, zz), b = iso(x + m + .06 + (w - 2 * m - .12) * len, y, zz);
      line(a[0], a[1], b[0], b[1], `rgba(130,64,20,${(.42 * Math.sin(v * Math.PI)).toFixed(3)})`, .32);
    }
  }

  function drawWall(w) {
    const p1 = iso(w.x1, w.y1), p2 = iso(w.x2, w.y2), q1 = iso(w.x1, w.y1, WALLH), q2 = iso(w.x2, w.y2, WALLH);
    const dim = w.room === 'annex' && !floorLit;
    poly([p1, p2, q2, q1], dim ? 'rgba(120,90,70,.2)' : 'rgba(255,196,130,.15)');
    // Modern: a soft reflection band across the glass.
    if (MODERN && !dim) poly([iso(w.x1, w.y1, WALLH * .55), iso(w.x2, w.y2, WALLH * .75), iso(w.x2, w.y2, WALLH * .9), iso(w.x1, w.y1, WALLH * .7)], 'rgba(255,240,220,.07)');
    g.lineWidth = LW;
    g.strokeStyle = dim ? 'rgba(160,120,90,.5)' : 'rgba(255,226,180,.85)';
    g.beginPath(); g.moveTo(q1[0], q1[1] + .5); g.lineTo(q2[0], q2[1] + .5); g.stroke();
    if (w.post) { g.strokeStyle = dim ? 'rgba(160,120,90,.4)' : 'rgba(255,214,160,.55)'; g.beginPath(); g.moveTo(p1[0] + .5, p1[1]); g.lineTo(q1[0] + .5, q1[1]); g.stroke(); }
  }
  for (const [id, r] of Object.entries(ROOMS)) {
    if (!hasRoom(id)) continue;
    for (let i = r.x; i < r.x + r.w; i++) { if (isDoor(i, r.y, i, r.y - 1)) continue; const wl = { x1: i, y1: r.y, x2: i + 1, y2: r.y, post: (i - r.x) % 2 === 0, room: id }; add(i + .5 + r.y - .6, () => drawWall(wl)); }
    for (let j = r.y; j < r.y + r.h; j++) { if ((id === 'front' && j >= 11 && j < 13) || isDoor(r.x, j, r.x - 1, j)) continue; const wl = { x1: r.x, y1: j, x2: r.x, y2: j + 1, post: (j - r.y) % 2 === 0, room: id }; add(r.x + j + .5 - .6, () => drawWall(wl)); }
  }

  // Modern: automatic glass doors. Walls only stand on a room's back (north / west) edges, so only
  // those doorways get a sliding pair; every doorway's floor light brightens as someone walks through
  // (see renderGlows). open / near are eased every frame in updateDoors().
  const DOOR_FX = [];
  if (MODERN) for (const [ax, ay, cx, cy] of DOORS) {
    if (NO_ANNEX && (ax === 24 || cx === 24)) continue;
    const alongX = ay !== cy, e = alongX ? Math.max(ay, cy) : Math.max(ax, cx);
    const d = alongX ? { x1: ax, y1: e, x2: ax + 1, y2: e } : { x1: e, y1: ay, x2: e, y2: ay + 1 };
    const walled = Object.entries(ROOMS).some(([id, r]) => hasRoom(id) && (alongX
      ? e === r.y && ax >= r.x && ax < r.x + r.w
      : e === r.x && ay >= r.y && ay < r.y + r.h));
    const f = { ...d, mx: (d.x1 + d.x2) / 2, my: (d.y1 + d.y2) / 2, open: 0, near: 0, annex: ax >= 24 || cx >= 24 };
    DOOR_FX.push(f);
    if (walled) { add(f.mx + f.my - .55, () => drawGlassDoor(f)); if (f.annex) statics[statics.length - 1].annex = true; }
  }
  function drawGlassDoor(f) {
    const hgt = WALLH * .86, at = t => [f.x1 + (f.x2 - f.x1) * t, f.y1 + (f.y2 - f.y1) * t];
    const panel = (t0, t1) => {
      const [ax, ay] = at(t0), [bx, by] = at(t1), p = [iso(ax, ay), iso(bx, by), iso(bx, by, hgt), iso(ax, ay, hgt)];
      poly(p, 'rgba(190,230,255,.2)');
      g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.lineTo(p[3][0], p[3][1]); g.lineTo(p[2][0], p[2][1]); g.lineTo(p[1][0], p[1][1]);
      g.strokeStyle = 'rgba(225,245,255,.75)'; g.lineWidth = .35; g.lineJoin = 'round'; g.stroke();
      const [s1x, s1y] = at(t0 + (t1 - t0) * .2), [s2x, s2y] = at(t0 + (t1 - t0) * .55);
      poly([iso(s1x, s1y, hgt * .18), iso(s2x, s2y, hgt * .5), iso(s2x, s2y, hgt * .64), iso(s1x, s1y, hgt * .32)], 'rgba(255,255,255,.16)');
    };
    const s = .46 * f.open;   // each half slides this far into the wall
    panel(-s, .5 - s); panel(.5 + s, 1 + s);
    // the header above the doorway, with a light: green while it's open
    poly([iso(f.x1, f.y1, WALLH), iso(f.x2, f.y2, WALLH), iso(f.x2, f.y2, hgt), iso(f.x1, f.y1, hgt)], 'rgba(58,38,28,.6)');
    const [mx, my] = at(.5), [lx, ly] = iso(mx, my, (WALLH + hgt) / 2);
    dot(lx, ly, .55, f.open > .3 ? '#7dffb0' : '#ffc36b');
  }
  // Ease each door toward open when anyone (staff, a visitor, the cat) is within ~1.4 tiles.
  function updateDoors() {
    for (const f of DOOR_FX) {
      let d = 9;
      for (const w of workers) if (!w.off && (w.floor || 1) === 1) d = Math.min(d, Math.hypot(w.pos.x - f.mx, w.pos.y - f.my));
      for (const v of VIS) d = Math.min(d, Math.hypot(v.pos.x - f.mx, v.pos.y - f.my));
      d = Math.min(d, Math.hypot(cat.pos.x - f.mx, cat.pos.y - f.my));
      const k = REDUCE ? 1 : .14;
      f.open += ((d < 1.4 ? 1 : 0) - f.open) * k;
      f.near += (Math.max(0, 1 - d / 2.2) - f.near) * k;
    }
  }

  // writers' room
  addBox(1.3, 1.1, 0, 2.6, .6, 17, tone('#7a4a2c'));
  add(1.3 + 1.3 + 1.1 + .3 + .01, () => { const cols = ['#ff8a2a', '#f4d27a', '#c9542a', '#86b7c9', '#fff1dc']; seed = 3; for (let row = 0; row < 3; row++) for (let u = 0; u < 2.4; u += .22) { const [a, b] = iso(1.42 + u, 1.7, 3 + row * 5); px(a, b - 4, 1, 4, cols[Math.floor(srand() * cols.length)]); } });
  addBox(3, 4, 0, 2, .9, 7, tone('#b9733e'));
  addMon(3.4, 4.05, 7, 1.2, 6);
  addBox(5.4, 4.4, 7, .4, .3, 1, tone('#fff4e6'));
  // art studio
  addBox(10, 3.0, 1, 1.3, .12, 11, { t: '#ffffff', l: '#fff6ea', r: '#e9dccb' });
  add(10.65 + 3.06 + .02, () => { const c = ['#ff8a2a', '#ffc36b', '#e2554a', '#86b7c9']; for (let i = 0; i < 9; i++) { const [a, b] = iso(10.15 + (i % 3) * .38, 3.12, 4 + Math.floor(i / 3) * 2.4); px(a, b - 2, 2, 2, c[i % 4]); } });
  addBox(11.4, 4.15, 0, 2, .85, 6, tone('#c98d5a'));
  add(12.4 + 4.6 + .01, () => { const c = ['#e2554a', '#4fb3ff', '#86d993', '#ffc36b']; for (let i = 0; i < 4; i++) { const [a, b] = iso(11.6 + i * .42, 4.5, 6); px(a - 1, b - 3, 2, 3, c[i]); } });
  // film set (Flo): orange backdrop, camera on a tripod, a lamp stand
  addBox(17.4, 1.08, 0, 5, .12, 19, { t: '#ffb060', l: '#ff8a2a', r: '#d96a1a' });
  addBox(18.55, 3.15, 0, .12, .12, 9, tone('#2a1d18'));
  addBox(18.2, 2.85, 9, .8, .6, 5, tone('#3a2b23'));
  addBox(19, 4.6, 0, 2, .8, 6, tone('#5a3a26'));
  addMon(19.4, 4.65, 6, 1.2, 5);
  addBox(22.3, 1.6, 0, .15, .15, 20, tone('#2a1d18'));
  addBox(22.1, 1.4, 20, .5, .5, 3, { t: '#fff1cc', l: '#ffe2a6', r: '#d9b77a' });
  // voice booth
  for (let i = 0; i < 3; i++) addBox(19.4 + i * 1.1, 9.05, 3, .8, .08, 6, tone('#3b2424'));
  addBox(18.2, 9.06, 10, 1.4, .1, 3, { t: '#7a2a20', l: '#ff5a3a', r: '#7a2a20' });
  addBox(20.35, 11.65, 0, .1, .1, 12, tone('#2a1d18'));
  addBox(20.25, 11.55, 12, .3, .3, 3, tone('#d8cfc6'));
  addBox(21.6, 13.3, 0, 1.2, 1.2, 5, tone('#5c3330'));
  // import desk (Rica), at the front of the office by the entrance: new products come in here
  addBox(10.4, 24.5, 0, 3.2, .9, 7, tone('#d06a2a'));
  addBox(8.4, 24.4, 0, .8, .8, 5, tone('#c9935a'));
  addBox(8.5, 24.5, 5, .6, .6, 4, tone('#d8a46a'));
  addBox(15.2, 24.5, 0, .7, .7, 4, tone('#c9935a'));
  // TikTok desk (Tok): ring light beside the table
  addBox(6.0, 10.2, 0, .1, .1, 13, tone('#2a1d18'));
  addBox(5.75, 9.95, 13, .6, .6, 2, { t: '#fff6e0', l: '#ffe9c0', r: '#d9c29a' });
  // boss office
  addBox(10.4, 11.9, 0, 3.2, 1.1, 8, tone('#8a4a26'));
  addMon(11.4, 11.95, 8, 1.2, 5);
  addBox(9.15, 12.6, 0, .35, 2, 9, tone('#c75d22'));
  addBox(9.5, 12.6, 0, .8, 2, 4, tone('#e2702a'));
  addBox(9.6, 9.6, 0, 1, 1, 6, tone('#efe2d2'));
  addBox(10.8, 9.05, 3, 3.4, .12, 9, { t: '#e8e0d4', l: '#f7f2ea', r: '#cfc6bb' });
  add(12.5 + 9.11 + .01, () => {
    const c = ['#ff8a2a', '#e2554a', '#c9542a'];
    for (let k = 0; k < 3; k++) for (let u = 0; u < 1.6 + k * .3; u += .2) { const [a, b] = iso(11.1 + u, 9.17, 10.5 - k * 2.6); px(a, b, 1, 1, c[k]); }
    for (let i = 0; i < 4; i++) { const [a, b] = iso(13.2 + i * .22, 9.17, 4.5); px(a, b - (2 + i * 2), 1, 2 + i * 2, '#ff9a2e'); }
  });
  // break room
  addBox(9.2, 17.15, 0, .9, .7, 12, tone('#3b2b25'));
  addBox(9.35, 17.3, 12, .5, .4, 1, tone('#ff8a2a'));
  addBox(11.3, 18.4, 0, 1.4, 1.2, 5, tone('#efe2d2'));
  addBox(11.9, 18.8, 5, .3, .3, 2, tone('#fff4e6'));
  // security room (Cap), next to the import desk: CCTV wall, desk, alarm beacon
  addBox(1.4, 17.08, 0, 5, .12, 16, tone('#2a1d18'));
  add(1.4 + 2.5 + 17.14 + .01, () => {
    const alarm = capBlocked(), on = Math.floor(anim * 3) % 2 === 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 1.6 + c * 1.2, z = 2 + r * 4.6;
      const red = alarm && (r * 4 + c) % 5 === 1 && (on || REDUCE);
      poly([iso(x, 17.21, z), iso(x + 1, 17.21, z), iso(x + 1, 17.21, z + 3.6), iso(x, 17.21, z + 3.6)], red ? '#ff5a3a' : (r + c) % 3 ? '#ffcf8a' : '#e9b06a');
    }
  });
  addBox(3, 19.2, 0, 2, .8, 6, tone('#5a3a26'));
  addMon(3.4, 19.25, 6, 1.2, 5);
  // Cap's beacon (left end of his desk): red blink = a CAPTCHA needs you, green blink = the upload queue
  // is running and he's watching, dark = nothing to watch.
  // Red = urgent: a hard, fast blink. Green = calm: always lit, its glow breathes slowly (see the glow pass).
  // On a tall black stand at the front-left of the room, so it reads from across the office.
  add(2.2 + 20.4, () => {
    const fast = REDUCE || Math.floor(anim * 6) % 2 === 0;
    const c = capBlocked() ? (fast ? { t: '#ffb0a0', l: '#ff3a22', r: '#c02a18' } : { t: '#6a2a22', l: '#4a1d17', r: '#341410' })
      : L.queueOn ? { t: '#9ef0ae', l: '#3fc85e', r: '#2a8a40' }
      : { t: '#5a4a44', l: '#3e322d', r: '#2c2420' };
    box(2.14, 20.34, 0, .14, .14, 17, { t: '#2a2420', l: '#141110', r: '#0a0807' });   // stand
    box(1.95, 20.15, 0, .52, .52, 1, { t: '#2a2420', l: '#141110', r: '#0a0807' });    // foot
    box(2.02, 20.22, 17, .38, .38, 1, { t: '#2a2420', l: '#141110', r: '#0a0807' });   // lamp cup
    box(2.06, 20.26, 18, .3, .3, 3, c);                                                  // the light
  });
  addBox(5.9, 20, 0, .7, .7, 5, tone('#4a3a32'));
  // editing bay
  addBox(18.6, 19, 0, 3, .9, 7, tone('#7a4b2c'));
  addMon(18.9, 19.05, 7, 1.1, 6);
  addMon(20.2, 19.05, 7, 1.1, 6);
  // output wing
  for (const [id, col] of [['tok', '#1d1d1f']]) {
    const [hx, hy] = WK[id].def.home;
    addBox(hx - 1.5, hy + .6, 0, 3, .8, 6, tone('#8a5a3a'));   // Tok's table
    addMon(hx - 1.1, hy + .65, 6, 1.1, 5);
    addBox(hx + .7, hy + .7, 6, .5, .25, 5, { t: shade(col, .2), l: col, r: shade(col, -.3) });
    if (id === 'tok') add(hx + .95 + hy + .82 + .01, () => { const [a, b] = iso(hx + .9, hy + .95, 8); px(a - 1, b - 2, 1, 3, '#25f4ee'); px(a, b - 2, 1, 3, '#fe2c55'); });
  }
  // add-on annex: Scene Maker, Agent Clipper, Pin Maker, Shopee Videos (one desk each; Pinterest/Shopee get a sign)
  for (const [id, sign] of [['scenia', null], ['clip', null], ['pina', '#e60023'], ['shoppy', '#ee4d2d']]) {
    if (OFF.has(id)) continue;   // add-on not in this licence: no desk at all
    const [hx, hy] = WK[id].def.home;
    const n0 = statics.length;
    addBox(hx - 1, hy + .6, 0, 2, .8, 6, tone('#6a4a36'));
    addMon(hx - .6, hy + .65, 6, 1.1, 5);
    if (sign) addBox(hx + .65, hy + .7, 6, .3, .25, 4, { t: shade(sign, .2), l: sign, r: shade(sign, -.3) });
    for (let i = n0; i < statics.length; i++) statics[i].annex = true;   // dimmed while the Annex lights are off
  }
  // trees + lamps
  const TREE_PIX = [];
  function makeTree(sd) {
    seed = sd; const pix = []; const cols = ['#ff8a1f', '#ffa53a', '#e8701a', '#ffc062', '#d9631a'];
    for (let dy = -21; dy <= -7; dy++) for (let dx = -8; dx <= 8; dx++) { const e = (dx / 8.2) ** 2 + ((dy + 14) / 7.4) ** 2; if (e < 1 && srand() > .1) { let ci = Math.floor(srand() * 3); if (dx < -2 && dy < -15) ci = 3; if (dx > 3 && dy > -11) ci = 4; pix.push([dx, dy, cols[ci]]); } }
    return pix;
  }
  for (let i = 0; i < 4; i++) TREE_PIX.push(makeTree(20 + i * 7));
  const trees = [[8, 8], [16, 8], [8, 16], [16, 16], [8, 22.2], [16, 22.2], [25.5, 17.6], [24.7, 21], [26.6, 24.4], [.5, 7.8], [14.5, 9.7], [22.4, 17.6]];
  trees.forEach(([x, y], i) => add(x + y, () => {
    const [sx, sy] = iso(x, y); const small = (x === 14.5 || x === 22.4);
    if (MODERN) { treeModern(sx, sy, small, i); return; }
    px(sx - 3, sy - 4, 6, 4, '#b45a24'); px(sx - 3, sy - 4, 6, 1, '#d47a3a'); px(sx - 1, sy - 8, 2, 4, '#6b3f22');
    for (const [dx, dy, c] of TREE_PIX[i % 4]) { if (small && (Math.abs(dx) > 5 || dy < -17)) continue; px(sx + dx, sy + dy + (small ? 3 : 0), 1, 1, c); }
    // December: blinking Christmas lights
    if (DECEMBER) {
      const pix = TREE_PIX[i % 4];
      for (let L = 0; L < 7; L++) {
        const [dx, dy] = pix[(L * 37 + i * 5 + 11) % pix.length];
        if (small && (Math.abs(dx) > 5 || dy < -17)) continue;
        if (REDUCE || (Math.floor(anim * 2) + L) % 3 !== 0) px(sx + dx, sy + dy + (small ? 3 : 0), 1, 1, ['#ff3a3a', '#3fd36a', '#fff6c0'][L % 3]);
      }
    }
  }));
  // Modern trees: a glazed pot, a trunk and soft overlapping balls of autumn foliage that sway a little.
  function pot(sx, sy, s) {
    oval(sx, sy - .2, 3.7 * s, 1.3 * s, 'rgba(25,12,6,.25)');
    moved(sx, sy, () => {
      g.beginPath(); g.moveTo(-3 * s, -4 * s); g.lineTo(3 * s, -4 * s); g.lineTo(2.3 * s, -.2); g.lineTo(-2.3 * s, -.2); g.closePath();
      g.fillStyle = grad(`pot${s}`, c => { const pg = c.createLinearGradient(-3 * s, 0, 3 * s, 0); pg.addColorStop(0, '#e08a48'); pg.addColorStop(1, '#93441a'); return pg; });
      g.fill();
    });
    rrect(sx - 3.3 * s, sy - 4.7 * s, 6.6 * s, 1.1 * s, .5 * s, '#eb9a58');
  }
  const BALLS = [[-.46, .26, .6], [.48, .24, .58], [.02, -.4, .6], [0, .06, .76], [-.22, -.14, .48]];
  function foliage(cx, cy, R, warm) {
    moved(cx, cy, () => BALLS.forEach(([bx, by, br], n) => {
      const x0 = bx * R, y0 = by * R, rr = br * R;
      dot(x0, y0, rr, grad(`leaf${R}|${warm}|${n}`, c => {
        const gr = c.createRadialGradient(x0 - rr * .35, y0 - rr * .45, rr * .1, x0, y0, rr);
        if (warm) { gr.addColorStop(0, '#ffcd80'); gr.addColorStop(.55, '#ff962e'); gr.addColorStop(1, '#d25d17'); }
        else { gr.addColorStop(0, '#c9ee9a'); gr.addColorStop(.55, '#7fbf5e'); gr.addColorStop(1, '#4f8a3a'); }
        return gr;
      }));
    }));
  }
  function treeModern(sx, sy, small, i) {
    const R = small ? 5 : 7.2, sway = REDUCE ? 0 : Math.sin(anim * .7 + i * 1.7) * .45;
    pot(sx, sy, small ? .85 : 1);
    line(sx, sy - 4, sx + sway * .5, sy - (small ? 8 : 10), '#6b3f22', 1.3);
    const cx = sx + sway, cy = sy - (small ? 11 : 14.5);
    foliage(cx, cy, R, true);
    if (DECEMBER) for (let L = 0; L < 7; L++) {   // blinking Christmas lights
      if (!REDUCE && (Math.floor(anim * 2) + L) % 3 === 0) continue;
      const ang = L * 2.4 + i, rr = R * (.35 + .4 * ((L * 5 + i) % 3) / 3);
      const lx = cx + Math.cos(ang) * rr, ly = cy + Math.sin(ang) * rr * .85, col = ['#ff3a3a', '#3fd36a', '#fff6c0'][L % 3];
      dot(lx, ly, 1.3, `rgba(${rgbOf(col)},.3)`); dot(lx, ly, .55, col);
    }
  }
  const lamps = [[8, 4], [8, 12], [16, 4], [16, 12], [8, 19.4], [16, 19.4], [23.6, 20], [3.5, 22.1]];
  // Garden strips (add-ons not in this licence): a bush at each end, flower pots in between.
  function makePlant(sd, flowers) {
    // same autumn-orange foliage as the office trees
    seed = sd; const pix = []; const greens = ['#ff8a1f', '#ffa53a', '#e8701a', '#d9631a'];
    const petals = ['#fff1dc', '#ffe2a6', '#ff5a4f', '#ffc062'];
    const rx = flowers ? 4.2 : 5.6, ry = flowers ? 3.2 : 4.4, cy = flowers ? -9 : -9.5;
    for (let dy = -15; dy <= -4; dy++) for (let dx = -6; dx <= 6; dx++) {
      const e = (dx / rx) ** 2 + ((dy - cy) / ry) ** 2; if (e >= 1 || srand() < .08) continue;
      pix.push([dx, dy, flowers && srand() < .22 ? petals[Math.floor(srand() * petals.length)] : greens[Math.floor(srand() * greens.length)]]);
    }
    return pix;
  }
  GARDENS.forEach(([, a, b], gi) => {
    const mid = (a + b) / 2, spots = [[24.7, a + .8, false], [26.3, mid, true], [24.9, mid + .2, true], [26.2, b - .7, false]];
    if (b - a < 4) spots.splice(3, 1);   // the short strip gets one bush
    spots.forEach(([x, y, flowers], i) => {
      const pix = makePlant(40 + gi * 9 + i, flowers);
      add(x + y, () => {
        const [sx, sy] = iso(x, y);
        if (MODERN) {
          if (flowers) {
            pot(sx, sy, .8); foliage(sx, sy - 8.6, 3.6, true);
            for (let f = 0; f < 5; f++) { const a = f * 1.3 + i; dot(sx + Math.cos(a) * 2.2, sy - 8.8 + Math.sin(a) * 1.6, .75, ['#fff1dc', '#ffe2a6', '#ff5a4f', '#ffc062'][f % 4]); }
          } else { oval(sx, sy - .3, 4.6, 1.5, 'rgba(25,12,6,.25)'); foliage(sx, sy - 5.6, 4.8, true); }
          return;
        }
        if (flowers) { px(sx - 3, sy - 5, 6, 5, '#b45a24'); px(sx - 3, sy - 5, 6, 1, '#d47a3a'); px(sx - 2, sy - 1, 4, 1, '#8a4419'); }
        else { px(sx - 4, sy - 2, 8, 2, 'rgba(90,45,15,.35)'); }
        for (const [dx, dy, c] of pix) px(sx + dx, sy + dy + (flowers ? 0 : 3), 1, 1, c);
      });
    });
  });
  // Level 6: a "space for rent" board in each empty add-on garden (it opens when the add-on is licensed).
  GARDENS.forEach(([, a, b]) => {
    const x = 25.5, y = (a + b) / 2 - .9;
    add(x + y + .2, () => {
      const [sx, sy] = iso(x, y);
      px(sx, sy - 12, 1, 12, '#5a3a26');
      px(sx - 7, sy - 20, 15, 8, '#5a3a26'); px(sx - 6, sy - 19, 13, 6, '#fff1dc');
      px(sx - 5, sy - 18, 11, 1, '#d8282a'); px(sx - 5, sy - 16, 8, 1, '#3a2a22'); px(sx - 5, sy - 14, 10, 1, '#3a2a22');
    });
  });
  lamps.forEach(([x, y]) => add(x + y, () => {
    const [sx, sy] = iso(x, y);
    if (MODERN) {
      oval(sx, sy - .2, 2.2, .8, 'rgba(25,12,6,.3)'); oval(sx, sy - .5, 1.5, .55, '#3a2a22');
      line(sx, sy - .6, sx, sy - 20.5, '#3a2a22', .75);
      moved(sx, sy - 22, () => dot(0, 0, 1.75, grad('lamp', c => { const lg = c.createRadialGradient(-.4, -.6, .2, 0, 0, 1.9); lg.addColorStop(0, '#fffaf0'); lg.addColorStop(1, '#ffd58a'); return lg; })));
      return;
    }
    px(sx, sy - 20, 1, 20, '#3a2a22'); px(sx - 1, sy - 1, 3, 1, '#3a2a22'); px(sx - 1, sy - 23, 3, 3, '#ffe2a6');
  }));
  // Level 5: the stairs up to the Fun Floor, in the break-room corner (steps climb toward the back wall)
  for (let i = 0; i < 5; i++) addBox(13.9, 18.55 - i * .32, 0, 1.2, .32, 3 + i * 3, tone(i % 2 ? '#9a6440' : '#8a5636'));
  addBox(15.05, 17.2, 0, .1, 1.7, 17, tone('#3a2a22'));   // handrail post

  /* ---------- Level 5: the Fun Floor (2nd floor) scenery ---------- */
  const statics2 = [];
  const add2 = (k, draw) => statics2.push({ k, draw });
  const addBox2 = (x, y, z, w, d, h, c) => add2(x + w / 2 + y + d / 2, () => box(x, y, z, w, d, h, c));
  const floor2Cv = hiCanvas();
  {
    const prev = g; g = floor2Cv.getContext('2d');
    const a0 = iso(0, 0), b0 = iso(GX, 0), c0 = iso(GX, GY), d0 = iso(0, GY), T = 10;
    poly([d0, c0, [c0[0], c0[1] + T], [d0[0], d0[1] + T]], '#4b372b');
    poly([c0, b0, [b0[0], b0[1] + T], [c0[0], c0[1] + T]], '#382820');
    if (MODERN) poly([a0, b0, c0, d0], '#c5a783');
    const quad = (x0, y0, x1, y1, c) => poly([iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)], c);
    // corridors: warm wooden planks running front-to-back, staggered
    const PLANK = ['#cdb08c', '#c5a783', '#bfa07c'];
    for (let x = 0; x < GX; x++) for (let y = 0; y < GY; y++) quad(x, y, x + 1, y + 1, PLANK[(x * 2 + Math.floor((y + (x % 2) * 1.5) / 3)) % 3]);
    g.strokeStyle = 'rgba(110,70,40,.25)'; g.lineWidth = LW;
    for (let x = 1; x < GX; x++) { const a = iso(x, 0), b = iso(x, GY); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    for (const r of Object.values(ROOMS2)) {
      for (let x = r.x; x < r.x + r.w; x++) for (let y = r.y; y < r.y + r.h; y++) quad(x, y, x + 1, y + 1, (x + y) % 2 ? r.floor[0] : r.floor[1]);
      if (r.open) continue;
      g.strokeStyle = r.outdoor ? 'rgba(60,110,40,.8)' : rgba(r.accent, .75); g.lineWidth = LW; g.beginPath();
      const p1 = iso(r.x, r.y + r.h), p2 = iso(r.x + r.w, r.y + r.h), p3 = iso(r.x + r.w, r.y);
      g.moveTo(p1[0], p1[1] + .5); g.lineTo(p2[0], p2[1] + .5); g.lineTo(p3[0], p3[1] + .5); g.stroke();
    }
    // rugs / painted floors
    quad(11.4, 3.6, 16.6, 6.2, '#4f3a74'); quad(11.6, 3.8, 16.4, 6.0, '#5c4486');                 // gaming rug
    quad(20.6, 4.2, 26.4, 7.6, '#6e2c4e');                                                         // karaoke floor
    g.strokeStyle = 'rgba(255,255,255,.75)';                                                       // ping-pong court lines
    { const c = [iso(10.6, 10.6), iso(17.4, 10.6), iso(17.4, 15.4), iso(10.6, 15.4)]; g.beginPath(); g.moveTo(...c[0]); c.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); }
    quad(20.4, 13.6, 26.6, 15.6, '#4a4a72');                                                       // nap-room carpet
    quad(7.2, 20.0, 12.8, 25.8, '#b98a5a');                                                        // rooftop deck
    for (let y = 20.0; y < 25.8; y += .6) quad(7.2, y, 12.8, y + .06, '#9a6c42');
    seed = 7; for (let i = 0; i < 90; i++) { const x = 1.1 + srand() * 5.9, y = 19.1 + srand() * 6.7; const [a, b] = iso(x, y); px(a, b, 1, 1, srand() < .5 ? '#5f8f46' : '#9cc77a'); }   // grass tufts
    quad(17.0, 20.2, 23.4, 25.8, '#c2552a'); quad(17.3, 20.5, 23.1, 25.5, '#d46a34');              // lounge rug
    for (const [, , cx, cy] of DOORS2) quad(cx + .12, cy + .12, cx + .88, cy + .88, '#9a6440');
    // the stairwell going down
    quad(13.9, 17.2, 15.1, 18.9, '#1e1512');
    for (let i = 0; i < 5; i++) quad(13.9, 17.3 + i * .32, 15.1, 17.42 + i * .32, '#5a3a26');
    g = prev;
  }
  // Glass walls tinted with the room's colour; the rooftop gets a hedge instead, the lounge nothing.
  function drawWall2(w, accent) {
    const p1 = iso(w.x1, w.y1), p2 = iso(w.x2, w.y2), q1 = iso(w.x1, w.y1, WALLH), q2 = iso(w.x2, w.y2, WALLH);
    poly([p1, p2, q2, q1], rgba(accent, .1));
    if (MODERN) poly([iso(w.x1, w.y1, WALLH * .55), iso(w.x2, w.y2, WALLH * .75), iso(w.x2, w.y2, WALLH * .9), iso(w.x1, w.y1, WALLH * .7)], 'rgba(255,255,255,.06)');
    g.lineWidth = LW;
    g.strokeStyle = rgba(accent, .8); g.beginPath(); g.moveTo(q1[0], q1[1] + .5); g.lineTo(q2[0], q2[1] + .5); g.stroke();
    g.strokeStyle = 'rgba(255,226,180,.35)'; g.beginPath(); g.moveTo(p1[0], p1[1] - 4.5); g.lineTo(p2[0], p2[1] - 4.5); g.stroke();
    if (w.post) { g.strokeStyle = 'rgba(255,214,160,.55)'; g.beginPath(); g.moveTo(p1[0] + .5, p1[1]); g.lineTo(q1[0] + .5, q1[1]); g.stroke(); }
  }
  const HEDGE = { t: '#7fbf5e', l: '#4f8a3a', r: '#3f7230' };
  function hedge(x, y, w, d) {
    box(x, y, 0, w, d, 5, HEDGE);
    seed = Math.round(x * 13 + y * 7);
    for (let i = 0; i < 6; i++) { const [a, b] = iso(x + srand() * w, y + srand() * d, 5); px(a, b - 1, 1, 1, srand() < .5 ? '#a8dc84' : '#ff8a8a'); }
  }
  for (const [id, r] of Object.entries(ROOMS2)) {
    if (r.open) continue;
    for (let i = r.x; i < r.x + r.w; i++) {
      if (isDoor2(i, r.y, i, r.y - 1)) continue;
      const wl = { x1: i, y1: r.y, x2: i + 1, y2: r.y, post: (i - r.x) % 2 === 0 };
      add2(i + .5 + r.y - .6, r.outdoor ? () => hedge(i + .03, r.y, .94, .5) : () => drawWall2(wl, r.accent));
    }
    for (let j = r.y; j < r.y + r.h; j++) {
      if (isDoor2(r.x, j, r.x - 1, j)) continue;
      const wl = { x1: r.x, y1: j, x2: r.x, y2: j + 1, post: (j - r.y) % 2 === 0 };
      add2(r.x + j + .5 - .6, r.outdoor ? () => hedge(r.x, j + .03, .5, .94) : () => drawWall2(wl, r.accent));
    }
  }
  // Neon signs on the back walls (glow added in renderGlows).
  const glows2 = [];   // [x, y, z, radius, 'r,g,b', alpha, pulse]
  const ICONS = {
    cup: ['..#.#..', '.#.#...', '######.', '#####.#', '#####.#', '######.', '.####..'],
    pad: ['.#######.', '##.###.##', '#...#.#.#', '##.###.##', '.##...##.'],
    note: ['..####', '..#..#', '..#..#', '###.##', '###.##'],
    apple: ['...#..', '..#...', '.####.', '######', '######', '.####.'],
    paddle: ['.###.', '#####', '#####', '.###.', '..#..', '..#..'],
    moon: ['.###.', '##...', '#....', '#....', '##...', '.###.'],
  };
  function neon(x, y, z, icon, hex) {
    const pix = ICONS[icon];
    add2(x + y + .05, () => {
      const [sx, sy] = iso(x, y, z), w = pix[0].length, h = pix.length, x0 = Math.round(sx - w / 2), y0 = Math.round(sy - h / 2);
      if (MODERN) {   // an LED sign: a dark rounded plate, each lit cell a glowing dot
        rrect(x0 - 1.3, y0 - 1.3, w + 2.6, h + 2.6, 1.4, 'rgba(20,12,10,.7)');
        const pulse = REDUCE ? 1 : .82 + .18 * Math.sin(anim * 2.2 + x);
        pix.forEach((row, j) => [...row].forEach((c, i) => {
          if (c !== '#') return;
          dot(x0 + i + .5, y0 + j + .5, .75, `rgba(${rgbOf(hex)},${(.28 * pulse).toFixed(3)})`);
          dot(x0 + i + .5, y0 + j + .5, .4, hex);
        }));
        return;
      }
      px(x0 - 1, y0 - 1, w + 2, h + 2, 'rgba(20,12,10,.6)');
      pix.forEach((row, j) => [...row].forEach((c, i) => { if (c === '#') px(x0 + i, y0 + j, 1, 1, hex); }));
    });
    glows2.push([x, y, z, 14, rgbOf(hex), .5, false]);
  }
  neon(6.6, 1, 10, 'cup', '#ffb347');
  neon(10, 6.4, 9, 'pad', '#5fd3e6');
  neon(20, 3.0, 10, 'note', '#ff5aa8');
  neon(1, 13.6, 9, 'apple', '#86d993');
  neon(16.6, 10, 9, 'paddle', '#ffd34a');
  neon(20, 14.6, 8, 'moon', '#9fb4ff');

  // --- Coffee bar: back counter, espresso machine, cake case, chalk menu, café tables ---
  addBox2(1.3, 1.15, 0, 5.6, .9, 7, tone('#5a3426'));
  addBox2(1.3, 1.15, 7, 5.6, .9, .6, tone('#e8d2b0'));
  addBox2(1.7, 1.3, 7.6, 1.1, .6, 4.5, tone('#c9ccd0'));
  add2(2.25 + 1.9 + .01, () => { const [a, b] = iso(2.25, 1.9, 9); px(a - 1, b, 3, 2, '#3a2a22'); px(a, b + 2, 1, 1, '#fff4ea'); });
  addBox2(4.8, 1.3, 7.6, 1.6, .6, 3, { t: 'rgba(220,240,255,.35)', l: 'rgba(200,230,255,.3)', r: 'rgba(160,200,230,.3)' });
  add2(5.6 + 1.6 + .02, () => { for (let i = 0; i < 3; i++) { const [a, b] = iso(5.0 + i * .45, 1.6, 8.4); px(a - 1, b - 2, 3, 2, ['#ff8a8a', '#fff1dc', '#c9542a'][i]); } });
  addBox2(2.9, 1.03, 11, 3.2, .08, 5, tone('#2a2420'));
  add2(4.5 + 1.1 + .02, () => { for (let r = 0; r < 3; r++) { const [a, b] = iso(3.2, 1.12, 14.5 - r * 1.4); px(a, b, 10 + (r % 2) * 6, 1, '#f3ece4'); } });
  for (const [tx, ty] of [[2.3, 5.1], [5.2, 5.1]]) {
    addBox2(tx + .35, ty + .35, 0, .2, .2, 4.5, tone('#3a2a22'));
    addBox2(tx, ty, 4.5, .9, .9, .5, tone('#e8d2b0'));
    add2(tx + ty + 1.0, () => { const [a, b] = iso(tx + .45, ty + .45, 5); px(a - 1, b - 2, 2, 2, '#fff4ea'); });
  }
  addBox2(7.0, 1.3, 0, .8, .8, 4, tone('#b45a24')); addBox2(7.1, 1.4, 4, .6, .6, 6, tone('#5fa04a'));

  // --- Gaming room: big screen on the back wall (a little game plays on it), arcade cabinets, floor cushions ---
  addBox2(11.6, 1.2, 0, 4.4, .7, 3, tone('#2a2a33'));
  add2(13.8 + 1.55 + .01, () => { const [a, b] = iso(13.2, 1.9, 3); px(a, b - 1, 4, 1, REDUCE || Math.floor(anim * 2) % 2 ? '#5fd3e6' : '#2a8aa0'); });
  addBox2(11.3, 1.05, 4, 5, .12, 8, { t: '#1d1d1f', l: '#1d1d1f', r: '#1d1d1f' });
  add2(13.8 + 1.17 + .01, () => {
    const Y = 1.18;
    poly([iso(11.5, Y, 4.6), iso(16.1, Y, 4.6), iso(16.1, Y, 11.4), iso(11.5, Y, 11.4)], '#2b6cd8');
    poly([iso(11.5, Y, 4.6), iso(16.1, Y, 4.6), iso(16.1, Y, 6.4), iso(11.5, Y, 6.4)], '#3fae4a');
    const t = REDUCE ? .3 : (anim * .25) % 1;
    for (let i = 0; i < 3; i++) { const cx = 11.6 + ((t + i / 3) % 1) * 4.3; const [a, b] = iso(cx, Y, 9.5 + i); px(a, b, 3, 1, '#ffffff'); }
    const hop = REDUCE ? 0 : Math.abs(Math.sin(anim * 4)) * 2; const [a, b] = iso(12.6, Y, 6.4 + hop); px(a, b - 2, 2, 2, '#ff5a3a');
  });
  for (const cy of [2.3, 3.6]) {
    addBox2(10.2, cy, 0, .9, 1.0, 11, tone('#c0282a'));
    add2(10.65 + cy + .5 + .01, () => {
      const on = REDUCE || Math.floor(anim * 3 + cy) % 2;
      poly([iso(11.11, cy + .15, 6), iso(11.11, cy + .85, 6), iso(11.11, cy + .85, 9), iso(11.11, cy + .15, 9)], on ? '#5fd3e6' : '#3a9ab0');
      poly([iso(11.11, cy + .1, 10), iso(11.11, cy + .9, 10), iso(11.11, cy + .9, 11), iso(11.11, cy + .1, 11)], '#ffd34a');
    });
    glows2.push([11.1, cy + .5, 7.5, 10, '95,211,230', .35, false]);
  }
  for (const [cx, col] of [[12.4, '#ff8a2a'], [14.0, '#5fd3e6'], [15.6, '#ff5aa8']]) addBox2(cx - .45, 4.35, 0, .9, .9, 1.2, tone(col));
  addBox2(16.8, 1.3, 0, .8, .8, 4, tone('#b45a24')); addBox2(16.9, 1.4, 4, .6, .6, 6, tone('#5fa04a'));
  glows2.push([13.8, 1.2, 8, 34, '95,140,255', .35, true]);

  // --- Karaoke: stage with edge lights, lyrics screen, tall speakers, a booth, a disco ball ---
  addBox2(21, 1.1, 0, 5, 2.6, 1.5, tone('#7a2248'));
  add2(23.5 + 3.7 + .01, () => { for (let i = 0; i < 10; i++) { const [a, b] = iso(21.2 + i * .5, 3.7, 1.5); px(a, b - 1, 1, 1, (REDUCE || (Math.floor(anim * 4) + i) % 2) ? '#ffd34a' : '#ff5aa8'); } });
  addBox2(21.8, 1.04, 8, 3.4, .1, 5, tone('#1d1d1f'));
  add2(23.5 + 1.14 + .01, () => {
    const p = REDUCE ? .5 : (anim * .2) % 1;
    for (let r = 0; r < 2; r++) { const [a, b] = iso(22.1, 1.15, 11.6 - r * 1.8); px(a, b, 20, 1, '#f3ece4'); if (r === 0) px(a, b, Math.round(20 * p), 1, '#ff5aa8'); }
  });
  for (const sx of [20.2, 26.0]) {
    addBox2(sx, 1.2, 0, .8, .8, 9, tone('#1f1a1a'));
    add2(sx + .4 + 2.0 + .01, () => { for (const z of [2.5, 6]) { const [a, b] = iso(sx + .4, 2.01, z); px(a - 1, b - 2, 3, 3, '#4a3a3a'); px(a, b - 1, 1, 1, '#8a7a7a'); } });
  }
  addBox2(20.15, 4.6, 0, 1, 2.6, 2.2, tone('#ff5aa8'));
  addBox2(20.1, 4.6, 2.2, .3, 2.6, 3, tone('#d8408a'));
  addBox2(23.6, 5.6, 0, .8, .8, 3.5, tone('#3a2a22'));
  add2(24 + 6 + .5, () => { const [a, b] = iso(24, 6, 3.5); px(a - 2, b - 2, 1, 2, '#ffd34a'); px(a + 1, b - 2, 1, 2, '#5fd3e6'); });
  add2(23.5 + 4.5 + 3, () => {
    const [a, b] = iso(23.5, 4.5, 26);
    px(a, b - 18, 1, 8, '#6a6a70');
    px(a - 2, b - 10, 5, 5, '#c9ccd4'); px(a - 1, b - 11, 3, 1, '#c9ccd4'); px(a - 1, b - 5, 3, 1, '#c9ccd4');
    const k = REDUCE ? 0 : Math.floor(anim * 6) % 4;
    px(a - 2 + k, b - 9 + (k % 2) * 2, 1, 1, '#ffffff');
  });
  glows2.push([23.5, 2.4, 3, 30, '255,90,168', .3, true]);
  glows2.push([23.5, 1.1, 10.5, 16, '255,240,250', .2, false]);

  // --- Pantry: fridge, kitchen counter with upper cabinets + microwave, dining table, water dispenser ---
  addBox2(1.15, 10.15, 0, 1.2, 1, 12.5, tone('#dfe6ea'));
  add2(1.75 + 10.65 + .6, () => { const [a, b] = iso(2.35, 10.4, 9); px(a, b, 1, 4, '#8a8a90'); const [c, d] = iso(2.35, 10.4, 5); px(c, d, 1, 3, '#8a8a90'); });
  addBox2(2.6, 10.15, 0, 4.6, .8, 6.5, tone('#f2ede4'));
  addBox2(2.6, 10.15, 6.5, 4.6, .8, .5, tone('#9a6a40'));
  addBox2(2.8, 10.05, 10.5, 4.2, .35, 3, tone('#d9b98a'));
  addBox2(5.6, 10.25, 7, 1, .55, 2.2, tone('#3a3a40'));
  add2(6.1 + 10.8 + .01, () => { const [a, b] = iso(5.75, 10.81, 7.6); px(a, b - 2, 4, 2, '#ffd98a'); });
  add2(4 + 10.55 + .01, () => { const [a, b] = iso(3.4, 10.55, 7); px(a - 2, b - 1, 5, 1, '#9ab0bc'); });
  addBox2(2.8, 12.8, 0, 3, 1.3, 5, tone('#a8743e'));
  add2(4.3 + 13.45 + .02, () => { const [a, b] = iso(4.3, 13.45, 5); px(a - 2, b - 2, 5, 2, '#fff4ea'); px(a - 1, b - 3, 1, 1, '#ff5a3a'); px(a + 1, b - 3, 1, 1, '#ffd34a'); });
  for (const cx of [3.3, 4.7]) addBox2(cx, 12.25, 0, .6, .5, 3, tone('#c98a5a'));
  addBox2(2.2, 13.2, 0, .5, .6, 3, tone('#c98a5a'));
  addBox2(7.1, 10.4, 0, .6, .6, 8, tone('#e8f2f6'));
  addBox2(7.15, 10.45, 8, .5, .5, 2.5, { t: '#bfe6ff', l: '#7fc8ff', r: '#5aa8e0' });

  // --- Ping-pong: the table (legs, white lines, net), scoreboard, spectator bench, ball basket ---
  for (const [lx, ly] of [[12.0, 12.0], [15.8, 12.0], [12.0, 13.6], [15.8, 13.6]]) addBox2(lx, ly, 0, .2, .2, 3.8, tone('#2a2a2a'));
  addBox2(11.8, 11.8, 3.8, 4.4, 2.2, .7, { t: '#2f8a56', l: '#226a42', r: '#1a5534' });
  add2(14 + 12.9 + .05, () => {
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1;
    const c = [iso(11.9, 11.9, 4.5), iso(16.1, 11.9, 4.5), iso(16.1, 13.9, 4.5), iso(11.9, 13.9, 4.5)];
    g.beginPath(); g.moveTo(...c[0]); c.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.stroke();
    const n1 = iso(14, 11.8, 4.5), n2 = iso(14, 14, 4.5), n3 = iso(14, 14, 6), n4 = iso(14, 11.8, 6);
    poly([n1, n2, n3, n4], 'rgba(255,255,255,.55)');
  });
  addBox2(12.8, 10.05, 9, 2.4, .1, 3.5, tone('#1d1d1f'));
  add2(14 + 10.15 + .01, () => { const [a, b] = iso(13.2, 10.16, 11.5); px(a, b, 3, 4, '#ffd34a'); px(a + 5, b + 1, 1, 1, '#ffd34a'); px(a + 5, b + 3, 1, 1, '#ffd34a'); px(a + 8, b + 2, 3, 4, '#ffd34a'); });
  addBox2(10.15, 13.6, 0, .7, 2.2, 2.4, tone('#a8743e'));
  addBox2(17.0, 10.4, 0, .7, .7, 2.5, tone('#e8e0d4'));
  add2(17.35 + 10.75 + .5, () => { for (let i = 0; i < 4; i++) { const [a, b] = iso(17.15 + (i % 2) * .35, 10.55 + Math.floor(i / 2) * .3, 2.5); px(a, b - 1, 1, 1, '#ffffff'); } });

  // --- Nap pods: three hooded beds with a reading light, a soft carpet, a plant ---
  NAP_X.forEach((x0, i) => {
    addBox2(x0, 10.15, 0, 1.8, .45, 8, tone(['#7a8ad0', '#8a7ad0', '#6a9ad0'][i]));
    addBox2(x0, 10.15, 8, 1.8, 1.4, .6, tone(['#7a8ad0', '#8a7ad0', '#6a9ad0'][i]));
    addBox2(x0, 10.6, 0, 1.8, 2.1, 2.2, tone('#e8e4f0'));
    addBox2(x0 + .1, 10.65, 2.2, 1.6, .45, .8, tone('#fff4ea'));
    addBox2(x0 + .05, 11.5, 2.2, 1.7, 1.15, .3, tone('#5a6aa0'));
    glows2.push([x0 + .9, 10.7, 7, 10, '255,220,160', .35, false]);
  });
  addBox2(26.0, 14.8, 0, .7, .7, 4, tone('#b45a24')); addBox2(26.1, 14.9, 4, .5, .5, 6, tone('#5fa04a'));

  // --- Rooftop garden: string lights, sun loungers, deck table + parasol, BBQ, little trees ---
  for (const ly of [21.4, 23.5]) {
    addBox2(2.0, ly, 0, 2.2, 1.0, 1.6, tone('#f3ece4'));
    addBox2(2.0, ly, 1.6, .45, 1.0, 2.6, tone('#ff8a2a'));
  }
  addBox2(9.55, 22.25, 0, .2, .2, 4.5, tone('#3a2a22'));
  addBox2(9.1, 21.8, 4.5, 1.1, 1.1, .5, tone('#e8d2b0'));
  addBox2(9.6, 22.3, 5, .1, .1, 11, tone('#3a2a22'));
  add2(9.65 + 22.35 + 2.5, () => {
    poly([iso(8.4, 21.1, 16), iso(10.9, 21.1, 16), iso(10.9, 23.6, 16), iso(8.4, 23.6, 16)], '#ff8a2a');
    poly([iso(9.2, 21.1, 16.01), iso(10.1, 21.1, 16.01), iso(10.1, 23.6, 16.01), iso(9.2, 23.6, 16.01)], '#fff4ea');
    const [a, b] = iso(9.65, 22.35, 17); px(a - 1, b - 2, 2, 2, '#c75d22');
  });
  addBox2(10.9, 19.6, 0, .9, .6, 5, tone('#2a2420'));
  add2(11.35 + 19.9 + .5, () => { for (let i = 0; i < 3; i++) { const [a, b] = iso(11.05 + i * .3, 19.9, 5); px(a, b - 1, 2, 1, (REDUCE || (Math.floor(anim * 5) + i) % 2) ? '#ff5a3a' : '#ffb347'); } });
  glows2.push([11.35, 19.9, 6, 12, '255,100,40', .4, true]);
  const ROOF_TREES = [[1.7, 25.3], [12.3, 25.3], [6.8, 25.4]];
  ROOF_TREES.forEach(([x, y], i) => add2(x + y, () => {
    const [sx, sy] = iso(x, y);
    px(sx - 3, sy - 4, 6, 4, '#b45a24'); px(sx - 3, sy - 4, 6, 1, '#d47a3a'); px(sx - 1, sy - 8, 2, 4, '#6b3f22');
    for (const [dx, dy, c] of TREE_PIX[(i + 1) % 4]) { if (Math.abs(dx) > 5 || dy < -17) continue; px(sx + dx, sy + dy + 3, 1, 1, c); }
  }));
  // string lights: posts at the corners, a sagging line of bulbs between them
  const POSTS = [[1.3, 19.3], [7.0, 19.3], [12.7, 19.3], [12.7, 25.7]];
  POSTS.forEach(([x, y]) => addBox2(x - .06, y - .06, 0, .12, .12, 17, tone('#3a2a22')));
  const BULBS = [];
  for (let s = 0; s < POSTS.length - 1; s++) {
    const [ax, ay] = POSTS[s], [bx, by] = POSTS[s + 1];
    for (let t = .08; t < 1; t += .12) BULBS.push([ax + (bx - ax) * t, ay + (by - ay) * t, 17 - Math.sin(Math.PI * t) * 3.5]);
  }
  add2(60, () => {
    g.strokeStyle = 'rgba(40,28,22,.8)'; g.lineWidth = 1;
    for (let s = 0; s < POSTS.length - 1; s++) {
      const [ax, ay] = POSTS[s], [bx, by] = POSTS[s + 1]; g.beginPath();
      for (let t = 0; t <= 1.001; t += .1) { const [a, b] = iso(ax + (bx - ax) * t, ay + (by - ay) * t, 17 - Math.sin(Math.PI * t) * 3.5); t ? g.lineTo(a, b) : g.moveTo(a, b); }
      g.stroke();
    }
    BULBS.forEach(([x, y, z], i) => { const [a, b] = iso(x, y, z); px(a, b + 1, 1, 1, (REDUCE || (Math.floor(anim * 2) + i) % 4) ? ['#ffe2a6', '#ff8a8a', '#a8dc84'][i % 3] : '#6a4a30'); });
  });
  BULBS.forEach(([x, y, z], i) => { if (i % 2 === 0) glows2.push([x, y, z, 7, '255,214,150', .35, false]); });

  // --- Lounge (open, no walls): sofa facing you, coffee table, vending machines, claw machine, bean bags ---
  addBox2(17.6, 22.95, 0, 5, .45, 5, tone('#c75d22'));
  addBox2(17.6, 23.4, 0, 5, 1.1, 2.2, tone('#e2702a'));
  addBox2(17.3, 22.95, 0, .3, 1.55, 3.5, tone('#c75d22')); addBox2(22.6, 22.95, 0, .3, 1.55, 3.5, tone('#c75d22'));
  addBox2(18.4, 24.95, 0, 3, .7, 2, tone('#5a3a26'));
  add2(19.9 + 25.3 + .02, () => { const [a, b] = iso(19.4, 25.3, 2); px(a, b - 2, 2, 2, '#ff5a3a'); const [c, d] = iso(20.6, 25.3, 2); px(c, d - 3, 3, 2, '#ffd34a'); });
  for (const [vx, body] of [[24.4, '#e8423f'], [25.65, '#2a7ab0']]) {
    addBox2(vx, 19.3, 0, 1.1, .9, 12, tone(body));
    add2(vx + .55 + 19.75 + .02, () => {
      poly([iso(vx + .1, 20.21, 4), iso(vx + .8, 20.21, 4), iso(vx + .8, 20.21, 11), iso(vx + .1, 20.21, 11)], '#fff6e6');
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const [a, b] = iso(vx + .2 + c * .22, 20.22, 9.5 - r * 2); px(a, b, 1, 2, ['#ff5a3a', '#3fc85e', '#ffd34a', '#5fd3e6'][(r + c) % 4]); }
    });
    glows2.push([vx + .55, 20.2, 8, 14, '255,240,220', .3, false]);
  }
  addBox2(25.9, 22.6, 0, 1.1, 1.1, 5, tone('#ff5aa8'));
  addBox2(25.9, 22.6, 5, 1.1, 1.1, 6, { t: 'rgba(220,240,255,.25)', l: 'rgba(200,230,255,.28)', r: 'rgba(160,200,230,.28)' });
  addBox2(25.9, 22.6, 11, 1.1, 1.1, 1.5, tone('#ff5aa8'));
  add2(26.45 + 23.15 + .6, () => {
    const sw = REDUCE ? 0 : Math.round(Math.sin(anim * 1.5) * 2);
    const [a, b] = iso(26.45, 23.15, 10.5); px(a + sw, b, 1, 3, '#c9ccd4'); px(a - 1 + sw, b + 3, 3, 1, '#c9ccd4');
    for (let i = 0; i < 4; i++) { const [c, d] = iso(26.1 + (i % 2) * .5, 22.9 + Math.floor(i / 2) * .5, 5.4); px(c, d - 2, 2, 2, ['#ffd34a', '#5fd3e6', '#ff8a2a', '#a8dc84'][i]); }
  });
  glows2.push([26.45, 23.15, 12, 14, '255,90,168', .3, true]);
  addBox2(23.4, 24.6, 0, .9, .9, 1.4, tone('#5fd3e6'));
  addBox2(16.3, 25.0, 0, .8, .8, 4, tone('#b45a24')); addBox2(16.4, 25.1, 4, .6, .6, 7, tone('#5fa04a'));

  // --- Stairwell railings (open on the side you step off) ---
  addBox2(13.85, 17.15, 0, .08, 1.8, 6, { t: '#3a2a22', l: '#5a3a26', r: '#3a2a22' });
  addBox2(15.1, 17.15, 0, .08, 1.8, 6, { t: '#3a2a22', l: '#5a3a26', r: '#3a2a22' });
  addBox2(13.85, 18.9, 0, 1.33, .08, 6, { t: '#3a2a22', l: '#5a3a26', r: '#3a2a22' });

  /* ---------- Sprites ---------- */
  function acc(a, X, y) {
    switch (a) {
      // Level 6 visitors
      case 'laptop': px(X + 4, y - 6, 8, 1, '#c9ccd4'); px(X + 5, y - 11, 6, 5, '#3a3a44'); px(X + 6, y - 10, 4, 3, '#5fd3e6'); break;
      case 'parcel': px(X - 5, y - 10, 10, 6, '#c98a4a'); px(X - 5, y - 10, 10, 1, '#e0a868'); px(X - 1, y - 10, 2, 6, '#e8d2a0'); break;
      case 'film': px(X + 4, y - 11, 5, 5, '#2a2a2a'); px(X + 5, y - 10, 3, 3, '#8a8a90'); px(X + 6, y - 9, 1, 1, '#2a2a2a'); break;
      case 'pinbox': px(X + 4, y - 13, 5, 7, '#ffffff'); px(X + 4, y - 13, 5, 1, '#e60023'); px(X + 5, y - 11, 3, 3, '#e60023'); break;
      case 'phone2': px(X + 5, y - 11, 3, 5, '#ee4d2d'); px(X + 6, y - 10, 1, 3, '#fff4ea'); break;
      case 'clipboard': px(X + 5, y - 9, 3, 4, '#c98a4a'); px(X + 6, y - 10, 1, 1, '#8a8a8a'); px(X + 5, y - 8, 3, 1, '#fff3e2'); break;
      case 'quill': px(X + 5, y - 13, 1, 7, '#fff6e4'); px(X + 6, y - 14, 1, 4, '#ffd9a8'); px(X + 5, y - 6, 1, 1, '#3b241c'); break;
      case 'palette': px(X - 9, y - 8, 4, 3, '#e8b27a'); px(X - 8, y - 8, 1, 1, '#ff5a4f'); px(X - 7, y - 7, 1, 1, '#4fb3ff'); px(X - 6, y - 8, 1, 1, '#86d993'); break;
      case 'beret': px(X - 6, y - 23, 11, 2, '#3a2420'); px(X - 4, y - 24, 6, 1, '#3a2420'); px(X + 5, y - 9, 4, 3, '#2a2a2a'); px(X + 5, y - 10, 4, 1, '#f2f2f2'); px(X + 6, y - 10, 1, 1, '#2a2a2a'); px(X + 8, y - 10, 1, 1, '#2a2a2a'); break;
      case 'headphones': px(X - 6, y - 22, 12, 1, '#2a1d18'); px(X - 7, y - 21, 1, 5, '#2a1d18'); px(X + 6, y - 21, 1, 5, '#2a1d18'); px(X - 8, y - 16, 2, 4, '#2a1d18'); px(X + 6, y - 16, 2, 4, '#2a1d18'); break;
      case 'glasses': px(X - 4, y - 15, 3, 1, '#2a1d18'); px(X + 1, y - 15, 3, 1, '#2a1d18'); px(X - 1, y - 14, 2, 1, '#2a1d18'); break;
      case 'phone': px(X + 5, y - 9, 2, 4, '#1a1412'); px(X + 5, y - 9, 2, 2, '#5fd3e6'); break;
      case 'pin': px(X - 5, y - 21, 2, 2, '#e8423f'); px(X - 4, y - 19, 1, 1, '#9a2a28'); px(X - 9, y - 8, 3, 4, '#fff3e2'); px(X - 8, y - 7, 1, 1, '#e8423f'); break;
      case 'bag': px(X + 5, y - 8, 4, 4, '#ff7a1a'); px(X + 6, y - 10, 2, 1, '#c4500f'); px(X + 5, y - 9, 1, 1, '#c4500f'); px(X + 8, y - 9, 1, 1, '#c4500f'); break;
      case 'mug': px(X + 5, y - 8, 3, 3, '#fff1e0'); px(X + 8, y - 7, 1, 1, '#fff1e0'); px(X - 2, y - 22, 5, 1, '#ffcf4a'); px(X - 2, y - 23, 1, 1, '#ffcf4a'); px(X, y - 23, 1, 1, '#ffcf4a'); px(X + 2, y - 23, 1, 1, '#ffcf4a'); break;
      case 'clapper': px(X + 5, y - 9, 4, 3, '#2a2a2a'); px(X + 5, y - 10, 4, 1, '#ffb347'); break;
      case 'scissors': px(X + 5, y - 10, 1, 4, '#d8d8d8'); px(X + 7, y - 10, 1, 4, '#d8d8d8'); px(X + 5, y - 6, 3, 1, '#ff7a1a'); break;
      case 'magnifier': px(X + 5, y - 12, 4, 1, '#2a1d18'); px(X + 5, y - 9, 4, 1, '#2a1d18'); px(X + 4, y - 11, 1, 2, '#2a1d18'); px(X + 9, y - 11, 1, 2, '#2a1d18'); px(X + 5, y - 11, 4, 2, '#bfe6f2'); px(X + 5, y - 11, 1, 1, '#ffffff'); px(X + 8, y - 8, 1, 3, '#6b3f22'); px(X - 5, y - 9, 8, 1, '#ff5a3a'); break;
    }
  }
  const hashOf = d => { const s = d.id || d.name || ''; let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997; return h / 97; };
  // Modern staff: a smooth vector person on the same footprint as the pixel sprite (feet at Y,
  // ~24 tall) so desks, progress bars and bubbles line up. Alive: legs + arms swing on a walk, a
  // quick bounce while working / playing, slow breathing at rest, and a blink every few seconds.
  function spriteModern(X, Y, d, o) {
    const t = REDUCE ? 0 : anim, hid = hashOf(d);
    const hair = d.hair || '#f3ece4', hairD = shade(hair, -.3), skin = '#ffdcc2', skinD = '#f0bd9c';
    const jacket = d.jacket || '#8a8a8a', jD = shade(jacket, -.3), pants = shade(jacket, -.64);
    const lift = o.walk ? Math.abs(Math.cos(o.phase || 0)) * .55
      : o.bobOn ? (Math.sin(t * 9 + hid) * .5 + .5) * .9
      : o.sleep ? 0 : (Math.sin(t * 1.6 + hid) * .5 + .5) * .3;
    const y = Y - lift, hs = d.style || 'bob', crop = hs === 'short' || hs === 'spiky';
    oval(X, Y - .2, 5.2, 1.6, 'rgba(30,14,6,.3)');
    // legs + shoes (a step lifts the forward foot a little)
    const sw = o.walk ? Math.sin(o.phase || 0) : 0;
    const lf = X - 1.35 + sw * 1.1, rf = X + 1.35 - sw * 1.1, lu = sw > 0 ? sw * .7 : 0, ru = sw < 0 ? -sw * .7 : 0;
    line(X - 1.25, y - 5.6, lf, Y - 1.3 - lu, pants, 1.9);
    line(X + 1.25, y - 5.6, rf, Y - 1.3 - ru, pants, 1.9);
    oval(lf, Y - .75 - lu, 1.35, .75, '#2a1a14'); oval(rf, Y - .75 - ru, 1.35, .75, '#2a1a14');
    // hair that falls behind the body
    if (hs === 'long') rrect(X - 5.3, y - 21, 10.6, 12.2, 4.2, hairD);
    if (hs === 'ponytail') oval(X + 4.5, y - 15.4, 1.4, 3.3, hairD);
    // body: a rounded jacket lit from the left, a shirt collar
    moved(X, y, () => rrect(-4.3, -12.6, 8.6, 7.6, 2.6, grad(`jk${jacket}`, c => { const tg = c.createLinearGradient(0, -12.6, 0, -5); tg.addColorStop(0, jacket); tg.addColorStop(1, jD); return tg; })));
    rrect(X - 4.3, y - 12.6, 3, 7.6, 2.2, 'rgba(255,255,255,.1)');
    g.beginPath(); g.moveTo(X - 1.5, y - 12.5); g.lineTo(X, y - 10.2); g.lineTo(X + 1.5, y - 12.5); g.closePath(); g.fillStyle = '#fff3e6'; g.fill();
    if (d.extra === 'scarf') { rrect(X - 3.7, y - 13.5, 7.4, 1.9, .95, '#8a2a4a'); rrect(X + 1.4, y - 12.2, 1.5, 3.6, .7, '#7a2240'); }
    // arms
    const arm = (sx, hx, hy) => { line(sx, y - 11.3, hx, hy, jacket, 1.75); dot(hx, hy + .2, .85, skin); };
    if (o.stretch) { arm(X - 3.7, X - 5.3, y - 17.6); arm(X + 3.7, X + 5.3, y - 17.6); }
    else if (o.walk) { arm(X - 3.8, X - 4.6 - sw * 1.1, y - 6.6); arm(X + 3.8, X + 4.6 + sw * 1.1, y - 6.6); }
    else if (o.bobOn) { const k = Math.sin(t * 14 + hid) * .35; arm(X - 3.8, X - 2.3, y - 7.5 + k); arm(X + 3.8, X + 2.3, y - 7.5 - k); }
    else { arm(X - 3.8, X - 4.7, y - 6.4); arm(X + 3.8, X + 4.7, y - 6.4); }
    // neck, ears, head
    rrect(X - 1, y - 14.1, 2, 2.1, .6, skinD);
    const hx = X, hy = y - 17.3, hr = 4.6;
    if (hs === 'bun') dot(hx, hy - hr - 1.1, 2.1, hairD);
    dot(hx - 4.45, hy + .7, .9, skinD); dot(hx + 4.45, hy + .7, .9, skinD);
    moved(hx, hy, () => dot(0, 0, hr, grad('face', c => { const fg = c.createRadialGradient(-1.4, -1.7, .4, 0, 0, hr); fg.addColorStop(0, '#ffeadb'); fg.addColorStop(1, skin); return fg; })));
    // hair: the crown arc + a fringe across the forehead
    g.beginPath();
    g.arc(hx, hy - .3, hr + .35, Math.PI * (crop ? 1.04 : .94), Math.PI * (crop ? 1.96 : 2.06));
    g.quadraticCurveTo(hx + 1.6, hy - (crop ? 3.3 : 2.3), hx - .6, hy - (crop ? 2.7 : 1.5));
    g.quadraticCurveTo(hx - 2.8, hy - (crop ? 2.5 : 1.7), hx - hr - .3, hy + (crop ? -1.1 : .7));
    g.closePath(); g.fillStyle = hair; g.fill();
    if (hs === 'bob' || hs === 'long' || hs === 'ponytail' || hs === 'bun') {
      const drop = hs === 'long' ? 6.6 : hs === 'bob' ? 3.8 : 1.6;
      rrect(hx - hr - .55, hy - 1.2, 2.1, drop + 1.2, 1, hair); rrect(hx + hr - 1.55, hy - 1.2, 2.1, drop + 1.2, 1, hair);
    }
    if (hs === 'spiky') for (const s of [-2.6, 0, 2.6]) {
      g.beginPath(); g.moveTo(hx + s - 1.2, hy - hr + .9); g.lineTo(hx + s + .3, hy - hr - 2.3); g.lineTo(hx + s + 1.2, hy - hr + .9); g.closePath(); g.fillStyle = hair; g.fill();
    }
    g.beginPath(); g.arc(hx, hy - .3, hr - .5, Math.PI * 1.18, Math.PI * 1.42); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .55; g.lineCap = 'round'; g.stroke();
    if (d.extra === 'streak') { line(hx + 1.5, hy - 4.5, hx + 2.3, hy - 1.9, '#25f4ee', .9); line(hx - 2.3, hy - 4.2, hx - 1.9, hy - 2.3, '#fe2c55', .7); }
    // face: eyes (with a catchlight, closed on a blink or asleep), cheeks, mouth by mood
    const ey = hy + .55, blink = o.sleep || (!REDUCE && (t + hid * 1.37) % 4.3 < .14);
    if (blink) { line(hx - 2.2, ey, hx - 1, ey, '#3b241c', .45); line(hx + 1, ey, hx + 2.2, ey, '#3b241c', .45); }
    else {
      oval(hx - 1.6, ey, .58, .8, '#2b1a14'); oval(hx + 1.6, ey, .58, .8, '#2b1a14');
      dot(hx - 1.42, ey - .32, .2, '#ffffff'); dot(hx + 1.78, ey - .32, .2, '#ffffff');
    }
    if (d.extra === 'bags') { line(hx - 2.2, ey + 1.1, hx - 1, ey + 1.1, 'rgba(150,80,90,.55)', .35); line(hx + 1, ey + 1.1, hx + 2.2, ey + 1.1, 'rgba(150,80,90,.55)', .35); }
    dot(hx - 2.95, hy + 2.05, .85, 'rgba(255,120,110,.33)'); dot(hx + 2.95, hy + 2.05, .85, 'rgba(255,120,110,.33)');
    g.beginPath();
    if (o.mood === 'stressed') { g.moveTo(hx - .8, hy + 2.8); g.lineTo(hx + .8, hy + 2.55); }
    else if (o.sleep) g.arc(hx, hy + 2.7, .35, 0, Math.PI * 2);
    else { const wd = o.mood === 'happy' ? 1.3 : .85; g.moveTo(hx - wd, hy + 2.25); g.quadraticCurveTo(hx, hy + (o.mood === 'happy' ? 3.5 : 2.95), hx + wd, hy + 2.25); }
    g.strokeStyle = '#7a3a30'; g.lineWidth = .42; g.lineCap = 'round'; g.stroke();
    if (d.extra === 'shades') {
      rrect(hx - 3, ey - .95, 2.5, 1.65, .65, '#1a1412'); rrect(hx + .5, ey - .95, 2.5, 1.65, .65, '#1a1412');
      line(hx - .5, ey - .55, hx + .5, ey - .55, '#1a1412', .35); line(hx - 2.6, ey - .55, hx - 1.7, ey - .55, 'rgba(255,255,255,.35)', .25);
    }
    // headwear: a cap, a Santa hat in December, or the orange bow
    if (d.hat && !DECEMBER) {
      g.beginPath(); g.ellipse(hx, hy - 2.3, 5, 3.5, 0, Math.PI, Math.PI * 2); g.closePath(); g.fillStyle = d.hat; g.fill();
      rrect(hx - .8, hy - 2.85, 6.4, 1.15, .55, shade(d.hat, -.3)); dot(hx, hy - 5.7, .55, '#ffcf4a');
    }
    if (DECEMBER && d.acc !== 'beret') {
      g.beginPath(); g.moveTo(hx - 4.9, hy - 2.7); g.quadraticCurveTo(hx - 1, hy - 9.6, hx + 4.7, hy - 7.9); g.quadraticCurveTo(hx + 2.4, hy - 5.1, hx + 4.9, hy - 2.7); g.closePath();
      g.fillStyle = '#d8282a'; g.fill();
      rrect(hx - 5.2, hy - 3.7, 10.4, 1.95, .97, '#fff4ea'); dot(hx + 4.8, hy - 7.9, 1.05, '#ffffff');
    }
    if (!d.noBow && !DECEMBER) {
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + 2.7, hy - 4.5); g.lineTo(hx + 2.7 + s * 1.5, hy - 5.4); g.lineTo(hx + 2.7 + s * 1.5, hy - 3.6); g.closePath(); g.fillStyle = '#ff7a1a'; g.fill(); }
      dot(hx + 2.7, hy - 4.5, .45, '#c4500f');
    }
    if (o.mood === 'stressed') { g.beginPath(); g.moveTo(hx + 5.2, hy - 2.6); g.quadraticCurveTo(hx + 6.1, hy - .9, hx + 5.2, hy - .5); g.quadraticCurveTo(hx + 4.3, hy - .9, hx + 5.2, hy - 2.6); g.fillStyle = '#7fc8ff'; g.fill(); }
    if (d.extra === 'banana') { g.beginPath(); g.arc(X + 5.6, y - 8.6, 1.5, Math.PI * .1, Math.PI * .9); g.strokeStyle = '#ffe14a'; g.lineWidth = .9; g.stroke(); }
    accModern(d.acc, X, y, hx, hy, hr, ey);
  }
  // Modern versions of what each person carries / wears; anything else falls back to acc().
  function accModern(a, X, y, hx, hy, hr, ey) {
    switch (a) {
      case 'glasses':
        g.strokeStyle = '#2a1d18'; g.lineWidth = .32;
        g.beginPath(); g.arc(hx - 1.6, ey, 1.25, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(hx + 1.6, ey, 1.25, 0, Math.PI * 2); g.stroke();
        line(hx - .35, ey - .2, hx + .35, ey - .2, '#2a1d18', .32); break;
      case 'headphones':
        g.beginPath(); g.arc(hx, hy - .2, hr + .9, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = '#2a1d18'; g.lineWidth = .9; g.stroke();
        rrect(hx - hr - 1.3, hy - .8, 1.8, 3, .8, '#2a1d18'); rrect(hx + hr - .5, hy - .8, 1.8, 3, .8, '#2a1d18');
        dot(hx - hr - .4, hy + .7, .45, '#ff5a3a'); dot(hx + hr + .4, hy + .7, .45, '#ff5a3a'); break;
      case 'beret':
        g.save(); g.translate(hx - .6, hy - 4.4); g.rotate(-.18); oval(0, 0, 5.2, 1.75, '#3a2420'); g.restore();
        dot(hx - .2, hy - 6.1, .5, '#3a2420');
        rrect(X + 4.4, y - 9.8, 3.8, 2.7, .6, '#2a2a2a'); dot(X + 6.3, y - 8.45, .8, '#8a8a90'); dot(X + 6.3, y - 8.45, .35, '#1a1a1a'); break;
      case 'magnifier':
        line(X + 5, y - 6.6, X + 6.4, y - 8.6, '#6b3f22', .7);
        g.beginPath(); g.arc(X + 7.2, y - 9.8, 1.5, 0, Math.PI * 2); g.fillStyle = 'rgba(191,230,242,.75)'; g.fill(); g.strokeStyle = '#2a1d18'; g.lineWidth = .45; g.stroke(); break;
      case 'mug': {
        rrect(X + 4.5, y - 8.6, 2.6, 2.9, .5, '#fff1e0');
        g.beginPath(); g.arc(X + 7.2, y - 7.2, .75, -Math.PI / 2, Math.PI / 2); g.strokeStyle = '#fff1e0'; g.lineWidth = .45; g.stroke();
        // the boss's little gold crown
        const cy = hy - hr - .3;
        g.beginPath(); g.moveTo(hx - 2.2, cy + 1); g.lineTo(hx - 2.2, cy - .8); g.lineTo(hx - 1.1, cy + .1); g.lineTo(hx, cy - 1.2); g.lineTo(hx + 1.1, cy + .1); g.lineTo(hx + 2.2, cy - .8); g.lineTo(hx + 2.2, cy + 1); g.closePath();
        g.fillStyle = '#ffcf4a'; g.fill(); break;
      }
      case 'clipboard': rrect(X + 4.3, y - 10, 3.4, 4.4, .5, '#c98a4a'); rrect(X + 4.75, y - 9.3, 2.5, 3.2, .3, '#fff3e2'); rrect(X + 5.4, y - 10.4, 1.2, .8, .3, '#8a8a8a'); break;
      case 'quill': g.beginPath(); g.moveTo(X + 5, y - 6); g.quadraticCurveTo(X + 7.4, y - 10, X + 6.2, y - 14); g.quadraticCurveTo(X + 5.4, y - 10, X + 5, y - 6); g.fillStyle = '#fff6e4'; g.fill(); break;
      case 'palette': oval(X - 6, y - 7.6, 2.4, 1.6, '#e8b27a'); dot(X - 6.9, y - 8, .45, '#ff5a4f'); dot(X - 5.9, y - 8.3, .45, '#4fb3ff'); dot(X - 5, y - 7.7, .45, '#86d993'); break;
      case 'phone': rrect(X + 4.6, y - 9.4, 2, 3.4, .5, '#1a1412'); rrect(X + 4.9, y - 9, 1.4, 2.4, .3, '#5fd3e6'); break;
      case 'pin': dot(hx - 3, hy - 3.4, .8, '#e8423f'); rrect(X - 8.6, y - 8.6, 3, 3.8, .4, '#fff3e2'); dot(X - 7.1, y - 7.6, .5, '#e8423f'); break;
      case 'bag':
        rrect(X + 4.4, y - 8.6, 3.6, 3.6, .6, '#ff7a1a');
        g.beginPath(); g.arc(X + 6.2, y - 8.6, 1.05, Math.PI, 0); g.strokeStyle = '#c4500f'; g.lineWidth = .45; g.stroke(); break;
      case 'clapper': rrect(X + 4.4, y - 9.2, 3.8, 2.8, .4, '#2a2a2a'); rrect(X + 4.4, y - 10.2, 3.8, .9, .3, '#ffb347'); break;
      case 'scissors':
        line(X + 5, y - 6.4, X + 7.2, y - 10.4, '#d8d8d8', .5); line(X + 7, y - 6.4, X + 5.4, y - 10.4, '#d8d8d8', .5);
        dot(X + 5, y - 6.2, .6, '#ff7a1a'); dot(X + 7, y - 6.2, .6, '#ff7a1a'); break;
      default: acc(a, X, y);
    }
  }
  function sprite(X, Y, d, o) {
    if (SMOOTH) return spriteModern(X, Y, d, o);
    X = Math.round(X); Y = Math.round(Y);
    const hair = d.hair || '#f3ece4', hairD = d.hair ? shade(d.hair, -.35) : '#cdbfb2', skin = '#ffdcc2', jD = shade(d.jacket, -.3), leg = '#3a2620', eye = '#3b241c';
    g.fillStyle = 'rgba(40,20,10,.35)'; g.fillRect(X - 5, Y - 1, 10, 2);
    const y = Y - (o.bob || 0);
    const step = o.walk ? (Math.sin(o.phase) > 0 ? 1 : 0) : -1;
    px(X - 3, y - 4, 2, step === 1 ? 3 : 4, leg); px(X + 1, y - 4, 2, step === 0 ? 3 : 4, leg);
    px(X - 4, Y - 1, 3, 1, '#2a1a14'); px(X + 1, Y - 1, 3, 1, '#2a1a14');
    px(X - 4, y - 10, 8, 6, d.jacket); px(X - 4, y - 5, 8, 1, jD); px(X - 1, y - 10, 2, 4, '#fff3e6');
    if (o.stretch) { px(X - 6, y - 17, 1, 8, d.jacket); px(X + 5, y - 17, 1, 8, d.jacket); px(X - 6, y - 18, 1, 1, skin); px(X + 5, y - 18, 1, 1, skin); }
    else { px(X - 5, y - 9, 1, 4, d.jacket); px(X + 4, y - 9, 1, 4, d.jacket); px(X - 5, y - 5, 1, 1, skin); px(X + 4, y - 5, 1, 1, skin); }
    // hair: bob (default), long, short, spiky, bun, ponytail
    const hs = d.style || 'bob', crop = hs === 'short' || hs === 'spiky';
    if (hs === 'bun') px(X - 2, y - 24, 5, 3, hair);
    if (hs === 'ponytail') px(X + 6, y - 19, 2, 7, hair);
    px(X - 5, y - 21, 10, 1, hair);
    if (crop) { px(X - 6, y - 20, 12, 5, hair); px(X - 6, y - 20, 1, 5, hairD); px(X - 5, y - 15, 1, 3, skin); px(X + 4, y - 15, 1, 3, skin); }
    else {
      const lock = hs === 'long' ? 7 : 3;
      px(X - 6, y - 20, 12, 8, hair); px(X - 6, y - 12, 2, lock, hair); px(X + 4, y - 12, 2, lock, hair);
      px(X - 6, y - 20, 1, 7 + lock, hairD);
    }
    if (hs === 'spiky') { px(X - 4, y - 23, 2, 2, hair); px(X - 1, y - 24, 2, 3, hair); px(X + 2, y - 23, 2, 2, hair); }
    px(X - 5, y - 21, 3, 1, shade(hair, .4));
    px(X - 4, y - 16, 8, 5, skin); px(X - 4, y - 16, 8, 1, hair); px(X - 2, y - 15, 1, 1, hair); px(X + 1, y - 15, 1, 1, hair);
    if (o.sleep) { px(X - 3, y - 13, 2, 1, eye); px(X + 1, y - 13, 2, 1, eye); }
    else { px(X - 3, y - 14, 2, 2, eye); px(X + 1, y - 14, 2, 2, eye); px(X - 3, y - 14, 1, 1, '#ffffff'); px(X + 1, y - 14, 1, 1, '#ffffff'); }
    px(X - 4, y - 12, 1, 1, '#ff9f8a'); px(X + 3, y - 12, 1, 1, '#ff9f8a');
    // personal details
    switch (d.extra) {
      case 'shades': px(X - 4, y - 14, 3, 2, '#1a1412'); px(X + 1, y - 14, 3, 2, '#1a1412'); px(X - 1, y - 14, 2, 1, '#1a1412'); px(X - 4, y - 14, 1, 1, '#7a6a6a'); break;
      case 'bags': px(X - 3, y - 12, 2, 1, '#d99a84'); px(X + 1, y - 12, 2, 1, '#d99a84'); break;
      case 'scarf': px(X - 4, y - 11, 8, 2, '#8a2a4a'); px(X + 2, y - 9, 2, 3, '#7a2240'); break;
      case 'streak': px(X + 1, y - 20, 2, 4, '#25f4ee'); px(X - 3, y - 20, 1, 3, '#fe2c55'); break;
      case 'banana': px(X + 5, y - 8, 2, 1, '#ffe14a'); px(X + 6, y - 10, 1, 2, '#ffe14a'); px(X + 7, y - 11, 1, 1, '#ffe14a'); px(X + 7, y - 12, 1, 1, '#6b4a1a'); break;
    }
    if (d.hat && !DECEMBER) { px(X - 6, y - 23, 12, 3, d.hat); px(X - 6, y - 23, 12, 1, shade(d.hat, .25)); px(X + 2, y - 20, 6, 1, shade(d.hat, -.35)); px(X - 1, y - 22, 2, 1, '#ffcf4a'); }
    // December: a Santa hat (Flo keeps the beret — directors don't do hats)
    if (DECEMBER && d.acc !== 'beret') {
      px(X - 5, y - 24, 10, 3, '#d8282a'); px(X - 3, y - 26, 7, 2, '#d8282a'); px(X + 2, y - 27, 3, 1, '#d8282a');
      px(X - 6, y - 21, 12, 2, '#fff4ea'); px(X + 5, y - 28, 2, 2, '#ffffff');
    }
    // mood: a smile on a streak, a sweat drop when things keep failing
    if (o.mood === 'happy' && !o.sleep) px(X - 1, y - 12, 2, 1, '#c0504a');
    if (o.mood === 'stressed') { px(X + 5, y - 18, 1, 1, '#bfe6ff'); px(X + 5, y - 17, 2, 2, '#7fc8ff'); }
    if (!d.noBow && !DECEMBER) { px(X + 2, y - 22, 2, 2, '#ff7a1a'); px(X + 5, y - 22, 2, 2, '#ff7a1a'); px(X + 4, y - 21, 1, 1, '#c4500f'); }
    acc(d.acc, X, y);
  }
  function crystal(sx, sy, s = 1) {
    if (SMOOTH) {   // a faceted gem: lit left facet, shaded right facet, a sparkle
      const h = 8 * s, w = 2.6 * s, top = sy - h, mid = sy - h * .58;
      g.beginPath(); g.moveTo(sx, top); g.lineTo(sx - w, mid); g.lineTo(sx, sy); g.closePath(); g.fillStyle = '#ffd98a'; g.fill();
      g.beginPath(); g.moveTo(sx, top); g.lineTo(sx + w, mid); g.lineTo(sx, sy); g.closePath(); g.fillStyle = '#ff8a1f'; g.fill();
      g.beginPath(); g.moveTo(sx, top); g.lineTo(sx - w, mid); g.lineTo(sx, mid - h * .12); g.lineTo(sx + w, mid); g.closePath(); g.fillStyle = 'rgba(255,248,230,.55)'; g.fill();
      if (!REDUCE && Math.sin(anim * 3 + sx) > .6) { dot(sx - w * .3, top + h * .25, .45 * s, '#ffffff'); }
      return;
    }
    const rows = [1, 3, 3, 5, 5, 3, 3, 1];
    for (let i = 0; i < rows.length; i++) {
      const wdt = rows[i] * s, yy = sy - (rows.length - i) * s, xx = sx - Math.floor(wdt / 2), half = Math.ceil(wdt / 2);
      px(xx, yy, half, s, '#ffd98a'); px(xx + half, yy, wdt - half, s, '#ff8a1f');
    }
    px(sx - s, sy - 6 * s, s, s, '#fff8e6');
  }
  function glow(x, y, r, col, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* ---------- Shared helpers ---------- */
  function log(text, kind = '', time) { logs.unshift({ id: ++logId, time: time || hhmm(new Date(curMs())), text, kind }); if (logs.length > 60) logs.pop(); }
  const handPt = w => ({ x: w.def.home[0], y: w.def.home[1] + .8, z: w.def.deskZ + 4 });
  function fly(a, b, on, dur = 1.6) { flights.push({ a, b, t: 0, dur, on, trail: [] }); }
  // A finished post (or a failed one) is carried to the boss, who reacts when it lands.
  // The poster reacts at once; the boss only when the crystal (the message) actually arrives.
  // What the poster and the boss say about a failed post, read from the error text. A clear cause gets
  // its own words (and the fix); out of stock gets a joke from the boss.
  const STOCK_JOKES = [
    'Sold out? Our customers are too fast!',
    'Ubos na! Next product, please.',
    'Out of stock again? Must be good stuff.',
    'Sold out before we even posted. Impressive.',
    'Even the warehouse needs a break.',
    'Nakabili na lahat bago tayo. Galing!',
    'No stock, no problem. Coffee first.',
  ];
  // A post's little conversation: what the poster says, and the boss's answer when the crystal lands.
  const POSTED_PAIRS = [
    ['Posted, boss!', 'Ayos! Next one.'],
    ["It's live!", 'Ka-ching! Well, soon.'],
    ['Viral na ba?', 'Not yet. Give it an hour.'],
    ['FYP, here we come!', "Pack snacks, it's a long trip."],
    ['Algorithm, be nice.', 'The algorithm owes us one.'],
    ['Another banger!', 'Bangers pay the bills.'],
    ['Mic drop.', 'Pick it up, we have more.'],
    ['Go, little video, go!', 'Fly, my pretty, fly!'],
  ];
  const SCHEDULED_PAIRS = [
    ['Scheduled, boss!', 'Perfect timing.'],
    ['Booked a slot!', 'Smooth. Next!'],
    ['See you later, video!', "Don't be late, video."],
    ['Future me will thank me.', 'Future you owes me coffee.'],
    ['Set it and forget it.', "Please don't forget it."],
    ['Patience, little video.', 'Good things come to those who wait.'],
    ['Mamaya ka na sisikat.', 'Sana all sisikat.'],
  ];
  // A plain post failure (no clear cause): the poster's word, and the boss's answer.
  const FAIL_PAIRS = [
    ['Error', "Let's try again."],
    ['Oops!', 'Bugs happen. Again!'],
    ['Uh-oh!', 'Did someone unplug something?'],
    ['Not today...', 'Hindi tayo susuko. Retry!'],
    ['TikTok said no.', 'TikTok is moody today.'],
  ];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  // Cap's one-liners once a CAPTCHA is over (while it's waiting, the alert stays plain and urgent).
  const CAPTCHA_SOLVED = [
    "I'm not a robot. Probably.",
    'Brain 1, robot 0.',
    'Human verified! Mostly.',
    'Slid that piece like a pro.',
    'TikTok trusts us again.',
    'Puzzle? What puzzle?',
    'Kaya natin yan!',
  ];
  // The boss's call while a CAPTCHA is waiting: still red and urgent, a new line every 4 seconds.
  const CAP_CALLS = [
    'Cap needs you!',
    'Puzzle time, boss!',
    'Put the coffee down!',
    'Drag the piece, quick!',
    'Prove you are human!',
    'Bilis, boss! CAPTCHA!',
    'The robots are watching.',
  ];
  // Cap's voice-over while a CAPTCHA waits: 5 ElevenLabs clips (voice "Callum"), shipped in studio/voice/.
  //  1 "Boss! Boss! TikTok thinks I'm a robot. Please tell them I'm not... beep boop."
  //  2 "Security Check! Drop the coffee, boss. Slowly. Now... drag the puzzle piece."
  //  3 "Boss, the puzzle is back. I'd do it myself... but I have no hands."
  //  4 "Attention, office! A wild CAPTCHA appeared! Boss, use Drag Piece. It's super effective!"
  //  5 "CAPTCHA, CAPTCHA! Bilis, boss, bago pa mag-time out! Kaya mo 'yan!"
  const CAP_CLIPS = [1, 2, 3, 4, 5].map(n => new URL(`./voice/cap-${n}.mp3`, import.meta.url).href);
  // ...and once it's solved (same voice):
  //  1 "Yesss! Human verified. Mostly. Back to work, everybody!"
  //  2 "Brain one, robot zero! TikTok trusts us again, boss."
  //  3 "Puzzle? What puzzle? Too easy for you, boss."
  //  4 "Nice one, boss! You can go back to your coffee now."
  //  5 "Ayos! Solved! Tuloy ang upload, tuloy ang kita!"
  const SOLVED_CLIPS = [1, 2, 3, 4, 5].map(n => new URL(`./voice/solved-${n}.mp3`, import.meta.url).href);
  // Any desk's failed step: the worker's word for it.
  const FAIL_SAYS = ['Error', 'Oops!', 'Uh-oh!', 'Not today...'];
  const CAPTCHA_MISSED = [
    'The puzzle won this round.',
    'Even robots fail CAPTCHAs.',
    'Too slow, boss. Next time!',
    'That puzzle cheated.',
  ];
  function failWords(detail) {
    const d = detail || '';
    if (/out of stock|sold out|unavailable/i.test(d)) return ['Out of stock', pick(STOCK_JOKES)];
    if (/found nothing for product|showcase|not available to link/i.test(d)) return ['Not found', 'Add it to the showcase'];
    if (/no product id/i.test(d)) return ['No product ID', 'Add the product ID'];
    return pick(FAIL_PAIRS);
  }
  function reportToBoss(w, what, ok, then, detail) {
    const boss = WK.boss;
    const [say, reply] = ok ? pick(/scheduled/i.test(detail || '') ? SCHEDULED_PAIRS : POSTED_PAIRS) : failWords(detail);
    w.sayT = 3.5; w.sayText = say; w.sayCls = ok ? 'ok' : 'alert';
    fly(handPt(w), handPt(boss), () => {
      boss.sayT = ok ? 3.5 : 5; boss.sayText = reply; boss.sayCls = ok ? 'ok' : 'warn';
      boss.last = `${reply.replace(/[!.]$/, '')}: ${what}`;
      then && then();
    }, 2.6);
  }
  // Route on the tile grid: free movement inside a room or along corridors, but a room's edge can only
  // be crossed at its doorway. Breadth-first search, then the straight runs are merged into waypoints.
  const roomAt = (cx, cy, fl = 1) => { for (const [id, r] of Object.entries(fl === 2 ? ROOMS2 : ROOMS)) if (cx >= r.x && cx < r.x + r.w && cy >= r.y && cy < r.y + r.h) return id; return null; };
  const canStep = (ax, ay, bx, by, fl = 1) => bx >= 0 && by >= 0 && bx < GX && by < GY
    && (roomAt(ax, ay, fl) === roomAt(bx, by, fl) || (fl === 2 ? isDoor2 : isDoor)(ax, ay, bx, by)
      || (fl === 2 && (ROOMS2[roomAt(ax, ay, 2)]?.open || ROOMS2[roomAt(bx, by, 2)]?.open)));
  function findPath(from, to, fl = 1) {
    const sx = Math.floor(from.x), sy = Math.floor(from.y), tx = Math.floor(to.x), ty = Math.floor(to.y);
    const key = (x, y) => y * GX + x, prev = new Map([[key(sx, sy), -1]]), queue = [[sx, sy]];
    while (queue.length) {
      const [x, y] = queue.shift();
      if (x === tx && y === ty) break;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k) || !canStep(x, y, nx, ny, fl)) continue;
        prev.set(k, key(x, y)); queue.push([nx, ny]);
      }
    }
    if (!prev.has(key(tx, ty))) return [{ x: to.x, y: to.y }];   // no route: walk straight (shouldn't happen)
    const cells = [];
    for (let k = key(tx, ty); k !== key(sx, sy); k = prev.get(k)) cells.unshift({ x: k % GX, y: Math.floor(k / GX) });
    // merge straight runs: keep only the tiles where the direction turns
    const pts = [];
    for (let i = 0; i < cells.length; i++) {
      const a = cells[i - 1] ?? { x: sx, y: sy }, b = cells[i], c = cells[i + 1];
      if (!c || (b.x - a.x) !== (c.x - b.x) || (b.y - a.y) !== (c.y - b.y)) pts.push({ x: b.x + .5, y: b.y + .5 });
    }
    pts.push({ x: to.x, y: to.y });
    return pts;
  }
  // 'home' = back to the desk (via the stairs if upstairs); 'break' = up to the Fun Floor.
  function walkTo(w, dest) {
    if (dest === 'home') {
      if (w.floor === 2) { w.at = 'transit'; w.walk = { pts: findPath(w.pos, STAIRS, 2), i: 0, dest: 'down' }; return; }
      w.walk = { pts: findPath(w.pos, { x: w.def.home[0], y: w.def.home[1] }, 1), i: 0, dest: 'home' };
      return;
    }
    w.at = 'transit';
    w.walk = { pts: findPath(w.pos, STAIRS, w.floor), i: 0, dest: w.floor === 2 ? 'fun-go' : 'up' };
  }
  // Which Fun Floor room: favourites, nudged by the real time of day and today's mood.
  // Ping-pong takes two: the two paddle spots (0, 1); spot 2 is the spectator bench.
  const PONG_PLAYERS = ['pingpong.0', 'pingpong.1'];
  const ponging = w => !!w.fun && PONG_PLAYERS.includes(w.fun.key);
  function funPick(w, avoid) {
    const h = new Date(curMs()).getHours();
    let room = pick((FUN_FAV[w.def.id] || ['coffee', 'rooftop', 'pingpong']).filter(r => r !== avoid)) || 'coffee';
    if (h >= 11 && h < 14 && Math.random() < .5) room = 'pantry';
    else if ((h >= 22 || h < 5) && Math.random() < .5) room = 'coffee';
    if (moodOf(w) === 'stressed' && Math.random() < .6) room = 'nap';
    if (room === avoid) room = 'coffee';
    if (room === 'pingpong') {
      const players = workers.filter(o => o !== w && ponging(o));
      if (players.length === 1) {   // someone is waiting for a partner: join them
        const key = PONG_PLAYERS.find(k => k !== players[0].fun.key), s = FUN_ROOMS.pingpong.spots[PONG_PLAYERS.indexOf(key)];
        return { room, key, x: s[0], y: s[1], z: s[2], act: 'pong' };
      }
      if (!players.length) {
        // Nobody to play with: call over someone already relaxing upstairs (not a sleeper), or pick another room.
        const mate = workers.find(o => o !== w && o.floor === 2 && o.at === 'fun' && o.fun && o.fun.room !== 'nap' && o.fun.room !== 'pingpong');
        if (!mate) return funPick(w, 'pingpong');
        const s1 = FUN_ROOMS.pingpong.spots[1];
        mate.fun = { room, key: 'pingpong.1', x: s1[0], y: s1[1], z: s1[2], act: 'pong' };
        mate.lift = 0; mate.at = 'transit';
        mate.walk = { pts: findPath(mate.pos, mate.fun, 2), i: 0, dest: 'fun' };
        if (TALK.on && !mate.sayT) talk(mate, pick(['Laro tayo? Sige!', 'Ping-pong? Game!', 'Talo ka na naman.']));
        const s0 = FUN_ROOMS.pingpong.spots[0];
        return { room, key: 'pingpong.0', x: s0[0], y: s0[1], z: s0[2], act: 'pong' };
      }
      // both paddles taken: watch from the bench (or go elsewhere if that's taken too)
    }
    const taken = new Set(workers.filter(o => o !== w && o.fun).map(o => o.fun.key));
    // paddles are only handed out above, in pairs; the bench only while a game is on
    const usable = (r, i) => r !== 'pingpong' || (i === 2 && workers.filter(o => o !== w && ponging(o)).length >= 2);
    let spots = FUN_ROOMS[room].spots.map((s, i) => ({ s, key: `${room}.${i}`, ok: usable(room, i) })).filter(o => o.ok && !taken.has(o.key));
    if (!spots.length) {   // full: any room with space
      for (const r of Object.keys(FUN_ROOMS)) { spots = FUN_ROOMS[r].spots.map((s, i) => ({ s, key: `${r}.${i}`, ok: usable(r, i) })).filter(o => o.ok && !taken.has(o.key)); if (spots.length) { room = r; break; } }
    }
    const o = spots.length ? pick(spots) : { s: FUN_ROOMS.coffee.spots[0], key: 'coffee.0' };
    return { room, key: o.key, x: o.s[0], y: o.s[1], z: o.s[2], act: FUN_ROOMS[room].act };
  }
  function arrive(w, dest) {
    w.walk = null;
    if (dest === 'up' || dest === 'fun-go') {   // top of the stairs: on to a room
      w.floor = 2; w.fun = funPick(w);
      w.walk = { pts: findPath(w.pos, w.fun, 2), i: 0, dest: 'fun' };
      return;
    }
    if (dest === 'down') {   // bottom of the stairs: back to the desk
      w.floor = 1; w.lift = 0; w.fun = null;
      w.walk = { pts: findPath(w.pos, { x: w.def.home[0], y: w.def.home[1] }, 1), i: 0, dest: 'home' };
      return;
    }
    w.at = dest;
    if (dest === 'fun') w.lift = w.fun?.z || 0;
    if (dest === 'home') w.rush = false;
  }
  // Real work arrived while upstairs: a line, then down at a run.
  function callBack(w, rush) {
    w.rush = rush;
    if (rush && TALK.on) talk(w, deal(`back.${w.def.id}`, FUN.back[w.def.id] || FUN.backAny, x => x) || pick(FUN.backAny));
    w.lift = 0;
    // Leaving a ping-pong game: the other player can't play alone, so they wander to another room.
    if (ponging(w)) {
      const other = workers.find(o => o !== w && ponging(o));
      w.fun = null;
      if (other && other.floor === 2) {
        other.fun = funPick(other, 'pingpong'); other.lift = 0; other.at = 'transit';
        other.walk = { pts: findPath(other.pos, other.fun, 2), i: 0, dest: 'fun' };
      }
    } else w.fun = null;
    walkTo(w, 'home');
  }
  function resetWorld() {
    flights = []; logs = []; R = null;
    for (const w of workers) {
      w.pos.x = w.def.home[0]; w.pos.y = w.def.home[1]; w.at = 'home'; w.walk = null;
      w.floor = 1; w.fun = null; w.lift = 0; w.rush = false; w.stretchT = 0;
      w.job = null; w.queue = []; w.state = 'idle'; w.progress = 0; w.idle = rnd(0, 4); w.done = 0; w.last = ''; w.flash = 0;
      w.active.clear(); w.streak = 0; w.failT = 0; w.noCreditT = 0; w.noteT = 0; w.noteText = ''; w.sayT = 0;
    }
    L.stats = zeroStats(); L.archived = 0; L.lastAt = {}; L.account = null; L.creditOutAt = 0; L.annexAt = 0; L.cursorMs = 0; L.queueOn = false;
    TALK.scene = null; TALK.cd = {}; TALK.pairCd = {}; TALK.wait = 12;
    resetPets();
    clearVisitors();
  }
  function stateOf(w) {
    if (w.def.annex && !annexLit()) return 'off';
    if (w.walk) return 'walking';
    if (w.at === 'fun') return 'break';
    if (mode === 'demo') {
      if (demoAddon(w)) return S.annex ? 'working' : 'off';
      if (w.def.id === 'cap') return demoCaptcha() ? 'blocked' : 'watch';
      if (w.def.id === 'rica' && demoCaptcha()) return 'waiting';
      return w.job ? w.state : w.def.id === 'rica' ? 'watch' : 'idle';
    }
    if (w.failT > 0) return 'error';
    if ([...w.active.values()].some(a => a.blocked)) return 'blocked';
    if (w.noCreditT > 0) return 'nocredit';
    if (w.active.size || w.noteT > 0) return 'working';
    return w.def.id === 'cap' || w.def.id === 'rica' ? 'watch' : 'idle';
  }
  // Demo keeps its CAPTCHA on Rica's job (she waits); Cap is the one who raises it.
  const demoCaptcha = () => WK.rica.state === 'blocked' && !!WK.rica.job;
  const capBlocked = () => mode === 'demo' ? demoCaptcha() : [...WK.cap.active.values()].some(a => a.blocked);
  const blockedText = () => {
    if (mode === 'demo') return `Security Check while opening ${WK.rica.job?.name}.`;
    const list = [...WK.cap.active.values()].filter(a => a.blocked);
    if (!list.length) return '';
    const a = list[0];
    return `Security Check on ${a.product}${a.detail ? ` (${a.detail})` : ''}${list.length > 1 ? ` +${list.length - 1} more` : ''}. Solve it in the browser window.`;
  };

  /* ---------- Chatter: pre-written personality lines (lines.js), no AI, zero tokens ---------- */
  // Event lines fire only on real events and only name the real product; banter never claims work that
  // didn't happen. One scene at a time (~every 45 s live), a cooldown per worker, no line repeats until
  // its whole bank is used. Quiet while a CAPTCHA waits. "Office chatter" in the menu turns it all off.
  const TALK = { on: true, wait: 15, scene: null, cd: {}, bags: new Map() };
  const shortName = s => { s = String(s ?? '').trim(); return s.length > 22 ? s.slice(0, 21).trimEnd() + '…' : s; };
  // Fill {slots}; a slot with no real value rejects the line (null).
  function fill(text, slots) {
    let ok = true;
    const out = text.replace(/\{(\w+)\}/g, (_, k) => { const v = slots[k]; if (v == null || v === '' || v === 0) { ok = false; return ''; } return String(v); });
    return ok ? out : null;
  }
  // Shuffle-no-repeat: each bank is dealt like a deck; accept() turns an entry into a result or null.
  function deal(key, list, accept) {
    if (!list || !list.length) return null;
    let b = TALK.bags.get(key);
    for (let n = 0; n < list.length; n++) {
      if (!b || !b.length) { b = list.map((_, i) => i).sort(() => Math.random() - .5); TALK.bags.set(key, b); }
      const r = accept(list[b.pop()]); if (r) return r;
    }
    return null;
  }
  const sayDur = t => Math.min(6.5, Math.max(3, 2.2 + t.length * .055));
  function talk(w, text, cls = 'talk') { const d = sayDur(text); w.sayT = d; w.sayText = text; w.sayCls = cls; TALK.cd[w.def.id] = 30; return d; }
  const critical = w => !w.pet && !w.guest && (w.off || ['blocked', 'error', 'nocredit', 'off'].includes(stateOf(w)));
  // ...and on the floor you're looking at (a chat you can't see is a wasted chat)
  const free = w => !!w && !w.off && !w.walk && !w.fly && w.sayT <= 0 && !(TALK.cd[w.def.id] > 0) && !critical(w)
    && (w.pet || w.guest ? viewFloor === 1 : (w.floor || 1) === viewFloor);
  const curProduct = w => mode === 'demo' ? w.job?.name : [...w.active.values()].pop()?.product;
  // A worker's own reaction to a real finish (sometimes; the "✓ done" shows otherwise).
  function react(w, kind, product) {
    if (!TALK.on || capBlocked() || !free(w) || Math.random() > .6) return;
    const line = deal(`${w.def.id}.${kind}`, LINES[w.def.id]?.[kind], t => fill(t, { product: shortName(product), count: w.done }));
    if (line) talk(w, line, kind === 'done' ? 'talk ok' : 'talk');
  }
  // A failed step's bubble: the worker's own words (the real error is in the log + Inspector).
  const failLine = (w, product) => (TALK.on && deal(`${w.def.id}.fail`, LINES[w.def.id]?.fail, t => fill(t, { product: shortName(product) }))) || pick(FAIL_SAYS);
  // Level 2: talk tied to a real moment. The first line shows at once (it may replace banter, and it
  // shows even over a "no credits" desk); the answer follows as a short scene. Skipped while another
  // event exchange is running, during a CAPTCHA, and per pair on a cooldown so a batch doesn't spam.
  TALK.pairCd = {};
  function exchange(key, first, rest, delay) {
    if (!TALK.on || capBlocked() || TALK.scene?.event) return false;
    if (TALK.pairCd[key] > 0) return false;
    const [id, text, cls] = first, w = speaker(id);
    if (!w || w.off || (!w.pet && !w.guest && stateOf(w) === 'off') || w.walk) return false;
    const d = talk(w, text, cls || 'talk');
    TALK.scene = rest.length ? { steps: rest, i: 0, t: delay ?? Math.max(1.8, d * .8), event: true } : null;
    TALK.pairCd[key] = mode === 'live' ? 120 : 45;
    return true;
  }
  // A real product moved from one desk to the next.
  function handoffTalk(fromId, toId, product) {
    if (Math.random() > .75) return;
    const from = WK[fromId], to = WK[toId];
    if (!from || !to || critical(to)) return;
    const slots = { product: shortName(product), from: from.def.name, to: to.def.name };
    const pairs = HANDOFF[`${fromId}>${toId}`];
    const pair = deal(pairs ? `ho.${fromId}>${toId}` : 'ho.any', pairs || HANDOFF_ANY,
      ([a, b]) => { const l1 = fill(a, slots), l2 = fill(b, slots); return l1 && l2 ? [l1, l2] : null; });
    if (pair) exchange(`ho.${fromId}>${toId}`, [fromId, pair[0]], [[toId, pair[1]]], 1.9);   // answer as the crystal lands
  }
  // A CAPTCHA was solved: whoever was stuck on that product thanks Cap, after Cap's own line.
  function captchaThanks(key) {
    const stuck = workers.find(w => w.def.id !== 'cap' && w.active.has(key) && !critical(w)) || WK.boss;
    if (!TALK.on || TALK.scene?.event) return;
    // you don't thank yourself
    const [thanks, reply] = deal('cap.thanks', CAPTCHA_THANKS, x => stuck === WK.boss && /boss/i.test(x[0]) ? null : x) || CAPTCHA_THANKS[0];
    TALK.scene = { steps: [[stuck.def.id, thanks], ['cap', reply]], i: 0, t: 4.3, event: true };   // after Cap's 4 s line
  }
  // Flow ran out of credits: Flo complains, you answer.
  function noCreditTalk() {
    const [line, reply] = deal('nocredit', NOCREDIT_TALK, x => x);
    exchange('nocredit', ['flo', line, 'talk warn'], [['boss', reply], ['credits', deal('fish.empty', PETS.credits.empty, x => x)]]);
  }
  const inHours = (h, from, to) => from <= to ? h >= from && h < to : h >= from || h < to;
  const SCENES = {
    time() {
      if (mode === 'demo') return null;
      const h = new Date(curMs()).getHours();
      return deal('time', TIME_TALK, t => inHours(h, t.from, t.to) && free(WK[t.who]) && free(WK.boss) ? [[t.who, t.line], ['boss', t.reply]] : null);
    },
    breakroom() {
      // two people on the Fun Floor, preferably in the same room
      const on = workers.filter(w => w.at === 'fun' && free(w)).sort(() => Math.random() - .5);
      if (on.length < 2) return null;
      const a = on[0], b = on.slice(1).find(o => o.fun?.room === a.fun?.room) || on[1], names = { a: a.def.name, b: b.def.name };
      return deal('break', BREAK_TALK, ([x, y]) => { const l1 = fill(x, names), l2 = fill(y, names); return l1 && l2 ? [[a.def.id, l1], [b.def.id, l2]] : null; });
    },
    gossip() { return deal('gossip', GOSSIP, steps => steps.every(([id]) => free(WK[id])) ? steps : null); },
    roast() { return deal('roast', ROAST, ([id, line, reply]) => free(WK[id]) && free(WK.boss) ? [[id, line], ['boss', reply]] : null); },
    solo() {
      const pool = workers.filter(w => free(w) && ['idle', 'break', 'watch'].includes(stateOf(w)) && LINES[w.def.id]?.idle?.length);
      if (!pool.length) return null;
      const w = pick(pool), line = deal(`${w.def.id}.idle`, LINES[w.def.id].idle, t => fill(t, {}));
      return line ? [[w.def.id, line]] : null;
    },
    work() {
      const pool = workers.filter(w => free(w) && stateOf(w) === 'working' && LINES[w.def.id]?.work?.length);
      if (!pool.length) return null;
      const w = pick(pool), line = deal(`${w.def.id}.work`, LINES[w.def.id].work, t => fill(t, { product: shortName(curProduct(w)) }));
      return line ? [[w.def.id, line]] : null;
    },
  };
  // the pets' own idle lines (the fish only says "full" while Flow hasn't reported running out)
  SCENES.pet = () => {
    const opts = [];
    if (free(cat)) opts.push(() => [['buffer', deal(cat.desk ? 'cat.nap' : 'cat.idle', cat.desk ? PETS.buffer.nap : PETS.buffer.idle, x => x)]]);
    if (free(bird) && bird.at === 'home') opts.push(() => [['pixel', deal('pixel.idle', PETS.pixel.idle, x => x)]]);
    if (free(fish)) opts.push(() => creditsPct() > 0 ? [['credits', deal('fish.full', PETS.credits.full, x => x)]] : [['credits', deal('fish.empty', PETS.credits.empty, x => x)]]);
    return opts.length ? pick(opts)() : null;
  };
  // Fun Floor: someone says something about the room they're in
  SCENES.fun = () => {
    const pool = workers.filter(w => w.at === 'fun' && w.fun && free(w));
    if (!pool.length) return null;
    const w = pick(pool), line = deal(`fun.${w.fun.room}`, FUN.rooms[w.fun.room], x => x);
    return line ? [[w.def.id, line]] : null;
  };
  const SCENE_WEIGHT = { time: 1.2, breakroom: 3, gossip: 3, roast: 2, solo: 2, work: 1.5, pet: 1.8, fun: 3 };
  function pickScene() {
    const left = Object.entries(SCENE_WEIGHT);
    while (left.length) {
      let r = Math.random() * left.reduce((s, [, x]) => s + x, 0), i = 0;
      while ((r -= left[i][1]) > 0 && i < left.length - 1) i++;
      const [kind] = left.splice(i, 1)[0];
      const steps = SCENES[kind]();
      if (steps) return steps;
    }
    return null;
  }
  function talkTick(dt) {
    for (const k in TALK.cd) TALK.cd[k] -= dt;
    for (const k in TALK.pairCd) TALK.pairCd[k] -= dt;
    if (!TALK.on || capBlocked()) { TALK.scene = null; return; }
    const sc = TALK.scene;
    if (sc) {
      if ((sc.t -= dt) > 0) return;
      if (sc.i >= sc.steps.length) { TALK.scene = null; return; }
      const [id, text] = sc.steps[sc.i++], w = speaker(id);
      if (!w || critical(w)) { TALK.scene = null; return; }   // real work interrupts the chat
      sc.t = talk(w, text) * .8;   // the answer starts just before the line fades
      return;
    }
    if ((TALK.wait -= dt) > 0) return;
    const steps = pickScene();
    TALK.wait = !steps ? 8 : mode === 'live' ? rnd(40, 60) : mode === 'replay' ? rnd(20, 30) : rnd(25, 40);
    if (steps) TALK.scene = { steps, i: 0, t: 0 };
  }

  /* ---------- Level 4: moods, celebrations, December ---------- */
  // Mood = today's real streak at that desk: 3+ finishes in a row = on a roll, 2+ failures = stressed.
  const moodOf = w => w.streak >= 3 ? 'happy' : w.streak <= -2 ? 'stressed' : '';
  const spriteOpts = w => ({ mood: moodOf(w) });
  SCENES.mood = () => {
    const pool = workers.filter(w => moodOf(w) && free(w));
    if (!pool.length) return null;
    const w = pick(pool), m = moodOf(w);
    const pair = deal(`mood.${m}`, MOODS[m], ([a, b]) => { const s = { streak: Math.abs(w.streak) }; const l1 = fill(a, s), l2 = fill(b, s); return l1 && l2 ? [l1, l2] : null; });
    return pair ? (free(WK.boss) ? [[w.def.id, pair[0]], ['boss', pair[1]]] : [[w.def.id, pair[0]]]) : null;
  };
  SCENES.season = () => {
    if (mode === 'demo') return null;
    const list = SEASON[new Date(curMs()).getMonth()];
    return list ? deal('season', list, ([id, line, reply]) => free(WK[id]) && free(WK.boss) ? [[id, line], ['boss', reply]] : null) : null;
  };
  SCENE_WEIGHT.mood = 2; SCENE_WEIGHT.season = 1.5;
  // Confetti: only for a real daily milestone.
  let confetti = [];
  const CONF_COLS = ['#ff8a2a', '#ffd34a', '#fe2c55', '#25f4ee', '#86d993', '#fff1dc'];
  function celebrate() {
    if (REDUCE) return;
    for (let i = 0; i < 80; i++) confetti.push({ x: rnd(20, W - 20), y: rnd(-70, -2), vx: rnd(-8, 8), vy: rnd(18, 40), c: pick(CONF_COLS), s: Math.random() < .5, t: rnd(0, 6) });
  }
  function confettiTick(dt) {
    for (const c of confetti) { c.t += dt; c.x += c.vx * dt + Math.sin(c.t * 6) * .3; c.y += c.vy * dt; }
    if (confetti.length) confetti = confetti.filter(c => c.y < H + 4);
  }
  // Today's board crossing 10 / 25 / 50 / 100 / 200.
  const MILESTONE_AT = [10, 25, 50, 100, 200];
  const MILESTONE_WHAT = { tiktok: 'TikTok posts', stitched: 'videos stitched', videos: 'Flow videos', pinterest: 'pins', shopee: 'Shopee videos', in: 'products in' };
  function milestone(k, n) {
    if (!MILESTONE_AT.includes(n) || !MILESTONE_WHAT[k]) return;
    const text = fill(pick(MILESTONES), { count: n, what: MILESTONE_WHAT[k] });
    log(text, 'ok');
    celebrate();
    if (TALK.on && text) { TALK.scene = null; talk(WK.boss, text, 'talk ok'); }
  }

  /* ---------- Level 3: pets ---------- */
  // Buffer the cat naps on the busiest desk (real work), Pixel the pigeon flies to your desk while a
  // CAPTCHA really waits, Credits the goldfish's tank water IS the Flow credit level.
  const CAT_REST = { x: 13.4, y: 20.0, z: 0 };
  const TANK = { x: 21.7, y: 3.5 };   // in Flo's Film set, beside Flo: the water is Flow's credit level
  const BIRD_HOME = { x: 3.9, y: 17.16, z: 16 }, BIRD_ALARM = { x: 13.2, y: 12.3, z: 8 };
  const mkPet = (id, name, role, vibe, real) => ({ pet: true, def: { id, name, role, vibe, real }, sayT: 0, sayText: '', sayCls: '' });
  const cat = Object.assign(mkPet('buffer', 'Buffer', 'Office cat', 'Naps wherever the work is hottest. Ignores everyone.', 'Sleeps on whichever desk is busiest right now'),
    { pos: { x: CAT_REST.x, y: CAT_REST.y }, z: 0, walk: null, dir: 1, phase: 0, next: 6, desk: null });
  const bird = Object.assign(mkPet('pixel', 'Pixel', 'CAPTCHA pigeon', 'Hates robots. Loves bread.', 'Flies to your desk while a Security Check is waiting for you'),
    { pos: { ...BIRD_HOME }, at: 'home', fly: null, dir: 1, lineT: 0, flap: 0 });
  const fish = Object.assign(mkPet('credits', 'Credits', 'Goldfish', 'The richest one in the office (when the tank is full).', "The tank's water is the Flow credit level: it drains when Flow reports it ran out"),
    { pos: { x: TANK.x, y: TANK.y } });
  const PET = { buffer: cat, pixel: bird, credits: fish };
  const PET_LIST = [cat, bird, fish];
  const speaker = id => WK[id] || PET[id] || VIS.find(v => v.def.id === id);
  function resetPets() {
    Object.assign(cat, { pos: { x: CAT_REST.x, y: CAT_REST.y }, z: 0, walk: null, desk: null, next: 6 });
    Object.assign(bird, { pos: { ...BIRD_HOME }, at: 'home', fly: null, lineT: 0 });
    for (const p of PET_LIST) p.sayT = 0;
  }
  // Where the cat lies on a desk (on the desk top, clear of the monitor / props).
  const CAT_SPOT = { tok: [-.6, .9], eleven: null, scenia: [-.6, .9], clip: [-.6, .9], pina: [-.6, .9], shoppy: [-.6, .9] };
  function deskSpot(w) {
    if (w.def.id === 'eleven') return { x: 22.2, y: 13.9, z: 5, owner: 'eleven' };   // on the booth's speaker box
    const [ox, oy] = CAT_SPOT[w.def.id] || [.8, 1.0];
    return { x: w.def.home[0] + ox, y: w.def.home[1] + oy, z: w.def.deskZ, owner: w.def.id };
  }
  function busiest() {
    let best = null, bn = 0;
    for (const w of workers) {
      if (w.off || w.def.id === 'boss' || stateOf(w) === 'off') continue;
      const n = mode === 'demo' ? (w.job ? 1 : 0) : w.active.size;
      if (n > bn || (n === bn && n > 0 && Math.random() < .5)) { best = w; bn = n; }
    }
    return best;
  }
  function catTick(dt) {
    if (cat.walk) {
      const p = cat.walk.pts[cat.walk.i];
      const dx = p.x - cat.pos.x, dy = p.y - cat.pos.y, dist = Math.hypot(dx, dy), st = 1.8 * dt;
      if (Math.abs(dx - dy) > .01) cat.dir = dx - dy > 0 ? 1 : -1;
      cat.phase += dt * 12;
      if (dist <= st) {
        cat.pos.x = p.x; cat.pos.y = p.y;
        if (++cat.walk.i >= cat.walk.pts.length) { const t = cat.walk.target; cat.walk = null; cat.z = t.z; cat.desk = t.owner; catArrived(t.owner); }
      }
      else { cat.pos.x += dx / dist * st; cat.pos.y += dy / dist * st; }
      return;
    }
    if ((cat.next -= dt) > 0) return;
    cat.next = mode === 'live' ? rnd(25, 45) : rnd(10, 18);
    const b = busiest(), owner = b ? b.def.id : null;
    if (owner === cat.desk) return;
    const t = b ? deskSpot(b) : { ...CAT_REST, owner: null };
    cat.z = 0; cat.desk = null;   // hop down, walk over
    cat.walk = { pts: findPath(cat.pos, t), i: 0, target: t };
  }
  // Landed on a busy desk: sometimes the owner has words with the cat.
  function catArrived(owner) {
    if (!owner || Math.random() > .6) return;
    const w = WK[owner]; if (!w || critical(w)) return;
    const slots = { name: w.def.name, cat: cat.def.name };
    const pair = deal('cat.visit', PETS.buffer.visit, ([a, b]) => { const l1 = fill(a, slots), l2 = fill(b, slots); return l1 && l2 ? [l1, l2] : null; });
    if (pair) exchange(`cat.${owner}`, ['buffer', pair[0]], [[owner, pair[1]]]);
  }
  function birdTick(dt) {
    bird.flap += dt;
    const want = capBlocked() ? 'boss' : 'home';
    if (bird.fly) {
      const f = bird.fly; f.t = Math.min(1, f.t + dt / 2.2);
      const e = f.t < .5 ? 2 * f.t * f.t : 1 - (-2 * f.t + 2) ** 2 / 2;
      bird.pos = { x: f.a.x + (f.b.x - f.a.x) * e, y: f.a.y + (f.b.y - f.a.y) * e, z: f.a.z + (f.b.z - f.a.z) * e + Math.sin(Math.PI * e) * 26 };
      if (f.t >= 1) {
        bird.fly = null; bird.at = f.to; bird.pos = { ...f.b }; bird.lineT = 0;
        if (f.to === 'home' && TALK.on) talk(bird, pick(PETS.pixel.home), 'talk ok');
      }
      return;
    }
    if (want !== bird.at) {
      const b = want === 'boss' ? BIRD_ALARM : BIRD_HOME;
      bird.dir = (b.x - b.y) - (bird.pos.x - bird.pos.y) >= 0 ? 1 : -1;
      bird.fly = { a: { ...bird.pos }, b, t: 0, to: want };
      return;
    }
    if (bird.at === 'boss' && TALK.on && (bird.lineT -= dt) <= 0) { bird.lineT = 4.5; talk(bird, pick(PETS.pixel.alarm), 'talk alert'); }
  }
  function petsTick(dt) {
    for (const p of PET_LIST) p.sayT = Math.max(0, p.sayT - dt);
    catTick(dt); birdTick(dt);
  }
  // Sprites. p() mirrors around X so a pet can face either way.
  const mirror = (X, Y, d) => (dx, dy, w, h, c) => px(d > 0 ? X + dx : X - dx - w, Y + dy, w, h, c);
  // Modern pets: drawn facing right, mirrored by their direction.
  const ear = (x1, y1, x2, y2, x3, y3, c) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath(); g.fillStyle = c; g.fill(); };
  function catModern(X, Y) {
    const B = '#5b4f5a', L = '#8a7c88', Wt = '#efe4d8';
    oval(X, Y - .2, 4.8, 1.3, 'rgba(30,14,6,.28)');
    g.save(); g.translate(X, Y); g.scale(cat.dir, 1);
    if (cat.walk) {
      const s = REDUCE ? 0 : Math.sin(cat.phase);
      for (const [lx, ph] of [[-3, 1], [-1.4, -1], [1.4, 1], [3, -1]]) line(lx, -3.6, lx + s * ph * .7, -.4, B, .95);
      g.beginPath(); g.moveTo(-3.6, -5.4); g.quadraticCurveTo(-6.6, -6 - s * .6, -6, -9.6); g.strokeStyle = B; g.lineWidth = 1; g.lineCap = 'round'; g.stroke();
      oval(0, -5, 4.3, 2.15, B); oval(-.5, -5.9, 3.2, .85, L);
      ear(3, -8.7, 3.3, -10.9, 4.4, -9.2, B); ear(4.9, -9.3, 5.7, -10.9, 6, -8.6, B);
      dot(4.4, -7.4, 2.25, B); dot(5.2, -7.6, .45, '#ffd34a'); dot(6.4, -7, .3, '#f0a0a0'); oval(4.9, -5.6, .9, .7, Wt);
    } else {   // curled up asleep
      g.beginPath(); g.moveTo(-3.9, -1.3); g.quadraticCurveTo(-1, .5, 2.4, -.5); g.strokeStyle = B; g.lineWidth = 1.1; g.lineCap = 'round'; g.stroke();
      oval(0, -2.7, 4.4, 2.35, B); oval(-.4, -3.7, 3.2, 1, L);
      ear(2.2, -5.4, 2.4, -7.2, 3.4, -5.9, B); ear(3.7, -6, 4.4, -7.4, 4.8, -5.4, B);
      dot(3.3, -4.3, 2.05, B); line(3.2, -4.3, 4.3, -4.1, '#2a1d18', .35); oval(1.5, -.6, 1.05, .5, Wt);
    }
    g.restore();
  }
  function birdModern(X, Y) {
    const G = '#a3abb6', D = '#6f7884', N = '#4fb39a';
    const flapping = !!bird.fly || bird.at === 'boss';
    if (!bird.fly) oval(X, Y - .2, 3.1, .9, 'rgba(30,14,6,.28)');
    g.save(); g.translate(X, Y); g.scale(bird.dir, 1);
    if (!bird.fly) { line(-.7, -2.4, -.8, -.4, '#e8a060', .4); line(.6, -2.4, .7, -.4, '#e8a060', .4); }
    ear(-3, -4.5, -5.2, -5.3, -4.7, -3.3, D);
    oval(-.3, -4, 3.2, 2.1, G);
    dot(2.4, -6.6, 1.65, D); oval(1.6, -5.2, 1.25, .62, N);
    ear(3.8, -6.95, 5.1, -6.5, 3.8, -6.05, '#e8a060');
    dot(2.95, -7.05, .4, '#ffffff'); dot(3.05, -7.05, .2, '#2a1d18');
    const up = flapping && !REDUCE ? Math.sin(bird.flap * (bird.fly ? 22 : 11)) : 0;
    g.save(); g.translate(-.6, -4.6); g.rotate(-.25 - up * .9); oval(-.7, 0, 2.5, 1.15, D); g.restore();
    g.restore();
  }
  function tankModern() {
    const [sx, sy] = iso(TANK.x, TANK.y), lv = Math.max(0, Math.min(1, creditsPct() / 100)), t = REDUCE ? 0 : anim;
    rrect(sx - 8.2, sy - 5.2, 16.4, 5, 1, '#5a3a26'); rrect(sx - 8.2, sy - 5.2, 16.4, 1.1, .5, '#7a5236');
    rrect(sx - 7.2, sy - 17.6, 14.4, 12.6, 1.6, 'rgba(200,235,245,.13)');
    const floor = sy - 6.1, top = floor - 9.6 * lv;
    if (lv > .02) {
      rrect(sx - 6.6, top, 13.2, floor - top, .9, grad(`water${top.toFixed(1)}|${floor.toFixed(1)}`, c => {
        const wg = c.createLinearGradient(0, top, 0, floor); wg.addColorStop(0, 'rgba(120,205,240,.72)'); wg.addColorStop(1, 'rgba(36,112,184,.86)'); return wg;
      }));
      g.beginPath(); for (let i = 0; i <= 12; i++) { const xx = sx - 6.6 + i * 1.1, yy = top + Math.sin(t * 2.2 + i * .8) * .22; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
      g.strokeStyle = 'rgba(220,245,255,.9)'; g.lineWidth = .35; g.stroke();
    }
    rrect(sx - 6.6, floor - .9, 13.2, 1.5, .7, '#e8c79c');
    for (const [wx, ph] of [[3.2, 0], [4.4, 1.3]]) { g.beginPath(); g.moveTo(sx + wx, floor - .6); g.quadraticCurveTo(sx + wx + Math.sin(t + ph) * .9, floor - 3, sx + wx + Math.sin(t * 1.3 + ph) * .5, floor - 5.2); g.strokeStyle = '#3fa85e'; g.lineWidth = .6; g.lineCap = 'round'; g.stroke(); }
    let fx, fy, dir;
    if (lv > .3) { fx = sx - .8 + Math.sin(t * .7) * 3.3; dir = Math.cos(t * .7) >= 0 ? 1 : -1; fy = (top + floor) / 2 + Math.sin(t * 2) * .45; }
    else { fx = sx - .8; dir = 1; fy = floor - 1.6 - (REDUCE ? 0 : Math.abs(Math.sin(t * 6)) * 1.1); }   // no water: flopping on the gravel
    ear(fx - dir * 1.4, fy, fx - dir * 2.7, fy - 1, fx - dir * 2.7, fy + 1, '#ffb347');
    oval(fx, fy, 1.75, 1.1, '#ff7a1a'); dot(fx + dir * .8, fy - .25, .26, '#2a1d18');
    if (lv > .3) for (let b = 0; b < 2; b++) { const ph = (t * .5 + b * .5) % 1; dot(sx - 4 + b * 1.2, floor - 1 - ph * (floor - top - 1), .32 + b * .1, `rgba(230,248,255,${(.8 * (1 - ph)).toFixed(3)})`); }
    g.beginPath(); if (g.roundRect) g.roundRect(sx - 7.2, sy - 17.6, 14.4, 12.6, 1.6); g.strokeStyle = 'rgba(230,248,255,.55)'; g.lineWidth = .35; g.stroke();
    line(sx - 6, sy - 16.4, sx - 6, sy - 9, 'rgba(255,255,255,.3)', .5);
  }
  function drawCat(X, Y) {
    if (SMOOTH) return catModern(X, Y);
    const B = '#5b4f5a', L = '#8a7c88', Wt = '#efe4d8', p = mirror(X, Y, cat.dir);
    g.fillStyle = 'rgba(40,20,10,.3)'; g.fillRect(X - 5, Y - 1, 10, 2);
    if (cat.walk) {
      const s = !REDUCE && Math.sin(cat.phase) > 0;
      p(-4, -7, 8, 3, B); p(-4, -7, 8, 1, L);
      p(-4, -4, 1, s ? 3 : 2, B); p(-1, -4, 1, s ? 2 : 3, B); p(1, -4, 1, s ? 3 : 2, B); p(3, -4, 1, s ? 2 : 3, B);
      p(3, -10, 4, 4, B); p(3, -11, 1, 1, B); p(6, -11, 1, 1, B);
      p(5, -9, 1, 1, '#ffd34a'); p(6, -7, 1, 1, Wt);
      p(-6, -10, 1, 4, B); p(-5, -7, 1, 1, B);
    } else {
      p(-4, -4, 8, 3, B); p(-3, -5, 6, 1, L);
      p(2, -6, 4, 3, B); p(2, -7, 1, 1, B); p(5, -7, 1, 1, B);
      p(3, -5, 2, 1, '#2a1d18');
      p(-5, -2, 3, 1, B); p(-1, -2, 3, 1, Wt);
    }
  }
  function drawBird(X, Y) {
    if (SMOOTH) return birdModern(X, Y);
    const G = '#a3abb6', D = '#6f7884', N = '#4fb39a', p = mirror(X, Y, bird.dir);
    const flapping = !!bird.fly || bird.at === 'boss';
    const up = !REDUCE && Math.floor(bird.flap * (bird.fly ? 10 : 5)) % 2 === 0;
    if (!bird.fly) { g.fillStyle = 'rgba(40,20,10,.3)'; g.fillRect(X - 3, Y - 1, 6, 1); }
    p(-3, -5, 6, 3, G); p(-4, -4, 1, 2, D);
    p(1, -8, 3, 3, D); p(1, -6, 2, 1, N);
    p(4, -7, 1, 1, '#e8a060'); p(2, -8, 1, 1, '#ffffff');
    if (!bird.fly) { p(-1, -2, 1, 2, '#e8a060'); p(1, -2, 1, 2, '#e8a060'); }
    if (flapping) up ? p(-2, -9, 3, 4, D) : p(-2, -3, 3, 2, D);
    else p(-2, -5, 3, 2, D);
  }
  function drawTank() {
    if (SMOOTH) return tankModern();
    const [sx, sy] = iso(TANK.x, TANK.y), lv = Math.max(0, Math.min(1, creditsPct() / 100)), edge = 'rgba(230,248,255,.6)';
    px(sx - 8, sy - 5, 16, 5, '#5a3a26'); px(sx - 8, sy - 5, 16, 1, '#7a5236');          // stand
    px(sx - 7, sy - 17, 14, 12, 'rgba(200,235,245,.16)');                                  // glass
    const wh = Math.round(9 * lv);
    if (wh > 0) { px(sx - 6, sy - 6 - wh, 12, wh, 'rgba(70,160,215,.75)'); px(sx - 6, sy - 6 - wh, 12, 1, '#bfe6f2'); }
    px(sx - 6, sy - 6, 12, 1, '#e8c79c');                                                  // gravel
    px(sx + 3, sy - 8, 1, 2, '#3fa85e'); px(sx + 4, sy - 10, 1, 4, '#3fa85e');            // weed
    let fx, fy, dir;
    if (wh > 3) {   // swimming
      const t = REDUCE ? 0 : anim * .7;
      fx = sx - 1 + Math.round(Math.sin(t) * 3); dir = Math.cos(t) >= 0 ? 1 : -1;
      fy = sy - 7 - Math.round(wh / 2) + (REDUCE ? 0 : Math.round(Math.sin(anim * 2) * .6));
      if (!REDUCE) px(sx - 4, sy - 7 - Math.floor((anim * 5) % wh), 1, 1, '#e0f6ff');   // a rising bubble
    } else {        // no water: flopping on the gravel
      fx = sx - 1; dir = 1; fy = sy - 9 + (!REDUCE && Math.floor(anim * 4) % 2 ? -1 : 0);
    }
    px(fx, fy, 3, 2, '#ff7a1a');
    px(dir > 0 ? fx - 1 : fx + 3, fy, 1, 2, '#ffb347');
    px(dir > 0 ? fx + 2 : fx, fy, 1, 1, '#2a1d18');
    px(sx - 7, sy - 17, 14, 1, edge); px(sx - 7, sy - 17, 1, 12, edge); px(sx + 6, sy - 17, 1, 12, edge);
  }
  const petBubbleAt = p => p === cat ? iso(cat.pos.x, cat.pos.y, cat.z + 13) : p === bird ? iso(bird.pos.x, bird.pos.y, bird.pos.z + 12) : iso(TANK.x, TANK.y, 21);

  /* ---------- Level 6: visitors (your agent + couriers) and grand openings ---------- */
  // Everything here is driven by real events: a 'visit' = your agent (MCP) called a tool at that desk,
  // an 'arrive' = something really came in from Discord / the cloud queue, a finished Shopee sync or
  // pin = a runner takes it out. Visitors walk in and out through the front entrance.
  const ENTRY = { x: 12.5, y: 27.4 }, LOBBY = { x: 12.5, y: 26.5 };
  const VIS = [];
  let visSeq = 0;
  const VISIT_LEAVE = () => mode === 'replay' ? 25 : 90;   // no tool call for this long = the Freelancer goes home
  const COURIER_LOOK = {
    discord: { jacket: '#5865f2', hat: '#3c45a5', name: 'Discord courier', role: 'Brings what you sent from Discord' },
    cloud: { jacket: '#4fb3ff', hat: '#2a7ab0', name: 'Cloud courier', role: 'Brings products from the cloud queue' },
    shopee: { jacket: '#ee4d2d', hat: '#b83a20', name: 'Shopee runner', role: 'Takes a synced video to your Shopee phone site' },
    pin: { jacket: '#e60023', hat: '#a0001a', name: 'Pin carrier', role: 'Takes a posted pin to Pinterest' },
  };
  const SPOT_AT = { flo: [-1.3, .3] };
  const visitSpot = wid => { const [hx, hy] = WK[wid].def.home, [ox, oy] = SPOT_AT[wid] || [1.2, .25]; return { x: hx + ox, y: hy + oy }; };
  // Visitors (the Freelancer, couriers, the Shopee runner, the Pin carrier) are switched off at the
  // owner's request (2026-12-11). The events still reach the desks and the log; nobody walks in.
  const VISITORS_ON = false;
  function spawnVisitor(o) {
    if (!VISITORS_ON) return null;
    if (VIS.length >= 5) return null;   // the lobby is full: skip the animation (the log still has it)
    const v = { guest: true, pos: { ...ENTRY }, walk: null, then: null, phase: 0, sayT: 0, sayText: '', sayCls: '', wait: 0, afterWait: null, at: null, ...o };
    v.def = { noBow: true, style: 'short', hair: '#2a1d18', ...o.def };
    VIS.push(v); addBubble(v); return v;
  }
  function visGo(v, to, then) {
    v.walk = { pts: to === ENTRY ? [...findPath(v.pos, LOBBY, 1), ENTRY] : findPath(v.pos, to, 1), i: 0 };
    v.then = then; v.at = null;
  }
  function removeVisitor(v) {
    const i = VIS.indexOf(v); if (i >= 0) VIS.splice(i, 1);
    if (bubbles[v.def.id]) { bubbles[v.def.id].remove(); delete bubbles[v.def.id]; }
    if (sel.kind === 'visitor' && sel.id === v.def.id) { sel = { kind: 'w', id: 'rica' }; lastInsp = ''; }
  }
  function visLeave(v, line) {
    if (line && TALK.on) talk(v, line);
    v.leaving = true;
    visGo(v, ENTRY, () => removeVisitor(v));
  }
  const waitThen = (v, s, f) => { v.wait = s; v.afterWait = f; };
  // Someone at a desk says a line, then the desk's worker answers (if they're free to talk).
  function visTalk(v, wid, line, reply) {
    if (!TALK.on || !line) return;
    if (!(reply && exchange(`vis.${v.kind}.${wid}`, [v.def.id, line], [[wid, reply]], 2.2))) talk(v, line);
  }

  // --- The Freelancer: your AI agent ---
  const freelancer = () => VIS.find(v => v.kind === 'free');
  function agentVisit(wid, tool) {
    let f = freelancer();
    if (!f) {
      f = spawnVisitor({ kind: 'free', tools: 0, idle: 0, def: { id: 'freelancer', name: 'Freelancer', role: 'Your AI agent (MCP)', jacket: '#3d5a80', hair: '#1d1d1f', style: 'spiky', acc: 'laptop', vibe: 'Works for tokens. Never sleeps. Types suspiciously fast.' } });
      if (!f) return;
      // signs in at reception first
      visGo(f, visitSpot('rica'), () => {
        f.at = 'rica';
        if (TALK.on && !critical(WK.rica)) {
          const [a, b] = deal('free.hello', FREELANCER.hello, x => x);
          TALK.scene = { steps: [['rica', a], ['freelancer', b]], i: 0, t: 0, event: true };
        }
        waitThen(f, f.target === 'rica' ? .01 : 4.5, () => { f.greeted = true; freeToDesk(f); });
      });
    }
    f.tools++; f.tool = tool; f.idle = 0;
    if (f.leaving) { f.leaving = false; f.target = wid; f.greeted = true; freeToDesk(f); return; }
    if (f.target !== wid) { f.target = wid; if (f.greeted) freeToDesk(f); }
    else if (f.at === wid && TALK.on && Math.random() < .35 && f.sayT <= 0) talk(f, fill(pick(FREELANCER.work), { tool: tool }) || pick(FREELANCER.work.filter(l => !l.includes('{'))));
  }
  function freeToDesk(f) {
    const wid = f.target; if (!wid || f.at === wid) return;
    f.walkTo = wid; f.wait = 0; f.afterWait = null;
    visGo(f, visitSpot(wid), () => {
      f.at = wid; f.walkTo = null;
      const line = fill(pick(FREELANCER.work), { tool: f.tool }) || 'Ako na bahala dito.';
      const w = WK[wid];
      const reply = w && wid !== 'boss' && !critical(w) && Math.random() < .7
        ? deal(`free.react.${wid}`, FREELANCER.react[wid] || FREELANCER.reactAny, x => x) : null;
      visTalk(f, wid, line, reply);
    });
  }

  // --- Couriers ---
  function courier(wid, look, carry, product, source, pickup) {
    const L0 = COURIER_LOOK[look];
    const v = spawnVisitor({ kind: 'courier', carry, product, source, pickup, target: wid, def: { id: 'c' + (++visSeq), name: L0.name, role: L0.role, jacket: L0.jacket, hat: L0.hat, acc: pickup ? null : carry } });
    if (!v) return;
    visGo(v, visitSpot(wid), () => {
      v.at = wid;
      const slots = { product: shortName(product), source };
      if (pickup) {
        const line = deal(`courier.pick.${wid}`, COURIER.pickup[wid] || COURIER.bye, x => x);
        if (TALK.on && !critical(WK[wid])) talk(WK[wid], line);
        v.def.acc = carry;
      } else {
        const line = deal('courier.drop', COURIER.drop, t => fill(t, slots));
        const reply = deal(`courier.thanks.${wid}`, COURIER.thanks[wid] || COURIER.thanksAny, x => x);
        visTalk(v, wid, line, critical(WK[wid]) ? null : reply);
        fly({ x: v.pos.x, y: v.pos.y, z: 8 }, handPt(WK[wid]), null, 1);
        v.def.acc = null;
      }
      waitThen(v, 4, () => visLeave(v, pick(COURIER.bye)));
    });
  }

  // --- Grand opening: an add-on desk that was a "space for rent" last time is in the licence now ---
  const TRUCK_X = 28.5;
  const trucks = [];
  {
    let prevOff = null;
    try { prevOff = JSON.parse(localStorage.getItem('studio.off') || 'null'); } catch { }
    try { localStorage.setItem('studio.off', JSON.stringify([...OFF])); } catch { }
    if (Array.isArray(prevOff))
      prevOff.filter(id => !OFF.has(id) && WK[id]?.def.annex).forEach((id, i) => trucks.push({ id, y: 31, stopY: WK[id].def.home[1], state: 'wait', t: 2.5 + i * 9 }));
  }
  const ADDON_NAME = { scenia: 'Scene Maker', clip: 'Agent Clipper', pina: 'Pin Maker', shoppy: 'Shopee Clerk' };
  function truckTick(dt) {
    for (const tr of trucks) {
      if (tr.state === 'wait') { if ((tr.t -= dt) <= 0) tr.state = 'in'; continue; }
      if (tr.state === 'in') { tr.y -= dt * 4; if (tr.y <= tr.stopY) { tr.y = tr.stopY; tr.state = 'stop'; tr.t = 5; openDesk(tr.id); } continue; }
      if (tr.state === 'stop') { if ((tr.t -= dt) <= 0) tr.state = 'out'; continue; }
      if (tr.state === 'out') { tr.y -= dt * 5; if (tr.y < -4) tr.state = 'gone'; }
    }
    for (let i = trucks.length - 1; i >= 0; i--) if (trucks[i].state === 'gone') trucks.splice(i, 1);
  }
  function openDesk(id) {
    const w = WK[id];
    celebrate();
    log(`Grand opening! ${w.def.name}'s ${ADDON_NAME[id] || 'add-on'} desk just moved in.`, 'ok');
    TALK.scene = { steps: [[id, OPENING[id] || 'Grand opening!'], ['boss', OPENING.boss]], i: 0, t: 0, event: true };
    w.flash = 2;
  }
  function drawTruck(tr) {
    const y = tr.y, x = TRUCK_X;
    box(x, y - 1.5, 0, 1.1, 2.6, 11, tone('#ff8a2a'));                       // the box (with the desk inside)
    box(x, y + 1.1, 0, 1.1, 1.0, 7, tone('#fff1dc'));                         // the cab
    const [a, b] = iso(x + 1.1, y + 1.6, 4); px(a - 1, b - 2, 2, 2, '#5fd3e6');   // windscreen
    for (const wy of [y - 1, y + 1.5]) { const [c, d] = iso(x + 1.1, wy, 0); px(c - 1, d - 2, 3, 3, '#1d1d1f'); }
    const [s, t] = iso(x + 1.1, y - .2, 7); px(s - 3, t - 2, 6, 2, '#fff1dc');   // "MOVING" stripe
  }

  function visTick(dt) {
    truckTick(dt);
    for (const v of [...VIS]) {
      v.sayT = Math.max(0, v.sayT - dt);
      if (v.kind === 'free' && !v.leaving && (v.idle += dt) > VISIT_LEAVE()) {
        if (TALK.on && !critical(WK.rica)) talk(WK.rica, pick(FREELANCER.bye));
        visLeave(v);
      }
      if (v.walk) {
        const p = v.walk.pts[v.walk.i];
        const dx = p.x - v.pos.x, dy = p.y - v.pos.y, dist = Math.hypot(dx, dy), st = 2.8 * dt;
        v.phase += dt * 10;
        if (dist <= st) {
          v.pos.x = p.x; v.pos.y = p.y;
          if (++v.walk.i >= v.walk.pts.length) { v.walk = null; const t = v.then; v.then = null; t && t(); }
        } else { v.pos.x += dx / dist * st; v.pos.y += dy / dist * st; }
        continue;
      }
      if (v.wait > 0 && (v.wait -= dt) <= 0 && v.afterWait) { const f = v.afterWait; v.afterWait = null; f(); }
    }
  }
  function clearVisitors() { for (const v of [...VIS]) removeVisitor(v); }

  /* ---------- Live / replay: apply one real event ---------- */
  function applyEvent(e, fx) {
    // The upload queue running isn't anyone's work: it only turns Cap's beacon green (he's watching).
    if (e.status === 'progress') return;   // live-only; handled in push()
    if (e.stage === 'queue') {
      const on = e.status === 'start';
      if (on !== L.queueOn) log(on ? 'Upload queue started. Cap is watching for CAPTCHAs.' : 'Upload queue finished.', '', hhmm(new Date(e.at)));
      L.queueOn = on;
      return;
    }
    const wid = STAGE_WORKER[e.stage]; if (!wid || WK[wid].off) return;
    const w = WK[wid], name = (e.product || e.key).replace(/^\d{8}_\d{6}(_[0-9a-f]{4,8})?_/i, ''), at = new Date(e.at).getTime(), time = hhmm(new Date(at));
    L.cursorMs = Math.max(L.cursorMs, at);
    if (w.def.annex) L.annexAt = at;
    switch (e.status) {
      case 'start': {
        // A product is only ever at one step: reaching this desk means any earlier desk is done with it.
        for (const o of workers) if (o !== w && o.active.has(e.key)) o.active.delete(e.key);
        const prev = L.lastAt[e.key];
        if (fx && prev !== wid) fly(prev ? handPt(WK[prev]) : e.key.startsWith('scenes-') ? handPt(WK.scenia) : DOOR, handPt(w), null);
        if (fx && prev && prev !== wid && prev !== 'cap' && wid !== 'cap') handoffTalk(prev, wid, name);
        L.lastAt[e.key] = wid;
        w.active.set(e.key, { product: name, since: at, blocked: false, stage: e.stage, detail: e.detail });
        log(`${w.def.name} started the ${STAGE_LABEL[e.stage]}: ${name}`, '', time);
        break;
      }
      case 'done': {
        if (e.stage === 'captcha') {
          w.active.delete(e.key); w.done++; w.streak = w.streak > 0 ? w.streak + 1 : 1; w.last = `Solved: ${name}`;
          if (fx) { w.flash = 1.4; w.sayT = 4; w.sayText = pick(CAPTCHA_SOLVED); w.sayCls = 'ok'; capSolved(); captchaThanks(e.key); }
          log(`Security Check solved: ${name}`, 'ok', time);
          break;
        }
        w.active.delete(e.key); w.done++; w.streak = w.streak > 0 ? w.streak + 1 : 1;
        w.last = e.detail ? `${name} · ${e.detail}` : `${STAGE_LABEL[e.stage]} done: ${name}`;
        const k = STAT_FOR_DONE[e.stage]; if (k && e.key !== 'find-products') { L.stats[k]++; if (fx) milestone(k, L.stats[k]); }   // a Find lists products, it doesn't import any
        if (e.stage === 'stitch') L.archived++;
        if (fx) { w.flash = 1.4; if (PLATFORM[e.stage]) reportToBoss(w, `${name} posted to ${PLATFORM[e.stage]}`, true, null, e.detail); else react(w, 'done', name); }
        // Level 6: a runner comes to take the finished Shopee video / pin out of the building.
        if (fx && (e.stage === 'shopee' || e.stage === 'pinterest')) courier(wid, e.stage === 'shopee' ? 'shopee' : 'pin', e.stage === 'shopee' ? 'phone2' : 'pinbox', name, null, true);
        log(`${w.def.name} finished the ${STAGE_LABEL[e.stage]}: ${name}`, 'ok', time);
        break;
      }
      case 'failed': {
        if (e.stage === 'captcha') {
          w.active.delete(e.key); w.streak = w.streak < 0 ? w.streak - 1 : -1; w.last = `Not solved: ${name}${e.detail ? ' · ' + e.detail : ''}`;
          if (fx) { w.failT = 4; w.failText = 'Timed out'; w.sayT = 4; w.sayText = pick(CAPTCHA_MISSED); w.sayCls = 'warn'; }
          log(`Security Check not solved: ${name}${e.detail ? ` (${e.detail})` : ''}`, 'bad', time);
          break;
        }
        w.active.delete(e.key); L.stats.retries++; w.streak = w.streak < 0 ? w.streak - 1 : -1;
        w.last = `Failed: ${name}${e.detail ? ' · ' + e.detail : ''}`;
        if (fx) { w.failT = 4; w.failText = failLine(w, name); if (PLATFORM[e.stage]) reportToBoss(w, `${name} didn't post to ${PLATFORM[e.stage]}`, false, null, e.detail); }
        log(`${w.def.name}: the ${STAGE_LABEL[e.stage]} failed for ${name}${e.detail ? ` (${e.detail})` : ''}`, 'bad', time);
        break;
      }
      case 'blocked': {
        const isNew = !w.active.get(e.key)?.blocked;
        const a = w.active.get(e.key) || { product: name, since: at, stage: e.stage };
        a.blocked = true; a.detail = e.detail; w.active.set(e.key, a);
        if (isNew) {
          L.stats.captchas++;
          log(`${w.def.name} caught a Security Check: ${name}${e.detail ? ` (${e.detail})` : ''}. Solve it in the browser window.`, 'bad', time);
        }
        break;
      }
      case 'unblocked': {
        const a = w.active.get(e.key); if (a) a.blocked = false;
        // Cap shows the solve; the boss stays quiet.
        log(`Security Check cleared: ${name}`, 'ok', time);
        break;
      }
      case 'closed': {
        w.active.delete(e.key);
        log(`${w.def.name}: ${STAGE_LABEL[e.stage] ?? e.stage} for ${name} was interrupted (the app restarted)`, 'warn', time);
        break;
      }
      case 'note': {
        // A quick action (an agent's tool call): busy for a few seconds, no crystal, no stats.
        if (fx || Date.now() - at < 10000) { w.noteT = 6; w.noteText = e.detail || 'working'; }
        w.last = `Your agent: ${e.detail || 'working'}`;
        const text = `${w.def.name}: ${e.detail || 'working'} (your agent)`;
        if (logs[0]?.text !== text) log(text, '', time);
        break;
      }
      case 'visit': {
        // Your agent called a tool that belongs to this desk: the Freelancer walks over.
        if (fx || Date.now() - at < 60000) agentVisit(wid, e.detail || 'a tool');
        break;
      }
      case 'arrive': {
        const src = e.detail || 'outside';
        log(`Delivery from ${src} for ${w.def.name}: ${name}`, '', time);
        if (fx) courier(wid, /discord/i.test(src) ? 'discord' : 'cloud', { shoppy: 'film', pina: 'pinbox' }[wid] || 'parcel', name, src, false);
        break;
      }
      case 'nocredit': {
        L.creditOutAt = at; if (e.detail) L.account = e.detail;
        if (fx || Date.now() - at < 120000) w.noCreditT = 8;
        if (fx) noCreditTalk();
        log(`Flow credits ran out${e.detail ? `: ${e.detail}` : ''}`, 'warn', time);
        break;
      }
    }
  }
  function loadLive() {
    resetWorld(); mode = 'live';
    for (const e of L.events) applyEvent(e, false);
    pruneStale();
    renderFloor();
  }
  // A start with no matching done (app restarted mid-job, an exception path) must not keep a desk busy forever.
  // How long each kind of work can plausibly take before a desk is cleared anyway (minutes).
  const STALE_MIN = { video: 45, pinvideo: 45, scene: 45, clip: 120, captcha: 60, stitch: 30, tiktok: 30, pinterest: 30, shopee: 30 };
  function pruneStale() {
    const now = Date.now();
    for (const w of workers) for (const [k, a] of w.active) {
      const limit = (a.blocked ? 60 : STALE_MIN[a.stage] ?? 15) * 60000;
      if (now - a.since > limit) w.active.delete(k);
    }
  }
  function startReplay() {
    resetWorld(); mode = 'replay';
    R = { list: L.events.slice(), i: 0, wait: .8, endT: 0 };
    if (!R.list.length) log('Nothing to replay yet today.', 'warn', '--:--');
    else log(`Replaying ${R.list.length} events from today.`, '', hhmm(new Date(R.list[0].at)));
    renderFloor();
  }

  /* ---------- Demo simulation (the original mockup) ---------- */
  const sendTo = (id, job, from) => { const w = WK[id]; fly(from, handPt(w), () => w.queue.push(job)); };
  function demoClock(extra = 0) { const m = 9 * 60 + Math.floor(S.t) + extra; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  const dlog = (t, k) => log(t, k, demoClock());
  function spawnProduct() {
    const p = PRODUCTS[S.pi++ % PRODUCTS.length];
    const plats = ['tiktok']; if (Math.random() < .45) plats.push('pinterest'); if (Math.random() < .6) plats.push('shopee');
    let pid = '17'; for (let i = 0; i < 17; i++) pid += Math.floor(Math.random() * 10);
    const job = { id: ++S.jid, name: p[0], short: p[1], tag: p[2], type: p[3], pid, platforms: plats, delivered: 0 };
    S.jobs.push(job); S.stats.in++;
    dlog(`New product arrived: ${job.name}`);
    sendTo('rica', job, DOOR);
  }
  function startJob(w) {
    w.job = w.queue.shift(); w.idle = 0; w.progress = 0; w.failChecked = false; w.state = 'working';
    w.stage = w.def.stage;
    w.dur = STAGE[w.stage].dur * rnd(.8, 1.2);
    if (w.stage === 'intake' && (S.forceCaptcha || Math.random() < .1)) { S.forceCaptcha = false; w.state = 'blocked'; S.stats.captchas++; dlog(`Cap caught a Security Check while Rica opened ${w.job.name}. Waiting for you.`, 'bad'); }
    if (w.stage === 'video') {
      if (S.credits < CREDIT_COST) { w.state = 'nocredit'; w.timer = 3; dlog(`Flow credits ran out on account #${S.account}.`, 'warn'); }
      else S.credits -= CREDIT_COST;
    }
  }
  function finishJob(w) {
    const j = w.job, d = w.def, from = handPt(w);
    w.done++; w.flash = 1.4;
    switch (w.stage) {
      case 'intake': w.last = `Logged ${j.name} · ID ${j.pid}`; dlog(`Rica logged ${j.name} and passed it to Banana.`); sendTo('banana', j, from); break;
      case 'image': w.last = `Montage image 9:16 · ${j.name} · title-only cover`; dlog(`Banana finished the montage for ${j.name} and passed it to Flo.`); sendTo('flo', j, from); break;
      case 'video': S.stats.videos++; w.last = `8s clip · ${j.name} · Flow account #${S.account}`; dlog(`Flo finished the Flow video for ${j.name}.`, 'ok'); sendTo('gem', j, from); break;
      case 'script': S.stats.scripts++; w.last = `${j.name} na sulit! Tipid at matibay. Order mo na! #${j.tag} #tiktokfinds`; dlog(`Gem wrote the voiceover script for ${j.name}.`); sendTo('eleven', j, from); break;
      case 'voice': w.last = `voiceover.mp3 · ${Math.floor(rnd(11, 17))}s · Taglish`; dlog(`Eleven recorded the voiceover for ${j.name}.`); sendTo('stitch', j, from); break;
      case 'stitch': {
        S.stats.stitched++; S.archived++;
        w.last = `${j.tag}.mp4 · 1080p · clips + voiceover + music + watermark`;
        dlog(`Stitch finished ${j.tag}.mp4 and sent it to ${j.platforms.map(p => PLATFORM[p]).join(', ')}.`, 'ok');
        const ids = { tiktok: 'tok', pinterest: 'pina', shopee: 'shoppy' };
        j.platforms.forEach(p => sendTo(ids[p], j, from));
        break;
      }
      case 'post': {
        const p = d.platform; S.stats[p]++;
        if (p === 'tiktok') w.last = `Scheduled ${demoClock(Math.floor(rnd(30, 180)))} · AI label on · product linked`;
        if (p === 'pinterest') w.last = `Pin 1000×1500 · "${j.name}" · SEO title + description`;
        if (p === 'shopee') { const cap = `${j.short} na sulit at matibay! Swak sa araw-araw 🔥 Order mo na! #${j.tag} #${j.type} #budgetfinds #shopeeph`; w.last = `${cap} (${cap.length}/150)`; }
        dlog(`${d.name} posted ${j.name} to ${PLATFORM[p]}.`, 'ok');
        reportToBoss(w, `${j.name} posted to ${PLATFORM[p]}`, true, () => { j.delivered++; if (j.delivered >= j.platforms.length) { S.jobs = S.jobs.filter(x => x !== j); dlog(`${j.name} is done on every platform.`, 'ok'); } });
        break;
      }
    }
    if (w.stage !== 'post') react(w, 'done', j.name);
    w.job = null; w.state = 'idle';
  }
  function demoWorker(w, dt) {
    if (demoAddon(w)) {
      if (!S.annex) return;
      w.progress += dt / 9;
      if (w.progress >= 1) { w.progress = 0; w.done++; w.flash = 1.4; w.last = w.def.id === 'scenia' ? `Scene ${w.done} · prompt → image → Flow video` : `Clip ${w.done} · trimmed for Facebook + YouTube`; dlog(`${w.def.name} finished ${w.def.id === 'scenia' ? 'a scene' : 'a clip'} in the Annex.`); }
      return;
    }
    if (w.at === 'fun') { if (w.queue.length) callBack(w, true); return; }
    if (!w.job) {
      if (w.queue.length) startJob(w);
      else { w.idle += dt; if (w.idle > 7 && !w.def.noBreak) walkTo(w, 'break'); }
      return;
    }
    switch (w.state) {
      case 'blocked': return;
      case 'nocredit':
        w.timer -= dt;
        if (w.timer <= 0) { S.account = S.account % 3 + 1; S.credits = 100 - CREDIT_COST; w.state = 'working'; dlog(`Flow switched to Google account #${S.account}. Flo kept going.`, 'warn'); }
        return;
      case 'error': w.timer -= dt; if (w.timer <= 0) { w.state = 'working'; w.progress = 0; } return;
      case 'working':
        w.progress += dt / w.dur;
        if (w.stage === 'video' && !w.failChecked && w.progress > .55) {
          w.failChecked = true;
          if (Math.random() < .08) { w.state = 'error'; w.timer = 2.5; S.stats.retries++; dlog(`Flow failed on ${w.job.name}. Flo is retrying.`, 'bad'); return; }
        }
        if (w.progress >= 1) finishJob(w);
    }
  }
  function demoSolve() {
    const r = WK.rica;
    if (r.state === 'blocked') {
      r.state = 'working'; S.solved++; WK.cap.done++; WK.cap.flash = 1.4; WK.cap.last = `Solved: ${r.job.name}`;
      WK.boss.last = `Solved ${S.solved} Security Check${S.solved === 1 ? '' : 's'} today`;
      dlog('You solved the Security Check. Rica is back to work.', 'ok');
    }
  }

  /* ---------- Step ---------- */
  let pruneT = 0;
  function liveWorker(w, dt) {
    w.failT = Math.max(0, w.failT - dt); w.noCreditT = Math.max(0, w.noCreditT - dt); w.noteT = Math.max(0, w.noteT - dt);
    w.stretchT = Math.max(0, w.stretchT - dt);
    if (w.def.annex) return;
    const busy = w.active.size > 0 || w.failT > 0 || w.noteT > 0;
    if (w.at === 'fun') { if (busy || !breaksOn) callBack(w, busy); return; }
    if (busy) { w.idle = 0; return; }
    w.idle += dt;
    // Desk-only staff (Cap, Rica, you) never leave: a quick stretch at the desk instead.
    if (w.def.noBreak) { if ((w.microT -= dt) <= 0) { w.microT = rnd(40, 90); w.stretchT = 2.2; } return; }
    if (breaksOn && w.idle > (mode === 'replay' ? 6 : 20)) walkTo(w, 'break');
  }
  function step(dt) {
    for (const w of workers) {
      w.flash = Math.max(0, w.flash - dt); w.sayT = Math.max(0, w.sayT - dt);
      // Real work arrived while on the way up: turn round and run back.
      if (w.walk && (w.walk.dest === 'up' || w.walk.dest === 'fun')
          && (mode === 'demo' ? w.queue.length : (w.active.size || w.failT > 0 || w.noteT > 0))) callBack(w, true);
      if (w.walk) {
        const p = w.walk.pts[w.walk.i];
        const dx = p.x - w.pos.x, dy = p.y - w.pos.y, dist = Math.hypot(dx, dy), st = (w.rush ? 5.5 : 2.6) * dt;   // rushing back to real work = running
        if (dist <= st) {
          w.pos.x = p.x; w.pos.y = p.y;
          if (++w.walk.i >= w.walk.pts.length) arrive(w, w.walk.dest);
        }
        else { w.pos.x += dx / dist * st; w.pos.y += dy / dist * st; }
        w.phase += dt * 10; continue;
      }
      if (mode === 'demo') demoWorker(w, dt); else liveWorker(w, dt);
    }
    if (mode === 'demo') {
      S.t += dt; S.spawnIn -= dt;
      if (S.spawnIn <= 0) { if (S.jobs.length < 3) spawnProduct(); S.spawnIn = rnd(11, 18); }
    } else if (mode === 'replay' && R) {
      R.wait -= dt;
      while (R.wait <= 0 && R.i < R.list.length) {
        const e = R.list[R.i++]; applyEvent(e, true);
        const nx = R.list[R.i];
        R.wait += nx ? Math.min(2.5, Math.max(.25, (new Date(nx.at) - new Date(e.at)) / 1000 / 90)) : 0;
      }
      if (R.i >= R.list.length) { R.endT += dt; if (R.endT > 4) { loadLive(); setModeButtons(); log('Replay finished. Back to live.', 'ok'); } }
    } else {
      pruneT += dt; if (pruneT > 5) { pruneT = 0; pruneStale(); }
    }
    petsTick(dt);
    visTick(dt);
    confettiTick(dt);
    talkTick(dt);
    for (const f of flights) f.t += dt / f.dur;
    const done = flights.filter(f => f.t >= 1); flights = flights.filter(f => f.t < 1); done.forEach(f => f.on && f.on());
    if (!!annexLit() !== floorLit) renderFloor();
  }

  /* ---------- Render ---------- */
  let anim = 0;
  const flightPos = f => { const e = f.t < .5 ? 2 * f.t * f.t : 1 - (-2 * f.t + 2) ** 2 / 2; return { x: f.a.x + (f.b.x - f.a.x) * e, y: f.a.y + (f.b.y - f.a.y) * e, z: f.a.z + (f.b.z - f.a.z) * e + Math.sin(Math.PI * e) * 28 }; };
  const trayCount = w => mode === 'demo' ? w.queue.length : Math.max(0, w.active.size - 1);
  // Level 5: what someone is doing in a Fun Floor room (drawn on top of their sprite).
  function drawAct(sx, sy, act) {
    const t = REDUCE ? 0 : anim;
    switch (act) {
      case 'coffee': px(sx + 4, sy - 9, 3, 3, '#fff4ea'); px(sx + 7, sy - 8, 1, 1, '#fff4ea'); if (Math.floor(t * 2) % 2) px(sx + 5, sy - 12, 1, 2, 'rgba(255,255,255,.6)'); break;
      case 'game': px(sx - 3, sy - 8, 6, 2, '#2a2a33'); px(sx - 2, sy - 8, 1, 1, '#5fd3e6'); px(sx + 1, sy - 8, 1, 1, '#ff5a3a'); break;
      case 'sing': px(sx + 4, sy - 13, 2, 2, '#2a1d18'); px(sx + 4, sy - 11, 1, 4, '#8a8a90');
        { const k = Math.floor(t * 3) % 3; px(sx + 7 + k, sy - 20 - k * 2, 2, 2, '#ff6fa8'); px(sx + 9 + k, sy - 24 - k, 1, 3, '#ff6fa8'); } break;
      case 'eat': px(sx - 3, sy - 7, 6, 2, '#fff4ea'); px(sx - 2, sy - 8, 4, 1, '#ffb347'); break;
      case 'pong': px(sx + 4, sy - 9, 3, 3, '#d8282a'); px(sx + 5, sy - 6, 1, 2, '#6b3f22'); break;
      case 'nap': if (Math.floor(t * 1.5) % 2) px(sx + 5, sy - 22, 3, 1, '#bfe6ff'); break;
      case 'chill': px(sx + 4, sy - 8, 2, 3, '#ff8a2a'); px(sx + 4, sy - 9, 2, 1, '#86d993'); break;
      case 'soda': px(sx + 4, sy - 9, 2, 4, '#e8423f'); px(sx + 4, sy - 8, 2, 1, '#fff4ea'); break;
    }
  }
  function render2() {
    g = ctx;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(floor2Cv, 0, 0, W, H);
    const list = statics2.slice();
    for (const w of workers) {
      if (w.off || (w.floor || 1) !== 2) continue;
      const fun = w.at === 'fun' && w.fun;
      list.push({ k: w.pos.x + w.pos.y + (w.lift ? 2 : 0), draw: () => {
        const [sx, sy] = iso(w.pos.x, w.pos.y, w.lift || 0);
        if (sel.kind === 'w' && sel.id === w.def.id) {
          const a = REDUCE ? .9 : .55 + .4 * Math.sin(anim * 5);
          ctx.strokeStyle = `rgba(255,214,140,${a})`; ctx.lineWidth = 1; ctx.beginPath();
          ctx.moveTo(sx - 10, sy + .5); ctx.lineTo(sx, sy - 4.5); ctx.lineTo(sx + 10, sy + .5); ctx.lineTo(sx, sy + 5.5); ctx.closePath(); ctx.stroke();
        }
        const act = fun ? fun.act : '';
        const bob = !REDUCE && (act === 'sing' || act === 'game' || act === 'pong') ? Math.floor(anim * 4 + w.def.home[0]) % 2 : 0;
        sprite(sx, sy, w.def, { bob, bobOn: !REDUCE && (act === 'sing' || act === 'game' || act === 'pong'), walk: !!w.walk, phase: w.phase, sleep: act === 'nap', ...spriteOpts(w) });
        if (act) drawAct(sx, sy, act);
      } });
    }
    // the ping-pong ball, only while two people are actually playing
    const players = workers.filter(w => w.floor === 2 && w.at === 'fun' && w.fun?.room === 'pingpong');
    if (players.length >= 2) list.push({ k: 25, draw: () => {
      const u = REDUCE ? .5 : (Math.sin(anim * 3) + 1) / 2;
      const [sx, sy] = iso(11.9 + u * 4.2, 12.9, 5 + Math.abs(Math.sin(anim * 6)) * 5);
      px(sx, sy, 2, 2, '#ffffff');
    } });
    list.sort((a, b) => a.k - b.k);
    for (const d of list) d.draw();
    for (const c of confetti) px(c.x, c.y, c.s ? 2 : 1, c.s ? 1 : 2, c.c);
  }
  function render() {
    if (viewFloor === 2) return render2();
    g = ctx;
    ctx.clearRect(0, 0, W, H);
    if (MODERN) updateDoors();
    ctx.drawImage(floorCv, 0, 0, W, H);
    if (sel.kind === 'room') {
      const r = ROOMS[sel.id], a = .55 + .35 * Math.sin(anim * 4);
      ctx.strokeStyle = `rgba(255,214,140,${REDUCE ? .9 : a})`; ctx.lineWidth = 1.5; ctx.beginPath();
      const pts = [iso(r.x, r.y), iso(r.x + r.w, r.y), iso(r.x + r.w, r.y + r.h), iso(r.x, r.y + r.h)];
      ctx.moveTo(...pts[0]); pts.slice(1).forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.stroke();
    }
    const list = statics.slice();
    list.push({ k: 20.25, draw: () => { const [sx, sy] = iso(10.1, 10.1, 6); crystal(sx, sy - 2 - (REDUCE ? 0 : Math.round(Math.sin(anim * 2) * 1.5)), 2); } });
    list.push({ k: cat.pos.x + cat.pos.y + (cat.z ? 1.6 : 0), draw: () => { const [sx, sy] = iso(cat.pos.x, cat.pos.y, cat.z); drawCat(sx, sy); } });
    list.push({ k: bird.fly ? 99 : bird.pos.x + bird.pos.y + 1, draw: () => { const [sx, sy] = iso(bird.pos.x, bird.pos.y, bird.pos.z); drawBird(sx, sy); } });
    // Level 6: visitors + moving trucks
    for (const v of VIS) list.push({ k: v.pos.x + v.pos.y, draw: () => {
      const [sx, sy] = iso(v.pos.x, v.pos.y);
      if (sel.kind === 'visitor' && sel.id === v.def.id) {
        const a = REDUCE ? .9 : .55 + .4 * Math.sin(anim * 5);
        ctx.strokeStyle = `rgba(140,214,255,${a})`; ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(sx - 10, sy + .5); ctx.lineTo(sx, sy - 4.5); ctx.lineTo(sx + 10, sy + .5); ctx.lineTo(sx, sy + 5.5); ctx.closePath(); ctx.stroke();
      }
      const typing = v.kind === 'free' && !v.walk && v.at && v.at !== 'rica' && !REDUCE;
      sprite(sx, sy, v.def, { walk: !!v.walk, phase: v.phase, bob: typing ? Math.floor(anim * 6) % 2 : 0, bobOn: typing });
    } });
    for (const tr of trucks) if (tr.state !== 'wait') list.push({ k: TRUCK_X + tr.y + 3, draw: () => drawTruck(tr) });
    workers.forEach((w, idx) => {
      if (w.off) return;   // add-on not in this licence: empty desk
      if ((w.floor || 1) !== 1) return;   // upstairs on the Fun Floor
      const st = stateOf(w);
      const inAnnex = !!w.def.annex && w.pos.x > 23.5;
      list.push({ k: w.pos.x + w.pos.y, annex: inAnnex, draw: () => {
        const [sx, sy] = iso(w.pos.x, w.pos.y);
        if (sel.kind === 'w' && sel.id === w.def.id) {
          const a = REDUCE ? .9 : .55 + .4 * Math.sin(anim * 5);
          ctx.strokeStyle = `rgba(255,214,140,${a})`; ctx.lineWidth = 1; ctx.beginPath();
          ctx.moveTo(sx - 10, sy + .5); ctx.lineTo(sx, sy - 4.5); ctx.lineTo(sx + 10, sy + .5); ctx.lineTo(sx, sy + 5.5); ctx.closePath(); ctx.stroke();
        }
        const working = st === 'working';
        const bob = !REDUCE && working ? (Math.floor(anim * 5 + w.def.home[0]) % 2) : 0;
        sprite(sx, sy, w.def, { bob, bobOn: !REDUCE && working, walk: st === 'walking', phase: w.phase, sleep: st === 'break' || st === 'off', stretch: w.stretchT > 0, ...spriteOpts(w) });
        if ((working || st === 'error' || st === 'blocked' || st === 'nocredit') && MODERN) {
          // a slim pill: demo / stopped = how far it got; live work = a segment gliding across
          const col = st === 'working' ? '#ffb347' : st === 'nocredit' ? '#ffd36b' : '#ff6b5b';
          rrect(sx - 7, sy - 29.4, 14, 2.6, 1.3, 'rgba(30,18,12,.85)');
          if (mode === 'demo' || st !== 'working') rrect(sx - 6.3, sy - 28.7, Math.max(1.2, 12.6 * Math.min(1, mode === 'demo' ? w.progress : 1)), 1.2, .6, col);
          else { const p = REDUCE ? .35 : (anim * .8 + idx * .19) % 1.5 - .3, a = Math.max(0, p), b = Math.min(1, p + .32); if (b > a) rrect(sx - 6.3 + 12.6 * a, sy - 28.7, 12.6 * (b - a), 1.2, .6, col); }
        } else if (working || st === 'error' || st === 'blocked' || st === 'nocredit') {
          px(sx - 7, sy - 29, 14, 3, '#2a1a14');
          const col = st === 'working' ? '#ffb347' : st === 'nocredit' ? '#ffd36b' : '#ff6b5b';
          if (mode === 'demo' || st !== 'working') px(sx - 6, sy - 28, Math.max(1, Math.round(12 * Math.min(1, mode === 'demo' ? w.progress : 1))), 1, col);
          else { const off = REDUCE ? 0 : Math.floor(anim * 10 + idx * 3) % 16 - 4; const x0 = Math.max(0, off), x1 = Math.min(12, off + 4); if (x1 > x0) px(sx - 6 + x0, sy - 28, x1 - x0, 1, col); }
        }
      } });
      const n = trayCount(w);
      if (n) list.push({ k: w.def.home[0] + w.def.home[1] + 2.2, annex: !!w.def.annex, draw: () => {
        for (let i = 0; i < Math.min(3, n); i++) { const [a, b] = iso(w.def.home[0] - .7 + i * .45, w.def.home[1] + 1.05, w.def.deskZ + 1); crystal(a, b, 1); }
      } });
    });
    list.sort((a, b) => a.k - b.k);
    // Annex lights off: its own desks + staff are drawn dimmed, in place. (It used to be one tall
    // dark block painted over the strips afterwards — that block cut across the Film set and the
    // walls, which read as a rendering glitch whenever the Annex sat idle 10+ minutes.)
    const lit = annexLit();
    for (const d of list) {
      if (d.annex && !lit) { ctx.filter = 'brightness(.45) saturate(.7)'; d.draw(); ctx.filter = 'none'; }
      else d.draw();
    }
    // Credits the goldfish (water = Flow credit level).
    drawTank();
    for (const f of flights) {
      const p = flightPos(f); const [sx, sy] = iso(p.x, p.y, p.z);
      f.trail.push([sx, sy]); if (f.trail.length > 8) f.trail.shift();
      f.trail.forEach(([a, b], i) => px(a, b - 4, 1, 1, `rgba(255,200,120,${(i + 1) / 10})`));
      crystal(sx, sy, 1);
    }
    for (const c of confetti) px(c.x, c.y, c.s ? 2 : 1, c.s ? 1 : 2, c.c);
  }
  // Light (lamp halos, monitor glow, alarm, flights): drawn on the full-resolution visible canvas
  // AFTER the sharp pixel scene is copied up, so halos stay soft instead of turning into blocks.
  function renderGlows() {
    g = out;
    out.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    const lit = annexLit();
    g.globalCompositeOperation = 'lighter';
    const fl = REDUCE ? 1 : .85 + .15 * Math.sin(anim * 3);
    if (viewFloor === 2) {
      for (const [x, y, z, r, col, a, pulse] of glows2) {
        const [sx, sy] = iso(x, y, z);
        glow(sx, sy, r, col, pulse && !REDUCE ? a * (.7 + .3 * Math.sin(anim * 2.4 + x)) : a);
      }
      g.globalCompositeOperation = 'source-over';
      out.setTransform(1, 0, 0, 1, 0, 0);
      g = ctx;
      return;
    }
    lamps.forEach(([x, y]) => { const [sx, sy] = iso(x, y); glow(sx, sy - 22, 18, '255,190,100', .32 * fl); });
    monitors.forEach(m => { if (!m.annex || lit) glow(m.p[0], m.p[1], 12, '255,200,120', .28); });
    { const [sx, sy] = iso(10.1, 10.1, 12); glow(sx, sy, 26, '255,150,50', .45 * fl); }
    { const [sx, sy] = iso(.5, 12); glow(sx, sy, 20, '255,150,60', .35); }
    { const [sx, sy] = iso(12, 26.5); glow(sx, sy, 22, '255,150,60', .35); }
    { const [sx, sy] = iso(22.35, 1.65, 21); glow(sx, sy, 16, '255,230,170', .45); }
    { const [sx, sy] = iso(6.05, 10.25, 14); glow(sx, sy, 14, '255,236,190', .4); }
    if (stateOf(WK.flo) === 'working') poly([iso(22.35, 1.65, 20), iso(18.8, 4.6), iso(21.6, 3.4)], 'rgba(255,214,150,.09)');
    // Modern: rings rippling out across the floor from Cap's desk (iso circle = 11.3 × 5.66 per tile).
    const ripple = (rgb, n, speed, maxR, a) => {
      const [cx, cy] = iso(4, 19.7);
      for (let k = 0; k < n; k++) {
        const ph = REDUCE ? .5 : (anim * speed + k / n) % 1, R = .4 + ph * maxR;
        g.beginPath(); g.ellipse(cx, cy, R * 11.3, R * 5.66, 0, 0, Math.PI * 2);
        g.strokeStyle = `rgba(${rgb},${((1 - ph) * a).toFixed(3)})`; g.lineWidth = .8; g.stroke();
      }
    };
    if (capBlocked()) {
      const [sx, sy] = iso(2.21, 20.41, 20); const pulse = REDUCE ? .7 : (Math.floor(anim * 6) % 2 === 0 ? .85 : .2);
      glow(sx, sy, 22, '255,70,40', pulse);
      const [wx, wy] = iso(3.9, 17.3, 9); glow(wx, wy, 30, '255,80,50', pulse * .5);
      if (MODERN) ripple('255,70,50', 3, .7, 3.4, .6);
    } else if (L.queueOn) {
      // ~4 s per breath
      const breath = REDUCE ? .4 : .12 + .38 * (.5 + .5 * Math.sin(anim * 1.6));
      const [sx, sy] = iso(2.21, 20.41, 20); glow(sx, sy, 18, '80,230,120', breath);
      if (MODERN) ripple('80,230,120', 1, .25, 2.4, .35);
    }
    // Modern: each doorway's floor light brightens as someone comes through.
    if (MODERN) for (const f of DOOR_FX) {
      if (f.annex && !lit) continue;
      const [dx, dy] = iso(f.mx, f.my); glow(dx, dy, 9, '255,205,140', .05 + .32 * f.near);
    }
    if (stateOf(WK.eleven) === 'working') { const [sx, sy] = iso(18.9, 9.1, 11.5); glow(sx, sy, 14, '255,80,50', .5 * fl); }
    if (lit) { const [sx, sy] = iso(25.5, 8, 10); glow(sx, sy, 40, '255,170,90', .12); }
    for (const f of flights) { const p = flightPos(f); const [sx, sy] = iso(p.x, p.y, p.z); glow(sx, sy - 4, 12, '255,170,70', .7); }
    g.globalCompositeOperation = 'source-over';
    out.setTransform(1, 0, 0, 1, 0, 0);
    g = ctx;
  }

  /* ---------- Overlay ---------- */
  const pct = ([x, y]) => [x / W * 100, y / H * 100];
  for (const [id, r] of Object.entries(ROOMS)) {
    if (id === 'annex') continue;   // the Annex is labelled per desk below
    const el = document.createElement('div'); el.className = 'st-lbl'; el.textContent = r.label;
    const [l, t] = pct(iso(r.x + r.w / 2, r.y + r.h)); el.style.left = l + '%'; el.style.top = t + '%'; ov.appendChild(el);
  }
  // One plaque under each add-on desk, named after the feature it runs.
  for (const [id, label] of [['scenia', 'Scene Maker'], ['clip', 'Agent Clipper'], ['pina', 'Pin Maker'], ['shoppy', 'Shopee Clerk']]) {
    if (OFF.has(id)) continue;
    const [hx, hy] = WK[id].def.home;
    const el = document.createElement('div'); el.className = 'st-lbl'; el.textContent = label;
    const [l, t] = pct(iso(hx + .3, hy + 1.45)); el.style.left = l + '%'; el.style.top = t + '%'; ov.appendChild(el);
  }
  for (const [, a, b] of GARDENS) {
    const el = document.createElement('div'); el.className = 'st-lbl'; el.textContent = 'Space for rent';
    const [l, t] = pct(iso(25.5, (a + b) / 2 + .6)); el.style.left = l + '%'; el.style.top = t + '%'; ov.appendChild(el);
  }
  // Level 5: everything above is a 1F label; the Fun Floor gets its own set, shown one floor at a time.
  ov.querySelectorAll('.st-lbl').forEach(el => el.dataset.floor = '1');
  const lbl = (text, x, y, fl, cls = '') => {
    const el = document.createElement('div'); el.className = 'st-lbl' + (cls ? ' ' + cls : ''); el.textContent = text; el.dataset.floor = String(fl);
    const [l, t] = pct(iso(x, y)); el.style.left = l + '%'; el.style.top = t + '%'; ov.appendChild(el); return el;
  };
  for (const r of Object.values(ROOMS2)) lbl(r.label, r.x + r.w / 2, r.y + r.h, 2);
  lbl('↓ Office (1F)', STAIRS.x + .6, STAIRS.y + 1.6, 2);
  const upSign = lbl('↑ Fun Floor', STAIRS.x + .6, STAIRS.y + 1.6, 1);
  const bubbles = {};
  for (const w of [...workers, ...PET_LIST]) { const el = document.createElement('div'); el.className = 'st-bub'; el.hidden = true; ov.appendChild(el); bubbles[w.def.id] = el; }
  function addBubble(v) { const el = document.createElement('div'); el.className = 'st-bub'; el.hidden = true; ov.appendChild(el); bubbles[v.def.id] = el; }
  function bubbleFor(w) {
    if (w.off) return ['', ''];
    const st = stateOf(w);
    if (w.def.id === 'boss' && capBlocked()) return [CAP_CALLS[Math.floor(anim / 4) % CAP_CALLS.length], 'alert'];
    if (w.sayT > 0) return [w.sayText, w.sayCls];
    if (st === 'blocked') return ['Security Check!', 'alert'];
    if (st === 'nocredit') return ['Out of credits', 'warn'];
    if (st === 'error') return [mode === 'demo' ? 'Failed, retrying' : (w.failText || 'Failed'), 'alert'];
    if (st === 'off') return ['', ''];
    if (w.flash > 0) return ['✓ done', 'ok'];
    if (mode !== 'demo' && w.noteT > 0 && !w.active.size) return [w.noteText, ''];
    if (st === 'break') return [w.at === 'fun' && w.fun ? FUN_ROOMS[w.fun.room].bub : 'z z', 'quiet'];
    if ((w.def.id === 'flo' || w.def.id === 'pina') && st === 'working'
        && (mode === 'demo' ? w.stage === 'video' && w.progress > .3 : [...w.active.values()].some(a => a.stage === 'video' || a.stage === 'pinvideo')))
      return ['Polling Flow…', ''];
    return ['', ''];
  }
  function updateBubbles() {
    for (const w of workers) {
      const el = bubbles[w.def.id]; const [txt, cls] = bubbleFor(w);
      if (!txt || (w.floor || 1) !== viewFloor) { el.hidden = true; continue; }
      el.hidden = false; if (el.textContent !== txt) el.textContent = txt; el.className = 'st-bub ' + cls;
      const [l, t] = pct(iso(w.pos.x, w.pos.y, 31 + (viewFloor === 2 ? w.lift || 0 : 0))); el.style.left = l + '%'; el.style.top = t + '%';
    }
    for (const p of PET_LIST) {
      const el = bubbles[p.def.id];
      if (p.sayT <= 0 || viewFloor !== 1) { el.hidden = true; continue; }
      el.hidden = false; if (el.textContent !== p.sayText) el.textContent = p.sayText; el.className = 'st-bub ' + p.sayCls;
      const [l, t] = pct(petBubbleAt(p)); el.style.left = l + '%'; el.style.top = t + '%';
    }
    for (const v of VIS) {
      const el = bubbles[v.def.id]; if (!el) continue;
      if (v.sayT <= 0 || viewFloor !== 1) { el.hidden = true; continue; }
      el.hidden = false; if (el.textContent !== v.sayText) el.textContent = v.sayText; el.className = 'st-bub ' + v.sayCls;
      const [l, t] = pct(iso(v.pos.x, v.pos.y, 31)); el.style.left = l + '%'; el.style.top = t + '%';
    }
  }

  /* ---------- Side panel ---------- */
  const staffEl = q('staff'); const staffBtns = {};
  for (const w of workers) {
    if (w.off) continue;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.sel = w.def.id;
    b.innerHTML = `<span class="st-dot"></span><span class="st-nm">${esc(w.def.name)}<small>${esc(w.def.role)}</small></span>`;
    staffEl.appendChild(b); staffBtns[w.def.id] = b;
  }
  const ROOM_INFO = {
    brk: { name: 'Break room', role: 'Coffee + the stairs to the Fun Floor', body: () => `Idle staff take the stairs here up to the 2nd-floor Fun Floor, and run back down the moment real work arrives. Click the stairs (or 2F in the menu) to look upstairs.`, last: () => { const n = workers.filter(w => w.floor === 2).map(w => w.fun && w.at === 'fun' ? `${w.def.name} (${ROOMS2[w.fun.room].label})` : w.def.name); return n.length ? 'Upstairs: ' + n.join(', ') : 'Nobody upstairs'; } },
  };
  // Mood row (today's real streak).
  function careerRows(w) {
    if (w.def.id === 'boss') return `<dt>Mood</dt><dd>Caffeinated</dd>`;
    const m = moodOf(w);
    const mood = m === 'happy' ? `On a roll (${w.streak} in a row today)` : m === 'stressed' ? `Stressed (${-w.streak} failures in a row)` : 'Normal';
    return `<dt>Mood</dt><dd>${esc(mood)}</dd>`;
  }
  let lastInsp = '', lastLog = -1;
  function inspHtml() {
    if (sel.kind === 'room') {
      const Ri = ROOM_INFO[sel.id];
      return `<h2>Inspector</h2><div class="st-insp-head"><div><h3>${esc(Ri.name)}</h3><p class="role">${esc(Ri.role)}</p></div></div><p style="margin:0">${esc(Ri.body())}</p><div class="st-last"><span>Right now</span><p>${esc(Ri.last())}</p></div>`;
    }
    if (sel.kind === 'visitor') {
      const v = VIS.find(x => x.def.id === sel.id);
      if (!v) return '<h2>Inspector</h2><p style="margin:0">They left the building.</p>';
      const deskName = id => id === 'rica' ? 'reception' : `${WK[id].def.name}'s desk`;
      const now = v.leaving ? 'Leaving the building' : v.walk ? (v.kind === 'free' && v.walkTo ? `Walking to ${deskName(v.walkTo)}` : `Walking to ${deskName(v.target || 'rica')}`)
        : v.at ? `At ${deskName(v.at)}` : 'Arriving';
      const rows = v.kind === 'free'
        ? `<dt>Vibe</dt><dd>${esc(v.def.vibe)}</dd><dt>In the real app</dt><dd>Your AI agent through MCP: every tool it calls sends it to the desk that tool belongs to</dd><dt>Last tool</dt><dd class="st-step">${esc(v.tool || '-')}</dd><dt>Tool calls seen</dt><dd>${v.tools}</dd>`
        : `<dt>${v.pickup ? 'Taking out' : 'Bringing'}</dt><dd>${esc(v.product || '-')}</dd>${v.source ? `<dt>From</dt><dd>${esc(v.source)}</dd>` : ''}`;
      return `<h2>Inspector</h2><div class="st-insp-head"><div><h3>${esc(v.def.name)}</h3><p class="role">${esc(v.def.role)}</p></div></div>
        <dl class="st-kv">${rows}<dt>Now</dt><dd class="st-step">${esc(now)}</dd></dl>`;
    }
    if (sel.kind === 'pet') {
      const p = PET[sel.id], pd = p.def;
      const now = p === cat
        ? (cat.walk ? (cat.walk.target.owner ? `Walking to ${WK[cat.walk.target.owner].def.name}'s desk` : 'Walking to the break room')
          : cat.desk ? `Napping on ${WK[cat.desk].def.name}'s desk (the busiest one)` : 'Napping in the break room: nobody is busy')
        : p === bird ? (bird.fly ? 'Flying' : bird.at === 'boss' ? 'On your desk: a Security Check is waiting!' : 'On watch, on top of the security wall')
        : mode === 'live' && L.flowCredits ? (creditsPct() > 0 ? `Swimming in a ${creditsPct()}% full tank: that much Flow credit is left across your Gmail accounts` : 'Tank drained: no Flow credits left on any Gmail account')
        : creditsPct() > 0 ? "Swimming: Flow hasn't reported running out of credits" : 'Tank drained: Flow just ran out of credits';
      const credits = p !== cat && p !== bird && mode !== 'demo' && L.flowCredits ? `<dt>Flow credits</dt><dd class="st-step">${flowCreditsText()}</dd>` : '';
      return `<h2>Inspector</h2><div class="st-insp-head"><div><h3>${esc(pd.name)}</h3><p class="role">${esc(pd.role)}</p></div></div>
        <dl class="st-kv"><dt>Vibe</dt><dd>${esc(pd.vibe)}</dd><dt>In the real app</dt><dd>${esc(pd.real)}</dd><dt>Now</dt><dd class="st-step">${esc(now)}</dd>${credits}</dl>`;
    }
    const w = WK[sel.id], d = w.def, st = stateOf(w);
    let actions = '', working, step = '';
    if (mode === 'demo') {
      if ((d.id === 'cap' || d.id === 'rica' || d.id === 'boss') && capBlocked()) actions = `<button class="st-btn primary" data-act="solve">Solve the Security Check</button>`;
      if (demoAddon(w)) actions = `<button class="st-btn" data-act="annex">${S.annex ? 'Turn the Annex lights off' : 'Turn the Annex lights on'}</button>`;
      working = demoAddon(w) ? (S.annex ? 'Add-on work' : 'Nothing, lights off') : (w.job ? w.job.name : 'Nothing right now');
    } else {
      const list = [...w.active.values()];
      const names = list.map(a => a.product);
      working = names.length ? names.slice(0, 3).join(', ') + (names.length > 3 ? ` +${names.length - 3} more` : '')
        : w.noteT > 0 ? `Your agent: ${w.noteText}` : w.def.id === 'cap' && L.queueOn ? 'Watching the upload queue' : 'Nothing right now';
      // The exact step it's on right now (the app's own status line), newest first.
      step = list.map(a => a.step).filter(Boolean).pop() || (list.length ? 'Starting…' : '');
    }
    const showBar = ['working', 'blocked', 'nocredit', 'error'].includes(st);
    const busyBar = mode !== 'demo' && st === 'working';
    return `<h2>Inspector</h2>
      <div class="st-insp-head"><canvas class="st-avatar" data-id="av" width="28" height="32"></canvas>
        <div><h3>${esc(d.name)}</h3><p class="role">${esc(d.role)}</p><span class="st-chip s-${st}">${STATE_LABEL[st]}</span></div></div>
      <dl class="st-kv">${d.vibe ? `<dt>Vibe</dt><dd>${esc(d.vibe)}</dd>` : ''}${careerRows(w)}<dt>In the real app</dt><dd>${esc(d.real)}</dd>
        ${w.at === 'fun' && w.fun ? `<dt>Where</dt><dd>Fun Floor · ${esc(ROOMS2[w.fun.room].label)}</dd>` : w.floor === 2 ? `<dt>Where</dt><dd>Fun Floor</dd>` : ''}
        <dt>Working on</dt><dd>${esc(working)}</dd>
        ${step ? `<dt>Now</dt><dd class="st-step">${esc(step)}</dd>` : ''}
        ${d.id === 'tok' && mode === 'live' && L.queueOn && L.queueLeft != null ? `<dt>Remaining</dt><dd class="st-step">${L.queueLeft} left in the upload queue</dd>` : ''}
        ${d.id === 'flo' && mode !== 'demo' && L.flowCredits ? `<dt>Flow credits</dt><dd class="st-step">${flowCreditsText()}</dd>` : ''}
        <dt>Finished today</dt><dd>${w.done}</dd></dl>
      ${showBar ? `<div class="st-pbar${busyBar ? ' busy' : ''}"><i data-id="ip"></i></div>` : ''}
      <div class="st-last"><span>Last output</span><p>${esc(w.last || 'Nothing yet')}</p></div>${actions}`;
  }
  function clockText() {
    if (mode === 'demo') return demoClock();
    if (mode === 'replay') return L.cursorMs ? hhmm(new Date(L.cursorMs)) : '--:--';
    return hhmm(new Date());
  }
  function renderUI() {
    q('clock').textContent = clockText();
    const stats = mode === 'demo' ? S.stats : L.stats;
    q('stats').innerHTML = STAT_DEFS.filter(([k]) => !(k === 'pinterest' && OFF.has('pina')) && !(k === 'shopee' && OFF.has('shoppy'))).map(([k, l]) => `<div class="st-stat"><dt>${l}</dt><dd>${stats[k]}</dd></div>`).join('');
    const blocked = capBlocked();
    q('alert').hidden = !blocked;
    if (blocked) q('alertText').textContent = blockedText();
    const note = q('note');
    note.textContent = mode === 'live' && !L.events.length ? 'Nothing has run today yet. Start Product Import or a post and the team gets to work.'
      : mode === 'replay' && R ? `Replay ${Math.min(R.i, R.list.length)}/${R.list.length}` : '';
    const html = inspHtml();
    if (html !== lastInsp) {
      q('insp').innerHTML = html; lastInsp = html;
      const av = q('av');
      if (av) {
        const prev = g;
        if (av.width !== 28 * SC) { av.width = 28 * SC; av.height = 32 * SC; }
        g = av.getContext('2d'); g.setTransform(SC, 0, 0, SC, 0, 0); g.clearRect(0, 0, 28, 32);
        sprite(14, 29, WK[sel.id].def, { sleep: ['break', 'off'].includes(stateOf(WK[sel.id])), ...spriteOpts(WK[sel.id]) }); g = prev;
      }
    }
    const ip = q('ip'); if (ip && sel.kind === 'w' && mode === 'demo') ip.style.width = Math.min(100, WK[sel.id].progress * 100) + '%';
    for (const w of workers) {
      const b = staffBtns[w.def.id]; if (!b) continue;   // empty add-on desk: no staff entry
      const st = stateOf(w);
      b.querySelector('.st-dot').className = 'st-dot d-' + st;
      b.querySelector('small').textContent = `${w.def.role} · ${STATE_LABEL[st]}`;
      b.setAttribute('aria-current', sel.kind === 'w' && sel.id === w.def.id ? 'true' : 'false');
    }
    { const n = workers.filter(w => !w.off && w.floor === 2).length; const t = n ? `↑ Fun Floor (${n})` : '↑ Fun Floor'; if (upSign.textContent !== t) upSign.textContent = t; }
    const topId = logs.length ? logs[0].id : 0;
    if (topId !== lastLog) {
      lastLog = topId;
      q('log').innerHTML = logs.length ? logs.map(e => `<li><time>${e.time}</time><span class="k-${e.kind}">${esc(e.text)}</span></li>`).join('') : '<li class="st-empty">No activity yet.</li>';
    }
  }
  function setModeButtons() {
    root.querySelectorAll('[data-act="mode"]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === mode)));
    root.querySelectorAll('[data-grp="play"]').forEach(x => x.hidden = mode === 'live');
    lastInsp = ''; lastLog = -1;
  }

  /* ---------- Input ---------- */
  const ROOM_WORKER = (id, x, y) => ({ front: 'tok', writers: 'gem', art: 'banana', film: 'flo', archive: 'cap', voice: 'eleven', edit: 'stitch', boss: 'boss', out: 'rica', annex: y < 4.6 ? 'scenia' : y < 8 ? 'clip' : y < 11.4 ? 'pina' : 'shoppy' }[id] || null);
  function hit(ev) {
    const r = cv.getBoundingClientRect(); const lx = (ev.clientX - r.left) / r.width * W, ly = (ev.clientY - r.top) / r.height * H;
    // the stairs (both floors): switch floor
    { const [sx, sy] = iso(STAIRS.x, STAIRS.y + .3); if (lx >= sx - 9 && lx <= sx + 9 && ly >= sy - 16 && ly <= sy + 5) return { kind: 'stairs' }; }
    if (viewFloor === 2) {
      let b2 = null, k2 = -1;
      for (const w of workers) {
        if (w.off || w.floor !== 2) continue;
        const [sx, sy] = iso(w.pos.x, w.pos.y, w.lift || 0);
        if (lx >= sx - 7 && lx <= sx + 7 && ly >= sy - 24 && ly <= sy + 2) { const k = w.pos.x + w.pos.y; if (k > k2) { k2 = k; b2 = { kind: 'w', id: w.def.id }; } }
      }
      return b2;
    }
    // visitors (they stand in front of desks)
    for (const v of VIS) {
      const [sx, sy] = iso(v.pos.x, v.pos.y);
      if (lx >= sx - 7 && lx <= sx + 7 && ly >= sy - 24 && ly <= sy + 2) return { kind: 'visitor', id: v.def.id };
    }
    // pets first (they sit on desks, in front of their owners)
    for (const p of [cat, bird]) {
      const [sx, sy] = iso(p.pos.x, p.pos.y, p === cat ? cat.z : bird.pos.z);
      if (lx >= sx - 7 && lx <= sx + 7 && ly >= sy - 12 && ly <= sy + 2) return { kind: 'pet', id: p.def.id };
    }
    { const [sx, sy] = iso(TANK.x, TANK.y); if (lx >= sx - 8 && lx <= sx + 8 && ly >= sy - 18 && ly <= sy) return { kind: 'pet', id: 'credits' }; }
    let best = null, bk = -1;
    for (const w of workers) { if (w.off || w.floor === 2) continue; const [sx, sy] = iso(w.pos.x, w.pos.y); if (lx >= sx - 7 && lx <= sx + 7 && ly >= sy - 24 && ly <= sy + 2) { const k = w.pos.x + w.pos.y; if (k > bk) { bk = k; best = { kind: 'w', id: w.def.id }; } } }
    if (best) return best;
    const a = (lx - OX) / 8, b = (ly - OY) / 4, x = (a + b) / 2, y = (b - a) / 2;
    for (const [id, rm] of Object.entries(ROOMS)) if (x >= rm.x && x < rm.x + rm.w && y >= rm.y && y < rm.y + rm.h) { if (!hasRoom(id)) continue; const wid = ROOM_WORKER(id, x, y); if (wid && WK[wid].off) return null; return wid ? { kind: 'w', id: wid } : { kind: 'room', id }; }
    return null;
  }
  // "Take a break": on = idle workers wander to the break room; off = everyone stays at their desk
  // (anyone already on break walks back). Remembered per browser.
  const setBreaks = on => {
    breaksOn = on;
    q('breaksBtn').setAttribute('aria-pressed', String(on));
    try { localStorage.setItem('studio.breaks', on ? '1' : '0'); } catch { }
  };
  try { setBreaks(localStorage.getItem('studio.breaks') !== '0'); } catch { setBreaks(true); }
  // Office chatter: on = the staff talk (lines.js); off = quiet office (only real status bubbles).
  const setChatter = on => {
    TALK.on = on;
    q('chatBtn').setAttribute('aria-pressed', String(on));
    q('chatBtn').dataset.label = on ? 'Office chatter: on' : 'Office chatter: off';
    if (!on) { TALK.scene = null; for (const w of workers) if (String(w.sayCls).startsWith('talk')) w.sayT = 0; }
    try { localStorage.setItem('studio.chatter', on ? '1' : '0'); } catch { }
  };
  try { setChatter(localStorage.getItem('studio.chatter') !== '0'); } catch { setChatter(true); }
  // Glass boards over the office: shown by default, hideable (remembered per browser).
  const setBoards = show => {
    root.classList.toggle('boards-hidden', !show);
    q('boardsBtn').setAttribute('aria-pressed', String(show));
    try { localStorage.setItem('studio.boards', show ? '1' : '0'); } catch { }
  };
  try { setBoards(localStorage.getItem('studio.boards') !== '0'); } catch { setBoards(true); }
  // Cap's alarm: while a live CAPTCHA waits, a desk-phone ring (bright triple chirp every 2 s) —
  // deliberately unlike the Captcha Monitor's wailing siren. Browsers only allow audio after a click
  // or key press on the page, so the first one arms it. On/off remembered per browser.
  let alarmOn = true, actx = null, nextRing = 0;
  const armAudio = () => {
    try {
      if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch { }
  };
  const ring = () => {
    if (!actx || actx.state !== 'running') return;
    const t0 = actx.currentTime;
    [0, .16, .32].forEach((off, i) => {
      for (const f of [1046.5, 1318.5]) {   // C6 + E6 together: a bright phone chirp
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'triangle'; o.frequency.value = f + (i === 2 ? 130 : 0);
        g.gain.setValueAtTime(0, t0 + off);
        g.gain.linearRampToValueAtTime(.09, t0 + off + .01);
        g.gain.exponentialRampToValueAtTime(.001, t0 + off + .13);
        o.connect(g).connect(actx.destination);
        o.start(t0 + off); o.stop(t0 + off + .14);
      }
    });
  };
  // kind: 'alarm' (cut off the moment the CAPTCHA clears) or 'solved' (always plays to the end).
  let clip = null, clipKind = '', solvedBag = [];
  const speaking = () => !!clip && !clip.paused && !clip.ended;
  const stopClip = () => { try { clip?.pause(); } catch { } clip = null; clipKind = ''; };
  const playClip = (url, kind) => {
    if (!alarmOn || !actx || actx.state !== 'running') return;   // same rule as the chirp: only after a click
    try { stopClip(); clip = new Audio(url); clipKind = kind; clip.volume = 1; clip.play().catch(() => { }); } catch { }
  };
  // Hoisted on purpose: applyEvent (above) calls it on a live "captcha done".
  function capSolved() {
    if (mode !== 'live') return;
    if (!solvedBag.length) solvedBag = [...SOLVED_CLIPS].sort(() => Math.random() - .5);
    playClip(solvedBag.pop(), 'solved');
  }
  const setAlarm = on => {
    alarmOn = on;
    q('alarmBtn').setAttribute('aria-pressed', String(on));
    q('alarmBtn').dataset.label = on ? "Cap's CAPTCHA alarm: on" : "Cap's CAPTCHA alarm: off";
    try { localStorage.setItem('studio.alarm', on ? '1' : '0'); } catch { }
  };
  try { setAlarm(localStorage.getItem('studio.alarm') !== '0'); } catch { setAlarm(true); }
  // Every third chirp Cap also plays a voice line (no chirps over his voice); no repeats until all 5 are used.
  // Solved / timed out / alarm switched off = he stops mid-sentence.
  let rings = 0, voiceBag = [];
  const alarmTick = now => {
    if (!alarmOn || mode !== 'live' || !capBlocked()) { nextRing = 0; rings = 0; if (clipKind === 'alarm') stopClip(); return; }
    if (now < nextRing) return;
    nextRing = now + 2000;
    if (speaking()) return;
    ring();
    if (rings++ % 3 === 0) {
      if (!voiceBag.length) voiceBag = [...CAP_CLIPS].sort(() => Math.random() - .5);
      setTimeout(() => { if (alarmOn && mode === 'live' && capBlocked() && !speaking()) playClip(voiceBag.pop(), 'alarm'); }, 450);
    }
  };
  root.addEventListener('pointerdown', armAudio);
  root.addEventListener('keydown', armAudio);
  // The control pill fades out when the mouse rests (a wall display stays clean) and returns on movement.
  let idleTimer = 0;
  const wake = () => {
    root.classList.remove('st-idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => root.classList.add('st-idle'), 4000);
  };
  root.addEventListener('pointermove', wake);
  root.addEventListener('keydown', wake);
  wake();
  const syncFs = () => {
    const on = !!document.fullscreenElement;
    q('fsBtn').setAttribute('aria-pressed', String(on));
    q('fsBtn').dataset.label = on ? 'Exit fullscreen' : 'Fullscreen';
  };
  const PAUSE_ICON = "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M6 19h4V5H6v14Zm8-14v14h4V5h-4Z\"/></svg>", PLAY_ICON = "<svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M8 5v14l11-7Z\"/></svg>";
  const setPauseIcon = () => { q('pause').innerHTML = paused ? PLAY_ICON : PAUSE_ICON; q('pause').dataset.label = paused ? 'Play replay' : 'Pause replay'; q('pause').setAttribute('aria-pressed', String(paused)); };
  document.addEventListener('fullscreenchange', syncFs);
  // Level 5: which floor is on screen. Labels belong to one floor each; the button shows the OTHER floor.
  function setFloor(n) {
    viewFloor = n;
    ov.querySelectorAll('.st-lbl').forEach(el => el.hidden = el.dataset.floor !== String(n));
    const b = q('floorBtn');
    b.textContent = n === 1 ? '2F' : '1F';
    b.setAttribute('aria-pressed', String(n === 2));
    b.dataset.label = n === 1 ? 'Go up to the Fun Floor' : 'Back down to the office';
  }
  setFloor(1);
  const onCanvasClick = ev => {
    const h = hit(ev); if (!h) return;
    if (h.kind === 'stairs') { setFloor(viewFloor === 1 ? 2 : 1); lastInsp = ''; renderUI(); return; }
    sel = h; lastInsp = ''; setBoards(true); renderUI();
  };
  const onCanvasMove = ev => { cv.style.cursor = hit(ev) ? 'pointer' : 'default'; };
  const onClick = ev => {
    const s = ev.target.closest('[data-sel]');
    if (s) {
      sel = { kind: 'w', id: s.dataset.sel }; lastInsp = '';
      const fl = WK[s.dataset.sel].floor || 1; if (fl !== viewFloor) setFloor(fl);   // follow them up or down the stairs
      renderUI(); return;
    }
    const b = ev.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'look') {   // switch looks: saved, then the page reloads into it
      try { localStorage.setItem(LOOK_KEY, MODERN ? 'pixel' : 'modern'); } catch { }
      location.reload(); return;
    }
    if (act === 'floor') { setFloor(viewFloor === 1 ? 2 : 1); lastInsp = ''; renderUI(); return; }
    if (act === 'boards') { setBoards(root.classList.contains('boards-hidden')); return; }
    if (act === 'menu') {
      const open = !root.classList.contains('menu-open');
      root.classList.toggle('menu-open', open);
      q('menuBtn').setAttribute('aria-expanded', String(open));
      q('menuBtn').dataset.label = open ? 'Close' : 'Studio controls';
      return;
    }
    if (act === 'breaks') { setBreaks(!breaksOn); return; }
    if (act === 'chatter') { setChatter(!TALK.on); return; }
    if (act === 'alarm') { setAlarm(!alarmOn); if (alarmOn) { armAudio(); nextRing = 0; } else stopClip(); return; }
    if (act === 'fullscreen') {
      try { document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen(); } catch { }
      return;
    }
    if (act === 'mode') {
      const v = b.dataset.v;
      if (v === 'live') loadLive();
      else if (v === 'replay') startReplay();
      paused = false; setPauseIcon();
      setModeButtons();
    }
    if (act === 'pause') { paused = !paused; setPauseIcon(); }
    if (act === 'speedcycle') { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; b.textContent = speed + '×'; }
    if (act === 'speed') { speed = +b.dataset.v; root.querySelectorAll('[data-act="speed"]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }
    lastInsp = ''; renderUI();
  };
  cv.addEventListener('click', onCanvasClick);
  cv.addEventListener('mousemove', onCanvasMove);
  root.addEventListener('click', onClick);

  /* ---------- Loop ---------- */
  loadLive();
  setModeButtons();
  let last = performance.now(), lastDraw = 0, uiT = 0, raf = 0, alive = true;
  function frame(now) {
    if (!alive) return;
    const dtR = Math.min(.05, (now - last) / 1000); last = now;
    if (mode === 'live') step(dtR);
    else if (!paused) step(dtR * speed);
    anim += dtR;
    // Modern look: the office still steps every frame, but is drawn ~30 times a second — plenty for
    // its motion, and half the drawing work (the owner saw lag at full frame rate, 2026-12-16).
    if (!MODERN || now - lastDraw >= 31) { lastDraw = now; render(); present(); updateBubbles(); }
    alarmTick(now);
    uiT += dtR; if (uiT > .25) { uiT = 0; renderUI(); }
    raf = requestAnimationFrame(frame);
  }
  renderUI();
  raf = requestAnimationFrame(frame);

  return {
    push(e) {
      if (!e) return;
      // A live step ("Uploading video…"): update the desk holding that product; not kept for Replay.
      if (e.status === 'progress') {
        // the upload queue's remaining count (shown on Tok while the queue runs)
        if (e.key === 'upload-queue') { const n = parseInt(e.detail, 10); L.queueLeft = isNaN(n) ? null : n; lastInsp = ''; return; }
        // Flow credits left across the Gmail pool, "left/full" (same total as the Gmail accounts dialog)
        if (e.key === 'flow-credits') { const m = /^(\d+)\/(\d+)\/(\d+)$/.exec(e.detail || ''); L.flowCredits = m ? { left: +m[1], full: +m[2], videos: +m[3] } : null; lastInsp = ''; return; }
        if (mode === 'live') for (const w of workers) { const a = w.active.get(e.key); if (a) a.step = e.detail; }
        return;
      }
      L.events.push(e);
      if (L.events.length > 4000) L.events.splice(0, L.events.length - 4000);
      if (mode === 'live') { applyEvent(e, true); lastInsp = ''; }
    },
    // keepFullscreen: the page is rebuilding the office (licence changed), so stay in fullscreen.
    dispose(keepFullscreen) {
      alive = false; cancelAnimationFrame(raf); sizeObs.disconnect();
      cv.removeEventListener('click', onCanvasClick); cv.removeEventListener('mousemove', onCanvasMove);
      root.removeEventListener('click', onClick);
      document.removeEventListener('fullscreenchange', syncFs);
      clearTimeout(idleTimer); root.removeEventListener('pointermove', wake); root.removeEventListener('keydown', wake);
      root.removeEventListener('pointerdown', armAudio); root.removeEventListener('keydown', armAudio);
      stopClip(); try { actx?.close(); } catch { }
      if (!keepFullscreen && document.fullscreenElement === root) { try { document.exitFullscreen(); } catch { } }
      root.innerHTML = '';
    },
  };
}
