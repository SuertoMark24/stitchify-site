// Stitchify Studio on the home page: the app's real office module (studio/studio.js, copied from
// the app's wwwroot/studio) fed by a scripted, simulated pipeline. Nothing here talks to a server.
// The office is mounted when the section scrolls into view and torn down when it leaves, so it
// costs nothing while the visitor reads the rest of the page.
const host = document.getElementById('studioDemo');
if (host) {
  const PRODUCTS = [
    'Mini Portable Fan', 'Wireless Earbuds Pro', 'Stainless Tumbler 900ml', 'LED Strip Lights 5m',
    'Running Shoes Air Lite', 'Car Phone Holder', 'Oversized Cotton Tee', 'Bluetooth Speaker Mini',
  ];
  const SLOTS = ['7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM'];
  // One product's trip through the office: [seconds from its start, stage, status, detail].
  const TRIP = [
    [0, 'intake', 'start'], [3, 'intake', 'done', 'added to Product Import'],
    [3.6, 'image', 'start'], [8.5, 'image', 'done', 'cover + montage'],
    [9.1, 'video', 'start'], [17, 'video', 'done', 'Google Flow clip'],
    [17.6, 'script', 'start'], [20.5, 'script', 'done'],
    [21, 'voice', 'start'], [24, 'voice', 'done'],
    [24.6, 'stitch', 'start'], [30, 'stitch', 'done'],
    [30.5, 'caption', 'start'], [32.5, 'caption', 'done'],
    [33, 'tiktok', 'start'],
  ];
  const ADDON_TRIPS = [
    { stage: 'scene', label: 'Rainy café short film', dur: 9 },
    { stage: 'pinimage', label: 'Desk lamp pin', dur: 6, then: ['pinterest', 4] },
  ];

  let ctl = null, mod = null, timers = [], n = 0, seq = 0, loading = false;
  const later = (s, fn) => timers.push(setTimeout(fn, s * 1000));
  const push = (stage, status, key, product, detail) =>
    ctl && ctl.push({ id: ++seq, at: new Date().toISOString(), stage, status, key, product, detail: detail ?? null });

  function product() {
    const i = n++, name = PRODUCTS[i % PRODUCTS.length], key = `demo-${i}`;
    for (const [t, stage, status, detail] of TRIP) later(t, () => push(stage, status, key, name, detail));
    // Every third post meets a TikTok Shop Security Check that Cap flags, then it posts.
    const captcha = i % 3 === 2, postAt = TRIP[TRIP.length - 1][0];
    if (captcha) {
      later(postAt + 1, () => push('captcha', 'blocked', `cap-${i}`, name, 'Security Check while posting'));
      later(postAt + 7, () => push('captcha', 'done', `cap-${i}`, name));
    }
    later(postAt + (captcha ? 9 : 4), () => push('tiktok', 'done', key, name, `scheduled for ${SLOTS[i % SLOTS.length]}`));
  }
  function addon() {
    const a = ADDON_TRIPS[n % ADDON_TRIPS.length], key = `addon-${n}`;
    push(a.stage, 'start', key, a.label);
    later(a.dur, () => {
      push(a.stage, 'done', key, a.label);
      if (a.then) { push(a.then[0], 'start', key, a.label); later(a.then[1], () => push(a.then[0], 'done', key, a.label, 'posted to your board')); }
    });
  }

  async function start() {
    if (ctl || loading) return;
    loading = true;
    try {
      // The site shows the modern look, quiet (no CAPTCHA alarm sound), with the boards on.
      try { localStorage.setItem('studio.alarm', '0'); localStorage.removeItem('studio.look'); } catch { }
      mod = mod || await import('../studio/studio.js?v=1');
      host.classList.add('is-live');
      ctl = mod.mount(host, [], { off: ['shoppy', 'clip'] });
      push('queue', 'start', 'upload-queue');
      product(); later(1.2, addon);
      timers.push(setInterval(product, 11000));
      timers.push(setInterval(addon, 17000));
    } catch (err) {
      host.classList.remove('is-live');
      console.warn('Studio demo could not start', err);
    } finally { loading = false; }
  }
  function stop() {
    timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
    if (ctl) { ctl.dispose(false); ctl = null; }
    host.classList.remove('is-live');
  }

  // The office has its own menu link back to the app's home page; on the site it isn't needed.
  host.addEventListener('click', e => { if (e.target.closest('a[href="/"]')) e.preventDefault(); }, true);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) start();
      else if (!document.fullscreenElement) stop();
    }, { rootMargin: '200px 0px' }).observe(host);
  } else start();
}
