(() => {
  'use strict';
  if (window.top !== window || window.__zaspa) return;
  window.__zaspa = true;
  // Menedżer skryptów potrafi ruszyć, zanim powstanie <html>.
  if (document.documentElement) main();
  else new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); main(); } }).observe(document, { childList: true });

  function main() {

  /* ───────────── język: polski, a dla reszty świata angielski ───────────── */
  const PL = /^pl/i.test(document.documentElement.lang || navigator.language || '');
  const EN = {
    'Odtwórz lub wstrzymaj': 'Play or pause', 'Lubię to': 'Like', 'Losowo': 'Shuffle', 'Poprzedni': 'Previous', 'Następny': 'Next', 'Pozycja w utworze': 'Position in track',
    'Wróć klawiszem ': 'Go back with ', 'Zamknij': 'Close', 'Zamknij pełny ekran': 'Close full screen', 'Zamknij pełny ekran (X)': 'Exit full screen (X)', 'Aplikacja na cały ekran (X)': 'App in full screen (X)', 'Tapeta na cały ekran (Z)': 'Wallpaper in full screen (Z)',
    'Ustawienia motywu': 'Theme settings', 'Ustawienia motywu Zaspa': 'Zaspa theme settings', 'Z filmu': 'From video', 'Chata': 'Cabin', 'Okładka': 'Cover', 'Moje': 'Mine',
    'Wybierz zdjęcie, GIF lub film': 'Choose a photo, GIF or video', 'Nie udało się zapisać tego pliku. Spróbuj mniejszego.': 'This file could not be saved. Try a smaller one.',
    'Powiększenie tapety': 'Wallpaper zoom', 'Przesuń w bok': 'Move sideways', 'Przesuń w pionie': 'Move up or down', 'Przyciemnienie tapety': 'Wallpaper dimming', 'Rozmycie tapety': 'Wallpaper blur', 'Śnieg': 'Snow',
    'Śnieg osiada na odtwarzaczu': 'Snow settles on the player', 'Spadające gwiazdy': 'Shooting stars', 'Okrągła, obracająca się okładka': 'Round, spinning cover', 'Kolory z okładki': 'Colors from the cover',
    'Tapeta na cały ekran': 'Wallpaper in full screen', 'Pokaż zegar i datę': 'Show clock and date', 'Pokaż mały odtwarzacz': 'Show mini player', 'Włącz po bezczynności': 'Turn on when idle', 'Nigdy': 'Never', 'Po 1 min': 'After 1 min', 'Po 3 min': 'After 3 min', 'Po 5 min': 'After 5 min', 'Po 10 min': 'After 10 min',
    'Aplikacja na cały ekran ': 'App in full screen ', 'Zwiń lub rozwiń menu': 'Collapse or expand menu', 'Menu': 'Menu', 'Playlisty': 'Playlists', 'Odtwarzacz': 'Player', 'Teraz gra': 'Now playing', 'Kolejka': 'Queue', 'Głośność': 'Volume', 'Wycisz': 'Mute', 'Powtarzanie': 'Repeat',
    'Reklama: pokaż': 'Ad: show', 'Animacje interfejsu': 'Interface animations', 'Tekst': 'Lyrics', 'Wideo': 'Video', 'Kolejka pokaże się, gdy włączysz muzykę.': 'The queue shows up once you play music.', 'Czysty': 'Clean', 'Klasyczny': 'Classic', 'Tło': 'Background', 'Dodaj tła': 'Add', 'Usuń tło': 'Delete background', 'Usunąć?': 'Delete?', 'Moje tło': 'My background',
    'Dopasowanie': 'Fit', 'Na pewno? Kliknij jeszcze raz': 'Sure? Click once more', 'Szukam tekstu…': 'Looking for lyrics…', 'Do tego utworu nie ma tekstu.': 'No lyrics for this song.', 'Reklama': 'Ad', 'Automatycznie': 'Automatic', 'Wypełnij ekran': 'Fill screen', 'Cały obraz': 'Whole picture', 'Dopasuj znowu automatycznie': 'Fit automatically again', 'Jasność dobierana do tła': 'Match brightness to background', 'Przeglądarka nie otwiera tego pliku. Zapisz go jako JPG, PNG lub MP4.': 'The browser cannot open this file. Save it as JPG, PNG or MP4.',
    'Przenoszenie na inny komputer lub do aplikacji': 'Move to another computer or to the app', 'Zapisz wszystko do pliku': 'Save everything to a file', 'Wczytaj z pliku': 'Load from a file', 'Zapisuję…': 'Saving…', 'Wczytuję…': 'Loading…',
    'Gotowe. Plik z ustawieniami i tłami jest w pobranych.': 'Done. The file with your settings and wallpapers is in Downloads.', 'Gotowe. Ustawienia i tła wczytane.': 'Done. Settings and wallpapers loaded.', 'To nie jest plik z Zaspy albo jest uszkodzony.': 'This is not a Zaspa file, or it is damaged.', 'Nie udało się zapisać pliku.': 'The file could not be saved.',
    'Efekty': 'Effects', 'Wygląd': 'Look', 'Ekran': 'Screen', 'Ciemniejsze tło pod listami': 'Darker backing under lists', 'zostało': 'left', 'Zmieniaj tło': 'Change background', 'Z każdym utworem': 'With every song', 'Co 10 minut': 'Every 10 minutes', 'Okładka utworu': 'Song cover', 'Przywróć domyślne': 'Reset to defaults', 'Nic teraz nie gra': 'Nothing is playing', 'Włącz utwór, a pojawi się tutaj': 'Play a song and it will show up here',
  };
  const tr = s => PL ? s : EN[s] ?? s;
  const PACK = [/*__PACK__*/];                    // tapety wbudowane: [id, nazwa, obraz]
  const pack = id => PACK.find(p => p[0] === id);

  /* ───────────── ustawienia ───────────── */
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEF = {
    v: 5,
    look: 'clean',        // clean | klasyczny
    bg: PACK.length ? PACK[0][0] : 'chata',
    dim: 45, autoDim: true, blur: 0, rotate: 0,
    frames: {},           // kadr zapamiętany osobno dla każdej tapety
    clock: true, mini: true,
    snow: calm ? 0 : 55,
    stars: !calm, drift: !calm, vinyl: !calm,
    accent: true, idle: 3, motion: !calm, glass: true,
  };
  const KEY = 'zaspa-ustawienia';
  let S = { ...DEF };
  try {
    const old = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (old.bg === 'moje') old.bg = 'tapeta';
    // Od wersji 2.1 aktualizacje niczego tu nie kasują ani nie przestawiają: nowe opcje tylko dochodzą.
    if (!(old.v >= 4)) { delete old.frames; delete old.dim; }
    S = { ...DEF, ...old, v: 5, frames: { ...old.frames } };
  } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  /* Własna tapeta leży w IndexedDB, bo filmy nie mieszczą się w localStorage. */
  const db = (mode, fn) => new Promise((ok, no) => {
    const r = indexedDB.open('zaspa', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('pliki');
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const t = r.result.transaction('pliki', mode), q = fn(t.objectStore('pliki'));
      t.oncomplete = () => { ok(q.result); r.result.close(); };
      t.onerror = t.onabort = () => { no(t.error); r.result.close(); };
    };
  });

  /* ───────────── pomocnicze ───────────── */
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // Strona wymusza Trusted Types, więc cały interfejs powstaje bez innerHTML.
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'on') for (const [n, f] of Object.entries(v)) e.addEventListener(n, f);
      else if (k in e) e[k] = k === 'title' || k === 'ariaLabel' ? tr(v) : v;
      else e.setAttribute(k, v);
    }
    e.append(...kids.flat().filter(x => x != null).map(x => typeof x === 'string' ? tr(x) : x));
    return e;
  };
  const icon = (d, stroke) => {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', d);
    if (stroke) { p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.8'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); }
    else p.setAttribute('fill', 'currentColor');
    s.append(p); return s;
  };
  const I = {
    flake: 'M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.6 3.9L12 6.2l2.4-2.3M9.6 20.1l2.4-2.3 2.4 2.3M3.6 10.4l3.2-.9-.8-3.2M20.4 13.6l-3.2.9.8 3.2M6 17.7l.8-3.2-3.2-.9M18 6.3l-.8 3.2 3.2.9',
    moon: 'M20 14.2A8.4 8.4 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2z',
    x: 'M6 6l12 12M18 6L6 18',
    full: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
    unfull: 'M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5',
    prev: 'M6 5h2.2v14H6zM19 5.6v12.8c0 .8-.9 1.2-1.5.8L9.2 12.8a1 1 0 0 1 0-1.6l8.3-6.4c.6-.4 1.5 0 1.5.8z',
    next: 'M15.8 5H18v14h-2.2zM5 5.6v12.8c0 .8.9 1.2 1.5.8l8.3-6.4a1 1 0 0 0 0-1.6L6.5 4.8C5.9 4.4 5 4.8 5 5.6z',
    play: 'M7 4.7v14.6c0 .8.9 1.3 1.6.9l11.6-7.3a1 1 0 0 0 0-1.8L8.6 3.8c-.7-.4-1.6.1-1.6.9z',
    pause: 'M6.5 4.5h3.6v15H6.5zM13.9 4.5h3.6v15h-3.6z',
    shuffle: 'M3.5 7h3.2c1.6 0 3 .8 3.9 2.1l3 4.8c.9 1.3 2.3 2.1 3.9 2.1h3M17.8 13.2L20.6 16l-2.8 2.8M3.5 16h3.2c1.2 0 2.3-.5 3.1-1.3M13.7 9.1c.9-.8 2-1.3 3.3-1.3h3.5M17.8 5L20.6 7.8l-2.8 2.8',
    home: 'M4 10.6L12 4l8 6.6V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z',
    compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.6 8.4l-2 5.2-5.2 2 2-5.2z',
    library: 'M5 4v16M9.5 4v16M14 4.6l5 14.6',
    side: 'M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9.5 5v14',
    plus: 'M12 5v14M5 12h14', down: 'M6 9.5l6 6 6-6', queue: 'M4 7h16M4 12h10M4 17h10M17.5 13.2v5.6l4-2.8z',
    vol: 'M4 9.6v4.8h3.4L12 18.4V5.6L7.4 9.6zM15.4 9a4.2 4.2 0 0 1 0 6M17.8 6.4a8 8 0 0 1 0 11.2', mute: 'M4 9.6v4.8h3.4L12 18.4V5.6L7.4 9.6zM15.8 9.6l4.8 4.8M20.6 9.6l-4.8 4.8',
    repeat: 'M4 11V9.5A2.5 2.5 0 0 1 6.5 7H19M16.2 4.2L19 7l-2.8 2.8M20 13v1.5a2.5 2.5 0 0 1-2.5 2.5H5M7.8 19.8L5 17l2.8-2.8',
    gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM9 19.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
    heart: 'M12 20.2S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 10.9-8.4 10.9z',
  };

  /* ───────────── style ───────────── */
  const CSS = `/*__CSS__*/`;

  /* ───────────── odczyt odtwarzacza ───────────── */
  const bar = () => $('ytmusic-player-bar') || $('ytmusic-miniplayer');
  const media = () => $('ytmusic-player video:not(.zsp-video), #movie_player video:not(.zsp-video)') || $('video:not(.zsp-video)');
  const big = u => u && u.replace(/=w\d+-h\d+/, '=w544-h544').replace(/=s\d+/, '=s544');
  const real = u => /^(https?|blob):|^data:image\/(?!gif)/.test(u || '') ? u : '';     // strona wstawia pusty GIF, dopóki okładki nie widać
  const press = (...sels) => {
    for (const s of sels) {
      const e = $(s, bar() || document);
      if (e) { (e.matches('button') ? e : e.querySelector('button') || e).click(); return true; }
    }
    return false;
  };
  const api = (n, ...a) => { const p = $('#movie_player'); try { return p && typeof p[n] === 'function' ? p[n](...a) : undefined; } catch { return undefined; } };
  const clockText = b => { const m = ((b && b.textContent) || '').match(/((?:\d+:)?\d+:\d\d)\s*\/\s*((?:\d+:)?\d+:\d\d)/); return m ? m.slice(1).map(x => x.split(':').reduce((q, y) => q * 60 + +y, 0)) : null; };
  const qThumb = e => { const t = e && e.data && e.data.thumbnail && e.data.thumbnail.thumbnails; if (t && t.length) return t[t.length - 1].url; const i = e && e.querySelector('img'); return i ? real(i.src) : ''; };
  const inAd = () => { const p = $('#movie_player'), y = $('ytmusic-player'); return !!(p && p.classList.contains('ad-showing')) || !!(y && y.hasAttribute('is-advertisement-playing')); };
  const now = () => {
    const b = bar(), v = media(), m = navigator.mediaSession && navigator.mediaSession.metadata, ad = inAd(), vd = api('getVideoData') || {};
    const t = b && ($('.title.ytmusic-player-bar, .title, .ytmusicTrackInfoTitle', b) || $('h2, [role="heading"]', b)), by = b && $('.byline.ytmusic-player-bar, .byline, .ytmusicTrackInfoByline', b);
    const im = b && $('img.image, .thumbnail-image-wrapper img, .ytmusicTrackInfoThumbnailWrapper img, img', b), sel = $('ytmusic-player-queue-item[selected]');
    const art = !ad && m && m.artwork && m.artwork.length ? m.artwork[m.artwork.length - 1].src : '';
    // W trakcie reklamy strona podstawia jej tytuł i obrazek. Trzymamy się utworu.
    let title = (!ad && m && m.title) || (ad && vd.title) || (!ad && t && t.textContent.trim()) || '', artist = (!ad && m && m.artist) || (ad && vd.author) || (!ad && by && by.textContent.split('•')[0].trim()) || '';
    let cover = art || (ad ? qThumb(sel) : real(im && im.getAttribute('src') && im.src) || qThumb(sel));
    if (ad && !title) ({ title, artist, cover } = track);
    if (!title) cover = '';
    let dur = +api('getDuration') || 0, cur = +api('getCurrentTime') || 0;
    if (!dur) {
      const pb = b && $('#progress-bar, .ytMusicMiniPlayerProgressBar', b), mx = pb ? +(pb.getAttribute('aria-valuemax') || pb.max) : 0, val = pb ? +(pb.getAttribute('value') || pb.getAttribute('aria-valuenow') || pb.value) : NaN, ct = clockText(b);
      if (mx > 0 && isFinite(val)) { dur = mx; cur = val; } else if (ct && ct[1]) [cur, dur] = ct; else if (v && isFinite(v.duration)) { dur = v.duration; cur = v.currentTime; }
    }
    if (!title) dur = cur = 0;                    // nic nie gra, a strona i tak podaje jakieś liczby
    const like = b && ($('#like-button-renderer, ytmusic-like-button-renderer', b) || $('like-button-view-model button', b));
    return {
      title, artist, cover: big(cover) || '', ad,
      playing: !!v && !v.paused && !v.ended, loaded: !!v && v.readyState > 0,
      cur, dur, liked: !!like && (like.getAttribute('like-status') === 'LIKE' || like.getAttribute('aria-pressed') === 'true'),
    };
  };
  let aim = null;                                 // strona podaje nową pozycję z opóźnieniem, więc pasek nie wraca na chwilę w stare miejsce
  const seek = t => {
    aim = { t, until: performance.now() + 1600, title: track.title };
    const p = $('#movie_player'), v = media();
    if (p && typeof p.seekTo === 'function') p.seekTo(t, true); else if (v) v.currentTime = t;
  };
  const mmss = s => { s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };

  /* ───────────── kolor z okładki ───────────── */
  const AMBER = [34, 96, 72];
  let accent = AMBER;
  const setAccent = c => {
    accent = c;
    root.style.setProperty('--zsp-accent', `hsl(${c[0]} ${c[1]}% ${c[2]}%)`);
    root.style.setProperty('--zsp-accent-soft', `hsl(${c[0]} ${c[1]}% ${c[2]}% / .2)`);
    paintGlow();
  };
  const accentFrom = url => {
    if (!S.accent || !url) return setAccent(AMBER);
    const im = new Image(); im.crossOrigin = 'anonymous';
    im.onerror = () => setAccent(AMBER);
    im.onload = () => {
      try {
        const c = h('canvas', { width: 28, height: 28 }), x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(im, 0, 0, 28, 28);
        const d = x.getImageData(0, 0, 28, 28).data, bins = Array.from({ length: 24 }, () => [0, 0, 0]);
        let sum = 0;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, k = mx - mn;
          if (k < .12) continue;
          const s = k / (1 - Math.abs(2 * l - 1) + 1e-6);
          let hue = mx === r ? ((g - b) / k + 6) % 6 : mx === g ? (b - r) / k + 2 : (r - g) / k + 4; hue *= 60;
          const w = k * k * mx * mx, q = bins[Math.floor(hue / 15) % 24];
          q[0] += w; q[1] += w * hue; q[2] += w * s; sum += w;
        }
        if (sum < 4) return setAccent(AMBER);
        const q = bins.reduce((a, b) => b[0] > a[0] ? b : a);
        setAccent([Math.round(q[1] / q[0]), Math.round(clamp(q[2] / q[0] * 100, 60, 95)), 72]);
      } catch { setAccent(AMBER); }
    };
    im.src = url;
  };

  /* ───────────── tapeta: chata zimą ───────────── */
  const bgHost = h('div', { className: 'zsp-bg', ariaHidden: 'true' });
  const scene = h('canvas', { className: 'zsp-scene' }), glow = h('canvas', { className: 'zsp-scene zsp-glow' });
  const pic = h('img', { className: 'zsp-pic', alt: '' });
  const clip = h('video', { className: 'zsp-pic zsp-video', muted: true, loop: true, playsInline: true });
  const veil = h('div', { className: 'zsp-veil' });
  const sky = h('canvas', { className: 'zsp-snow' });
  const fill = h('canvas', { className: 'zsp-fill' }), hold = h('div', { className: 'zsp-hold' }, pic);
  bgHost.append(scene, glow, fill, hold, veil, sky);

  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let W = 0, H = 0, cabin = null;

  // Szczyt z dwiema ścianami: prawą oświetla księżyc, lewa zostaje w cieniu.
  const mount = (c, x, y, w, base, lit, dark, foot, r) => {
    const n = 26, L = [], M = [], R = [], ht = base - y;
    for (let i = 0; i <= n; i++) {
      const t = i / n, j = i && i < n ? (r() - .5) * ht * .035 : 0;
      L.push([x - w * Math.pow(t, 1.12) + j, y + ht * t]); R.push([x + w * Math.pow(t, 1.12) + j, y + ht * t]);
      M.push([x + (i ? (i % 2 ? 1 : -1) * ht * .035 * (.4 + r()) - ht * .1 * t : 0), y + ht * t]);
    }
    const face = (P, Q, col) => {
      const g = c.createLinearGradient(0, y, 0, base); g.addColorStop(0, col); g.addColorStop(.85, foot);
      c.fillStyle = g; c.beginPath(); P.forEach(p => c.lineTo(...p)); [...Q].reverse().forEach(p => c.lineTo(...p)); c.fill();
    };
    face(L, M, dark); face(M.map(([a, b]) => [a - .7, b]), R, lit);
  };
  const tall = () => W < H * .9, lift = () => tall() ? .13 : 0;
  const ground = x => H * (.80 - lift() - .035 * Math.sin(x / W * 2.6 + .5) + .012 * Math.sin(x / W * 9));

  const pine = (c, x, base, ht, col, snow, r) => {
    const tiers = Math.max(5, Math.round(ht / 16)), w = ht * .23;
    c.fillStyle = col; c.fillRect(x - ht * .012, base - ht * .12, ht * .024, ht * .13);
    const caps = [];
    for (let i = tiers; i >= 1; i--) {
      const t = i / tiers, y = base - ht * .06 - (1 - t) * ht * .9, ww = w * Math.pow(t, .9) * (.86 + r() * .24), hh = ht / tiers * 2.1;
      const lx = x - ww, rx = x + ww * (.88 + r() * .2), top = y - hh;
      c.beginPath(); c.moveTo(x, top);
      c.quadraticCurveTo(x + ww * .3, y - hh * .42, rx, y + hh * .1);
      const n = 6;
      for (let k = 1; k < n; k++) c.lineTo(rx + (lx - rx) * k / n, y - (k % 2 ? hh * .2 : -hh * .03) - r() * hh * .08);
      c.lineTo(lx, y + hh * .1);
      c.quadraticCurveTo(x - ww * .3, y - hh * .42, x, top); c.fill();
      if (snow) caps.push([x, top, lx, rx, y, hh, ww]);
    }
    if (!snow) return;
    c.fillStyle = `rgba(176,196,238,${snow})`;
    for (const [px, top, lx, rx, y, hh, ww] of caps) {
      // śnieg leży od strony księżyca, dlatego prawa strona dostaje więcej
      c.beginPath(); c.moveTo(px, top); c.quadraticCurveTo(px + ww * .3, y - hh * .42, rx, y + hh * .1);
      c.quadraticCurveTo(px + ww * .42, y - hh * .2, px + ww * .1, y - hh * .38); c.fill();
      c.beginPath(); c.moveTo(px - ww * .34, y - hh * .36); c.quadraticCurveTo(px - ww * .5, y - hh * .22, lx, y + hh * .1);
      c.quadraticCurveTo(px - ww * .52, y - hh * .08, px - ww * .34, y - hh * .36); c.fill();
    }
  };

  const paintScene = () => {
    const c = scene.getContext('2d'), r = rng(2412);
    let g = c.createLinearGradient(0, 0, 0, H * .8);
    [[0, '#040714'], [.42, '#0b1530'], [.76, '#1c2d58'], [1, '#3a4c80']].forEach(([a, b]) => g.addColorStop(a, b));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 5200; i++) {
      const y = Math.pow(r(), 1.5) * H * .62, s = r();
      c.fillStyle = `rgba(214,226,255,${(.12 + s * s * .7) * (1 - y / (H * .72))})`;
      c.beginPath(); c.arc(r() * W, y, .4 + s * s * s * 1.1, 0, 7); c.fill();
    }
    // księżyc
    const mx = W * (tall() ? .8 : .845), my = H * (tall() ? .37 : .2), mr = H * .036;
    g = c.createRadialGradient(mx, my, mr * .6, mx, my, H * .85);
    g.addColorStop(0, 'rgba(196,214,255,.34)'); g.addColorStop(.14, 'rgba(158,184,244,.15)'); g.addColorStop(.32, 'rgba(140,168,232,.06)'); g.addColorStop(.62, 'rgba(130,158,226,.018)'); g.addColorStop(1, 'rgba(120,150,220,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(mx - mr * .3, my - mr * .3, mr * .1, mx, my, mr);
    g.addColorStop(0, '#fbfcff'); g.addColorStop(1, '#ccd8f5');
    c.fillStyle = g; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
    // góry
    for (const [n, y0, amp, lit, dark, foot] of [[7, .5, .17, '#7387bd', '#3c5190', '#33467f'], [8, .6, .11, '#40558f', '#22335f', '#1f2f5c']]) {
      const ps = Array.from({ length: n }, (_, i) => ({ x: W * ((i + .15 + r() * .7) / n * 1.16 - .08), y: H * (y0 - lift() * .7 - (r() * 2 - 1) * amp * .5) })).sort((p, q) => p.y - q.y);
      for (const p of ps) mount(c, p.x, p.y, (H * .8 - p.y) * (1.25 + r() * .5), H * .82, lit, dark, foot, r);
    }
    g = c.createLinearGradient(0, H * .6, 0, H * .8); g.addColorStop(0, 'rgba(110,134,190,0)'); g.addColorStop(1, 'rgba(110,134,190,.32)');
    c.fillStyle = g; c.fillRect(0, H * .6, W, H * .2);
    // las w dwóch planach
    const cx = W * (tall() ? .6 : .755);
    for (let x = -10; x < W + 20; x += H * .017 * (.6 + r())) pine(c, x, ground(x) + 4, H * (.07 + r() * .06), '#15224a', .1, r);
    for (let x = -10; x < W + 30; x += H * .036 * (.6 + r())) {
      if (Math.abs(x - cx) < H * .15) continue;
      pine(c, x, ground(x) + 7, H * (.12 + r() * .11), '#0b1533', .22, r);
    }
    // śnieżne pole
    g = c.createLinearGradient(0, H * (.76 - lift()), 0, H); g.addColorStop(0, '#7f95ca'); g.addColorStop(.3, '#4d62a0'); g.addColorStop(1, '#1a2652');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, ground(x)); c.lineTo(W, H); c.fill();
    c.fillStyle = 'rgba(22,34,78,.34)'; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, H * (.895 - lift() * .8 + .03 * Math.sin(x / W * 4.4 + 2.2))); c.lineTo(W, H); c.fill();

    // chata
    const u = H * .001, bw = 172 * u, bh = 66 * u, bx = cx - bw / 2, by = ground(cx) + 12 * u - bh;
    cabin = { u, bx, by, bw, bh, cx, base: by + bh, chim: [bx + bw * .74, by - 74 * u] };
    c.fillStyle = 'rgba(14,22,54,.34)'; c.beginPath(); c.ellipse(cx - 6 * u, by + bh + 1 * u, bw * .55, 6 * u, 0, 0, 7); c.fill();
    c.fillStyle = '#2a2230'; c.fillRect(bx + bw * .7, by - 74 * u, 17 * u, 52 * u);
    c.fillStyle = '#d5e0f8'; c.beginPath(); c.roundRect(bx + bw * .7 - 3 * u, by - 80 * u, 23 * u, 8 * u, 4 * u); c.fill();
    c.fillStyle = '#251c26'; c.fillRect(bx, by, bw, bh);
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#33262d' : '#2b2028'; c.fillRect(bx, by + i * bh / 7, bw, bh / 7 - 1.4 * u); }
    const ov = 17 * u, rh = 56 * u;
    c.fillStyle = '#1a1521'; c.beginPath(); c.moveTo(bx - ov, by + 3 * u); c.lineTo(bx + 24 * u, by - rh); c.lineTo(bx + bw - 24 * u, by - rh); c.lineTo(bx + bw + ov, by + 3 * u); c.fill();
    g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#93a8d8'); g.addColorStop(1, '#e2eafc');
    c.fillStyle = g; c.beginPath(); c.moveTo(bx - ov - 3 * u, by - 1 * u);
    c.quadraticCurveTo(bx - ov + 1 * u, by - 9 * u, bx + 21 * u, by - rh - 5 * u); c.quadraticCurveTo(cx, by - rh - 15 * u, bx + bw - 21 * u, by - rh - 5 * u);
    c.quadraticCurveTo(bx + bw + ov - 1 * u, by - 9 * u, bx + bw + ov + 3 * u, by - 1 * u);
    for (let i = 1; i <= 9; i++) { const t = i / 9, xe = bx + bw + ov + 3 * u - t * (bw + 2 * ov + 6 * u); c.quadraticCurveTo(xe + (bw + 2 * ov) / 18, by + (i % 3 ? 7 : 3) * u, xe, by - 1 * u); }
    c.fill();
    // nawiany śnieg pod ścianami
    c.fillStyle = '#8398cc'; for (const [a, b] of [[-.04, .39], [.6, 1.05]]) { c.beginPath(); c.moveTo(bx + bw * a, by + bh + 3 * u); c.quadraticCurveTo(bx + bw * (a + b) / 2, by + bh - 13 * u, bx + bw * b, by + bh + 3 * u); c.fill(); }
    // ślady prowadzące do drzwi
    c.fillStyle = 'rgba(24,36,82,.55)';
    for (let i = 0; i < 26; i++) {
      const t = i / 25, x = cx - 8 * u - t * t * W * .16 + (i % 2 ? 5 : -5) * u * (1 + t), y = by + bh + 7 * u + t * (H - by - bh) * .92;
      c.beginPath(); c.ellipse(x, y, (2 + 3.6 * t) * u, (1.1 + 1.9 * t) * u, .3, 0, 7); c.fill();
    }
    // sosny na pierwszym planie
    pine(c, W * .985, H * .99, H * .6, '#060c20', .3, r); pine(c, W * .925, H * .97, H * .34, '#070e25', .26, r);
    pine(c, W * -.022, H * .97, H * .4, '#060c20', .24, r);
    paintGlow();
  };

  const paintGlow = () => {
    if (!cabin || bgHost.dataset.mode && bgHost.dataset.mode !== 'chata') return;
    const c = glow.getContext('2d'), { u, bx, by, bw, bh, cx, base } = cabin, [hh, s0, l] = accent, s = Math.max(84, s0), col = (a, dl = 0) => `hsl(${hh} ${s}% ${clamp(l + dl, 0, 96)}% / ${a})`;
    c.clearRect(0, 0, W, H);
    const wins = [[bx + bw * .11, by + bh * .24, bw * .2, bh * .44], [bx + bw * .69, by + bh * .24, bw * .2, bh * .44]], door = [bx + bw * .42, by + bh * .2, bw * .16, bh * .8];
    let g = c.createRadialGradient(cx, by + bh * .5, 10 * u, cx, by + bh * .5, 250 * u);
    g.addColorStop(0, col(.34)); g.addColorStop(.35, col(.11)); g.addColorStop(1, col(0));
    c.fillStyle = g; c.fillRect(cx - 260 * u, by - 230 * u, 520 * u, 520 * u);
    for (const [x, y, w, hgt] of wins) {                 // światło na śniegu
      g = c.createLinearGradient(0, base, 0, base + 86 * u); g.addColorStop(0, col(.5, 6)); g.addColorStop(1, col(0));
      c.fillStyle = g; c.beginPath(); c.moveTo(x, base + 2 * u); c.lineTo(x + w, base + 2 * u); c.lineTo(x + w * 1.7, base + 86 * u); c.lineTo(x - w * .7, base + 86 * u); c.fill();
      g = c.createLinearGradient(0, y, 0, y + hgt); g.addColorStop(0, col(1, 14)); g.addColorStop(1, col(1, -2));
      c.fillStyle = g; c.fillRect(x, y, w, hgt);
      c.fillStyle = '#241a22'; c.fillRect(x + w / 2 - .9 * u, y, 1.8 * u, hgt); c.fillRect(x, y + hgt * .48, w, 1.8 * u);
      c.fillStyle = '#dfe8fb'; c.beginPath(); c.roundRect(x - 3 * u, y + hgt - 1 * u, w + 6 * u, 4 * u, 2 * u); c.fill();
    }
    c.fillStyle = '#3d2a2c'; c.fillRect(...door);
    c.fillStyle = col(1, 8); c.fillRect(door[0] + door[2] * .28, door[1] + door[3] * .14, door[2] * .44, door[3] * .24);
  };

  /* ───────────── śnieg, gwiazdy i zaspa ───────────── */
  const front = h('canvas', { className: 'zsp-front', ariaHidden: 'true' });
  let flakes = [], star = null, nextStar = 5, pace = 1, gust = 0, clock = 0, last = 0, frame = 0;
  let ledge = null, pile = [], crumbs = [], frontDirty = true, smoke = [];
  const STEP = 6;
  const sprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(244,248,255,.85)'); g.addColorStop(1, 'rgba(230,238,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
  })();
  const flake = any => {
    const z = Math.pow(Math.random(), 2.2);              // głębia: dużo dalekich, mało bliskich
    return { x: Math.random() * (W + 160) - 80, y: any ? Math.random() * H : -14, z, r: 1.1 + z * 5.4, v: 22 + z * 74, a: .34 + z * .5, p: Math.random() * 7, w: .5 + Math.random() };
  };
  const populate = () => {
    const n = Math.round(clamp(W * H / 1.2e6, .35, 2.2) * S.snow * 4.4);
    while (flakes.length < n) flakes.push(flake(true));
    flakes.length = n;
  };

  const findLedge = () => {                               // krawędź, na której osiada śnieg
    let e = night.on ? (S.mini ? card : null) : C.view ? null : root.classList.contains('zsp-isl-ok') ? island : bar(), q = null;
    if (e && S.drift && S.snow && !(e.getAnimations && e.getAnimations().length)) {   // w ruchu śnieg nie osiada
      const b = e.getBoundingClientRect();
      if (b.width > 120 && b.height > 20 && b.top > 60 && b.top < H - 10) q = { l: b.left, t: b.top, w: b.width, r: e === card ? 26 : e === island ? 22 : 0, el: e };
    }
    const n = q ? Math.floor(q.w / STEP) + 1 : 0;
    if (!q || !ledge || q.el !== ledge.el || n !== pile.length) pile = new Float32Array(n);
    if (!!q !== !!ledge || (q && (q.t !== ledge.t || q.l !== ledge.l || q.w !== ledge.w))) frontDirty = true;
    ledge = q;
  };
  const settle = f => {
    const i = Math.round((f.x - ledge.l) / STEP), room = 1 - pile[clamp(i, 0, pile.length - 1)] / (ledge.r ? 17 : 13);
    for (let k = -4; k <= 4; k++) if (pile[i + k] !== undefined) pile[i + k] += (.19 + f.z * .8) * Math.max(0, room) * Math.exp(-k * k / 6);
  };
  const smooth = () => { for (let i = 1; i < pile.length - 1; i++) pile[i] += ((pile[i - 1] + pile[i + 1]) / 2 - pile[i]) * .05; };
  const edgeY = x => { const { r, w } = ledge, d = Math.max(0, Math.min(x, w - x)); return r && d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) * (r - d))) : 0; };
  const taper = x => { const d = Math.min(x, ledge.w - x), k = ledge.r ? clamp((d - 7) / 26, 0, 1) : 1; return k * k * (3 - 2 * k); };
  const shake = () => {                                   // nowy utwór strząsa śnieg z paska
    if (!ledge || calm) { pile.fill && pile.fill(0); frontDirty = true; return; }
    for (let i = 0; i < pile.length; i++) {
      const k = pile[i] * taper(i * STEP);
      for (let j = 0; j < Math.min(3, k / 2.4); j++) crumbs.push({ x: ledge.l + i * STEP + Math.random() * STEP, y: ledge.t - Math.random() * k, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 90, r: 1.2 + Math.random() * 2.6, a: .95 });
      pile[i] = 0;
    }
    frontDirty = true;
  };
  let lod = 1, slow = 0, swept = null;
  const drawFront = dt => {
    const c = front.getContext('2d'), key = ledge ? `${ledge.l},${ledge.t},${ledge.w}` : '';
    if (ledge && !crumbs.length && swept === key) c.clearRect(ledge.l - 4, ledge.t - 26, ledge.w + 8, 60); else c.clearRect(0, 0, W, H);
    swept = crumbs.length ? null : key; frontDirty = false;
    if (ledge && pile.length > 2) {
      c.beginPath(); c.moveTo(ledge.l, ledge.t + edgeY(0));
      const top = i => { const x = Math.min(i * STEP, ledge.w); return ledge.t + edgeY(x) - pile[i] * taper(x); };
      for (let i = 0; i < pile.length - 1; i++) { const x = i * STEP; c.quadraticCurveTo(ledge.l + x, top(i), ledge.l + x + STEP / 2, (top(i) + top(i + 1)) / 2); }
      c.lineTo(ledge.l + ledge.w, ledge.t + edgeY(ledge.w));
      for (let x = ledge.w; x >= 0; x -= STEP) c.lineTo(ledge.l + x, ledge.t + edgeY(x) + (ledge.r ? .2 : -1));
      const g = c.createLinearGradient(0, ledge.t - 14, 0, ledge.t + 8); g.addColorStop(0, '#fbfdff'); g.addColorStop(1, '#b9c9ee');
      c.fillStyle = g; c.fill();
    }
    if (crumbs.length) {
      c.fillStyle = '#eef4ff';
      crumbs = crumbs.filter(p => {
        p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * .62;
        if (p.a <= 0 || p.y > H) return false;
        c.globalAlpha = p.a; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); return true;
      });
      c.globalAlpha = 1; frontDirty = true;
    }
  };

  const loop = t => {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; frame++;
    if (document.hidden || !W || root.classList.contains('zsp-ytfull')) return;
    slow += ((t - (loop.p || t)) - slow) * .03; loop.p = t; if (frame % 90 === 0) lod = clamp(slow > 26 ? lod - .15 : slow < 19 ? lod + .05 : lod, .35, 1);
    // pauza w muzyce spowalnia śnieg
    pace += ((track.loaded && track.started && !track.playing ? .16 : 1) - pace) * Math.min(1, dt * 1.8);
    clock += dt * pace; gust = Math.sin(clock * .13) * 16 + Math.sin(clock * .41 + 2) * 7;
    const c = sky.getContext('2d'); c.clearRect(0, 0, W, H);

    if (bgHost.dataset.mode === 'chata' && cabin && !calm) {
      const { chim: [sx, sy], u } = cabin;
      if (frame % 26 === 0 && pace > .5) smoke.push({ x: sx, y: sy - 8 * u, k: 0, p: Math.random() * 7 });
      smoke = smoke.filter(p => {
        p.k += dt * pace / 7; if (p.k >= 1) return false;
        const y = p.y - p.k * 130 * u, x = p.x + (gust * 2.2 + 26) * u * p.k * p.k * 1.6 + Math.sin(p.k * 6 + p.p) * 5 * u, r = (7 + p.k * 30) * u;
        c.globalAlpha = .17 * (1 - p.k) * Math.min(1, p.k * 8); c.drawImage(sprite, x - r, y - r, r * 2, r * 2); return true;
      });
    }
    if (S.stars) {
      nextStar -= dt;
      if (nextStar < 0 && !star) { star = { x: W * (.1 + Math.random() * .75), y: H * (.04 + Math.random() * .3), k: 0, d: Math.random() < .5 ? 1 : -1, l: H * (.16 + Math.random() * .16) }; nextStar = 5 + Math.random() * 9; }
      if (star) {
        star.k += dt / .9;
        const e = star.k, hx = star.x + star.d * star.l * 1.9 * e, hy = star.y + star.l * 1.05 * e, tl = star.l * .55 * Math.sin(Math.min(1, e) * Math.PI);
        const g = c.createLinearGradient(hx, hy, hx - star.d * tl * .87, hy - tl * .48);
        g.addColorStop(0, `rgba(255,255,255,${.95 * Math.sin(Math.min(1, e) * Math.PI)})`); g.addColorStop(1, 'rgba(200,216,255,0)');
        c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx - star.d * tl * .87, hy - tl * .48); c.stroke();
        if (e >= 1) star = null;
      }
    }
    for (let k = 0, many = Math.ceil(flakes.length * lod); k < many; k++) {
      const f = flakes[k];
      const y0 = f.y;
      f.y += f.v * dt * pace; f.x += (gust * (.4 + f.z) + Math.sin(clock * f.w + f.p) * 9) * dt * pace;
      if (ledge && y0 < ledge.t && f.y >= ledge.t && f.x > ledge.l && f.x < ledge.l + ledge.w) { settle(f); Object.assign(f, flake(false)); continue; }
      if (f.y > H + 12) Object.assign(f, flake(false));
      if (f.x < -90) f.x = W + 80; else if (f.x > W + 90) f.x = -80;
      c.globalAlpha = f.a; c.drawImage(sprite, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    c.globalAlpha = 1;
    if (frame % 12 === 0) { findLedge(); smooth(); frontDirty = true; }
    if (frontDirty || crumbs.length) drawFront(dt);
  };

  const resize = () => {
    const box = bgHost.getBoundingClientRect(); W = Math.round(box.width) || innerWidth; H = Math.round(box.height) || innerHeight;    // bez pasków przewijania
    const dpr = Math.min(devicePixelRatio || 1, W * H > 2.4e6 ? 1 : 1.75);
    for (const c of [scene, glow, sky, front]) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
    smoke = []; paintScene(); populate(); ledge = null; frontDirty = true; if (bgHost.dataset.mode) layoutBg();
  };

  /* ───────────── tryb nocny: zegar i mały odtwarzacz ───────────── */
  const night = { on: false };
  const btn = (cls, label, ic, fn, stroke) => h('button', { className: 'zsp-b ' + cls, type: 'button', ariaLabel: label, title: label, on: { click: fn } }, icon(ic, stroke));
  const dDate = h('div', { className: 'zsp-date' }), dNum = h('span'), dAp = h('small'), dTime = h('div', { className: 'zsp-time' }, dNum, dAp);
  const cCover = h('img', { className: 'zsp-cover', alt: '' }), cTitle = h('div', { className: 'zsp-title' }), cArtist = h('div', { className: 'zsp-artist' });
  const cEq = h('div', { className: 'zsp-eq', ariaHidden: 'true' }, h('i'), h('i'), h('i'), h('i'));
  /* Pasek postępu: klik, przeciąganie i podgląd czasu nad kursorem. */
  const seekBar = cls => {
    const f = h('i'), tip = h('b', { className: 'zsp-tip', ariaHidden: 'true' });
    const at = ev => { const b = e.getBoundingClientRect(); return clamp((ev.clientX - b.left) / b.width, 0, 1); };
    const show = k => { tip.textContent = mmss(track.dur * k); tip.style.left = k * 100 + '%'; };
    const stop = () => { e.drag = false; e.classList.remove('zsp-drag'); };
    const e = h('div', { className: 'zsp-line ' + cls, role: 'slider', tabIndex: 0, ariaLabel: 'Pozycja w utworze', on: {
      pointerdown: ev => { if (ev.button || !track.dur) return; e.drag = true; try { e.setPointerCapture(ev.pointerId); } catch {} e.classList.add('zsp-drag'); const k = at(ev); f.style.width = k * 100 + '%'; show(k); },
      pointermove: ev => { if (!track.dur) return; const k = at(ev); show(k); if (e.drag) f.style.width = k * 100 + '%'; },
      pointerup: ev => { if (!e.drag) return; stop(); seek(track.dur * at(ev)); setTimeout(tick, 60); },
      pointercancel: stop,
      keydown: ev => { const d = { ArrowLeft: -5, ArrowRight: 5 }[ev.key]; if (d) { ev.preventDefault(); ev.stopPropagation(); seek(clamp(track.cur + d, 0, track.dur)); setTimeout(tick, 60); } },
    } }, f, tip); e.fill = f; return e;
  };
  const paintSeek = (e, n) => {
    if (!e.drag) e.fill.style.width = (n.dur ? clamp(n.cur / n.dur, 0, 1) * 100 : 0) + '%';
    e.classList.toggle('zsp-nodur', !n.dur);
    e.setAttribute('aria-valuemin', 0); e.setAttribute('aria-valuemax', Math.round(n.dur)); e.setAttribute('aria-valuenow', Math.round(n.cur)); e.setAttribute('aria-valuetext', `${mmss(n.cur)} / ${mmss(n.dur)}`);
  };
  const cLine = seekBar('');
  const cCur = h('span'), cDur = h('span');
  const toggle = () => { const v = media(); if (!press('#play-pause-button', '.play-pause-button', '.ytmusicPlayerControlsPlayPauseButton') && v) v.paused ? v.play() : v.pause(); setTimeout(tick, 80); };
  const bPlay = btn('zsp-play', 'Odtwórz lub wstrzymaj', I.play, toggle);
  const bLike = btn('', 'Lubię to', I.heart, () => { act.like(); setTimeout(tick, 250); }, true);
  const card = h('div', { className: 'zsp-card' },
    h('div', { className: 'zsp-head' }, cCover, h('div', { className: 'zsp-meta' }, cTitle, cArtist), cEq),
    h('div', { className: 'zsp-seek' }, cCur, cLine, cDur),
    h('div', { className: 'zsp-ctl' },
      btn('', 'Losowo', I.shuffle, () => act.shuffle(), true),
      btn('', 'Poprzedni', I.prev, () => act.prev()), bPlay,
      btn('', 'Następny', I.next, () => act.next()), bLike));
  const hint = h('div', { className: 'zsp-hint' }, 'Wróć klawiszem ', h('kbd', {}, 'Esc'));
  const nightEl = h('div', { className: 'zsp-night' }, h('div', { className: 'zsp-clock' }, dDate, dTime), card, hint, btn('zsp-close', 'Zamknij pełny ekran', I.x, () => setNight(false), true));
  nightEl.addEventListener('click', e => { if (e.target === nightEl) setNight(false); });

  /* Cała aplikacja na pełnym ekranie, z tapetą od krawędzi do krawędzi. */
  let ourFull = false;                                    // pełny ekran włączony przez motyw, a nie przez stronę
  const isFull = () => ourFull && document.fullscreenElement === root;
  const setFull = on => {
    if (on && !document.fullscreenElement && root.requestFullscreen) { ourFull = true; return root.requestFullscreen().catch(() => { ourFull = false; syncFull(); }); }
    if (!on && isFull()) return document.exitFullscreen().catch(() => {});
  };
  const syncFull = () => {
    const on = isFull(); bFull.replaceChildren(icon(on ? I.unfull : I.full, true));
    bFull.title = bFull.ariaLabel = tr(on ? 'Zamknij pełny ekran (X)' : 'Aplikacja na cały ekran (X)');
  };

  let hintT, curT;
  const setNight = (on, auto) => {
    if (on === night.on) return;
    if (on) night.ownsFull = !document.fullscreenElement;      // z pełnego ekranu wracamy do pełnego ekranu
    night.on = on; togglePanel(false);
    root.classList.toggle('zsp-nightmode', on);
    shake(); ledge = null; tick();
    clearTimeout(hintT); nightEl.classList.remove('zsp-hushed');
    if (on) {
      hintT = setTimeout(() => nightEl.classList.add('zsp-hushed'), 4200);
      if (!auto) setFull(true);
    } else if (night.ownsFull) setFull(false);
    touch();
  };
  // Strona po każdym wejściu w pełny ekran otwiera swój odtwarzacz i rozciąga okładkę na cały monitor.
  // O pełnym ekranie włączonym przez motyw więc się nie dowiaduje; o swoim własnym dowiaduje się normalnie.
  // Druga linia obrony: gdyby strona i tak rozwinęła swój odtwarzacz, chowamy go, żeby nie zasłonił tapety.
  // Zostaje widoczny tylko wtedy, gdy ktoś sam wybrał „Wideo” lub „Tekst” albo klasyczny wygląd.
  const fullState = () => {
    const l = $('ytmusic-app-layout'), yt = !!l && /FULLSCREEN/.test(l.getAttribute('player-ui-state') || ''), hide = yt && (ourFull || (C.on() && !C.native));
    root.classList.toggle('zsp-hidepage', hide); root.classList.toggle('zsp-ytfull', !!document.fullscreenElement && !ourFull && !hide);
  };
  const onFull = e => {
    const el = document.fullscreenElement;
    if (ourFull) { e.stopImmediatePropagation(); if (!el) ourFull = false; }
    fullState();
    if (!el && night.on) setNight(false);
    syncFull(); touch(); setTimeout(() => { fullState(); guard(); }, 60);
  };
  for (const n of ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange']) addEventListener(n, onFull, true);

  let lastTouch = Date.now();
  const touch = () => {
    lastTouch = Date.now(); root.classList.remove('zsp-nocursor'); clearTimeout(curT);
    if (night.on || root.classList.contains('zsp-ytfull')) curT = setTimeout(() => root.classList.add('zsp-nocursor'), 2600);
  };
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach(n => addEventListener(n, touch, { capture: true, passive: true }));

  // Klawiatura ekranowa i programy zmieniające klawisze podają samą literę, bez kodu klawisza.
  const letter = (e, k) => e.code ? e.code === 'Key' + k.toUpperCase() : (e.key || '').toLowerCase() === k;
  const typing = e => { const t = (e.composedPath && e.composedPath()[0]) || e.target; return t && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === 'INPUT' && !/^(checkbox|radio|range|button|file)$/.test(t.type))); };
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (panel.classList.contains('zsp-open')) togglePanel(false); else if (night.on) { e.stopPropagation(); setNight(false); } else if (C.view || C.native) { e.stopPropagation(); closeView(); } return; }
    if (letter(e, 'x') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && !night.on && !typing(e)) { e.preventDefault(); e.stopPropagation(); setFull(!isFull()); return; }
    if (letter(e, 'z') && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e)) { e.preventDefault(); e.stopPropagation(); setNight(!night.on); }
  }, true);

//__MOTION0__
  /* ───────────── panel ustawień ───────────── */
  const redraw = [];
  const row = (label, ctl, key) => h('label', { className: 'zsp-row' }, key && glyph(key), h('span', {}, label), ctl);
  /* Suwak z własnym uchwytem i dymkiem, który przechyla się w stronę ruchu. */
  const slider = (key, label, min, max, read, write, list) => {
    const g = glyph(key), out = h('output'), bub = h('i', { className: 'zsp-bub', ariaHidden: 'true' }), th = h('i', { className: 'zsp-th', ariaHidden: 'true' });
    let prev = 0, tt;
    const i = h('input', { type: 'range', min, max, ariaLabel: tr(label), on: {
      input: () => { const v = +i.value; el.live = true; bub.style.rotate = clamp((prev - v) / (max - min) * 520, -24, 24) + 'deg'; prev = v; clearTimeout(tt); tt = setTimeout(() => { bub.style.rotate = '0deg'; el.live = false; }, 90); write(v); },
      pointerdown: () => { prev = +i.value; } } });
    const el = h('label', { className: 'zsp-range' }, h('span', { className: 'zsp-lb' }, g, h('span', {}, label)), out, h('span', { className: 'zsp-tk' }, i, th, bub));
    list.push(() => { const [v, text] = read(), n = clamp((v - min) / (max - min), 0, 1); i.value = v; setNum(out, text, el.live); bub.textContent = text; el.style.setProperty('--zsp-n', n.toFixed(4)); });
    return el;
  };
  const range = (key, label, max, unit = '%', min = 0) => slider(key, label, min, max, () => [S[key], S[key] + unit], v => { S[key] = v; if (key === 'dim') S.autoDim = false; apply(); }, redraw);
  const flag = (key, label) => {
    const i = h('input', { type: 'checkbox', className: 'zsp-sw', on: { change: () => { S[key] = i.checked; apply(); poke(el.firstChild); if (key === 'accent') accentFrom(track.cover); } } }), el = row(label, i, key);
    redraw.push(() => { i.checked = S[key]; el.classList.toggle('zsp-yes', !!S[key]); });
    return el;
  };
  /* Lista wyboru, która rozwija się w miejscu zamiast systemowego menu. */
  let opened = null;
  const choose = (key, label, opts, read, write, list) => {
    const val = h('span', { className: 'zsp-cv' }), g = glyph(key);
    const head = h('button', { type: 'button', className: 'zsp-pk', on: { click: () => unfold(!el.classList.contains('zsp-show')) } }, g, h('span', { className: 'zsp-pl' }, label), val, icon(I.down, true));
    const chips = opts.map(([v, l]) => h('button', { type: 'button', className: 'zsp-chip', on: { click: () => { write(v); poke(g); setTimeout(() => unfold(false), 190); } } }, l));
    const el = h('div', { className: 'zsp-pick zsp-fold' }, head, h('div', { className: 'zsp-fi' }, h('div', { className: 'zsp-chips' }, chips)));
    const unfold = on => { if (on && opened && opened !== unfold) opened(false); opened = on ? unfold : null; el.classList.toggle('zsp-show', on); head.setAttribute('aria-expanded', on); if (on) { chips.forEach((c, i) => an(c, { opacity: [0, 1], translate: ['0 -10px', '0 0'], scale: [.86, 1] }, { duration: 460, delay: 30 + i * 34, fill: 'backwards' })); setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: S.motion ? 'smooth' : 'auto' }), 200); } };
    head.setAttribute('aria-expanded', 'false');
    list.push(() => { const v = read(), k = opts.findIndex(o => o[0] === v), t = tr((opts[k] || opts[0])[1]); slideText(val, t); chips.forEach((c, i) => c.setAttribute('aria-pressed', i === k)); });
    return el;
  };
  const crop = () => S.frames[bgId()] || {}, frameDraw = [];
  const setCrop = o => { S.frames[bgId()] = { ...crop(), ...o }; save(); layoutBg(); };
  const frameRange = (key, label, max, min = 0) => slider(key, label, min, max, () => { const own = crop()[key], v = own ?? (key === 'zoom' ? 100 : Math.round(auto[key])); return [v, own === undefined && key !== 'zoom' ? 'Auto' : v + '%']; }, v => setCrop({ [key]: v }), frameDraw);
  const fitPick = choose('fit', 'Dopasowanie', [[0, 'Automatycznie'], [1, 'Wypełnij ekran'], [2, 'Cały obraz']], () => crop().fit || 0, v => setCrop({ fit: v, px: undefined, py: undefined }), frameDraw);
  const resetFit = h('div', { className: 'zsp-fold' }, h('div', { className: 'zsp-fi' }, h('button', { type: 'button', className: 'zsp-reset', on: { click: () => { delete S.frames[bgId()]; save(); layoutBg(); } } }, 'Dopasuj znowu automatycznie')));
  frameDraw.push(() => { resetFit.classList.toggle('zsp-show', Object.values(crop()).some(v => v)); });
  const file = h('input', { type: 'file', accept: 'image/*,video/*', multiple: true, hidden: true, on: { change: async () => {
    const fs = [...file.files]; file.value = ''; addFiles(fs);
  } } });
  const addFiles = async fs => {
    msg.textContent = ''; let lastId = '', bad = 0, odd = 0; addTile.classList.add('zsp-load');
    for (const f of fs) {
      let r; try { r = await prepare(f); } catch { odd++; continue; }
      const id = 'tlo:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); try { await db('readwrite', s => s.put(r, id)); lastId = id; } catch { bad++; }
    }
    if (bad) msg.textContent = tr('Nie udało się zapisać tego pliku. Spróbuj mniejszego.');
    else if (odd) msg.textContent = tr('Przeglądarka nie otwiera tego pliku. Zapisz go jako JPG, PNG lub MP4.');
    await loadMine(); if (lastId) S.bg = lastId; apply(); addTile.classList.remove('zsp-load');
  };
  const msg = h('p', { className: 'zsp-msg', role: 'status' });
  /* Przenoszenie: jeden plik z ustawieniami i własnymi tłami. Budowa: nagłówek, spis w JSON, potem same obrazy i filmy. */
  const HEAD = 'ZASPA1\n', saveAll = async () => {
    const keys = await db('readonly', s => s.getAllKeys()), vals = await db('readonly', s => s.getAll());
    const list = keys.map((id, i) => ({ id, name: vals[i].name || '', type: vals[i].type || '', size: vals[i].size }));
    const js = new TextEncoder().encode(JSON.stringify({ S, list })), a = h('a', { download: 'zaspa-moje-ustawienia.zaspa' });
    a.href = URL.createObjectURL(new Blob([HEAD, String(js.length).padStart(10, '0'), js, ...vals], { type: 'application/octet-stream' })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  const loadAll = async f => {
    const n = HEAD.length; if (await f.slice(0, n).text() !== HEAD) throw 0;
    const len = +await f.slice(n, n + 10).text(); if (!(len > 0 && len < 5e6)) throw 0;
    const { S: got, list } = JSON.parse(await f.slice(n + 10, n + 10 + len).text()); let at = n + 10 + len; if (!got || !Array.isArray(list)) throw 0;
    for (const x of list) if (!/^(tlo:|tapeta$)/.test(x.id) || !/^(image|video)\//.test(x.type) || !(x.size > 0)) throw 0;
    if (at + list.reduce((a, x) => a + x.size, 0) !== f.size) throw 0;
    for (const x of list) { const b = new File([f.slice(at, at + x.size, x.type)], String(x.name).slice(0, 200), { type: x.type }); at += x.size; await db('readwrite', s => s.put(b, x.id)); }
    const next = { ...DEF, frames: {} }; for (const k in DEF) if (k !== 'frames' && k !== 'v' && typeof got[k] === typeof DEF[k]) next[k] = got[k];
    for (const id in got.frames || {}) { const o = {}; for (const k of ['fit', 'zoom', 'px', 'py']) if (Number.isFinite(got.frames[id][k])) o[k] = got.frames[id][k]; next.frames[id] = o; }
    S = next; await loadMine(); apply(); applyLook(); accentFrom(track.cover);
  };
  const moveMsg = h('p', { className: 'zsp-msg', role: 'status' }), moving = async (busy, job, done, fail) => { moveMsg.textContent = tr(busy); try { await job(); moveMsg.textContent = tr(done); } catch { moveMsg.textContent = tr(fail); } an(moveMsg, { opacity: [0, 1], translate: ['0 8px', '0 0'] }); };
  const moveFile = h('input', { type: 'file', accept: '.zaspa', hidden: true, on: { change: () => { const f = moveFile.files[0]; moveFile.value = ''; if (f) moving('Wczytuję…', () => loadAll(f), 'Gotowe. Ustawienia i tła wczytane.', 'To nie jest plik z Zaspy albo jest uszkodzony.'); } } });
  const moveBox = h('div', { className: 'zsp-move' }, h('p', { className: 'zsp-mvh' }, 'Przenoszenie na inny komputer lub do aplikacji'),
    h('button', { type: 'button', className: 'zsp-file', on: { click: () => moving('Zapisuję…', saveAll, 'Gotowe. Plik z ustawieniami i tłami jest w pobranych.', 'Nie udało się zapisać pliku.') } }, 'Zapisz wszystko do pliku'),
    h('button', { type: 'button', className: 'zsp-file', on: { click: () => moveFile.click() } }, 'Wczytaj z pliku'), moveMsg, moveFile);
  const grid = h('div', { className: 'zsp-grid' });
  const drop = async id => { const t = tiles.get(id), a = t && an(t, { scale: [1, .3], opacity: [1, 0], rotate: ['0deg', '-8deg'] }, { duration: 240, easing: 'ease-in', fill: 'forwards' }); if (a) await Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, 300))]); await db('readwrite', s => s.delete(id)).catch(() => {}); delete S.frames[id]; await loadMine(); apply(); };
  const tile = (id, name, media2, own) => {
    const b = h('div', { className: 'zsp-tile' }, h('button', { type: 'button', title: name, ariaLabel: name, on: { click: () => { S.bg = id; apply(); } } }, media2));
    b.firstChild.dataset.id = id;
    if (own) { const x = h('button', { type: 'button', className: 'zsp-del', ariaLabel: 'Usuń tło', title: 'Usuń tło', on: { click: () => { if (x.armed) return drop(id); x.armed = true; x.classList.add('zsp-sure'); x.replaceChildren(tr('Usunąć?')); an(x, { scale: [.6, 1] }); setTimeout(() => { x.armed = false; x.classList.remove('zsp-sure'); x.replaceChildren(icon(I.x, true)); }, 2600); } } }, icon(I.x, true)); b.append(x); }
    return b;
  };
  const tiles = new Map(), addTile = h('button', { type: 'button', className: 'zsp-add', on: { click: () => file.click() } }, icon(I.plus, true), h('span', {}, 'Dodaj tła'));
  let cabinThumb = '';
  const drawGrid = () => {
    if (!cabinThumb && scene.width > 300 && cabin) { try { const c = h('canvas', { width: 240, height: 150 }), q = c.getContext('2d'), k = Math.max(240 / scene.width, 150 / scene.height), x = 240 - scene.width * k; for (const l of [scene, glow]) q.drawImage(l, x, 150 - scene.height * k, scene.width * k, scene.height * k); cabinThumb = c.toDataURL('image/jpeg', .8); } catch {} }
    const im = src => { const i = h('img', { alt: '' }); if (src) i.src = src; return i; }, want = [
      ...PACK.map(p => [p[0], () => tile(p[0], p[1], im(p[2]))]), ...mine.map(m => [m.id, () => tile(m.id, m.name, m.film ? h('video', { className: 'zsp-video', src: m.url + '#t=0.5', muted: true, preload: 'metadata' }) : im(m.url), true)]),
      ['chata', () => tile('chata', 'Chata', im(''))], ['okladka', () => tile('okladka', 'Okładka utworu', h('span', { className: 'zsp-tc' }, im('')))]];
    const ids = want.map(w => w[0]);
    if (ids.some(i => !tiles.has(i)) || tiles.size !== ids.length) flip(grid, () => {
      for (const [id, t] of tiles) if (!ids.includes(id)) { t.remove(); tiles.delete(id); }
      for (const [id, make] of want) { if (!tiles.has(id)) tiles.set(id, make()); grid.append(tiles.get(id)); }
      grid.append(addTile);
    });
    for (const [id, src] of [['chata', cabinThumb], ['okladka', track.cover]]) { const i = tiles.get(id).querySelector('img'); if (src && i.getAttribute('src') !== src) i.src = src; }
    grid.querySelectorAll('[data-id]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === bgId()));
    glide(grid, '[data-id][aria-pressed="true"]', 'zsp-ring');
  };
  redraw.push(drawGrid);
  const pick = (key, label, opts) => choose(key, label, opts, () => S[key], v => { S[key] = v; apply(); }, redraw);
  /* Wygląd wybiera się z dwóch małych podglądów. */
  const sketch = k => {
    const ns = 'http://www.w3.org/2000/svg', v = document.createElementNS(ns, 'svg'); v.setAttribute('viewBox', '0 0 120 68'); v.setAttribute('aria-hidden', 'true');
    const box = (x, y, w, hh, r, c) => { const e = document.createElementNS(ns, 'rect'); for (const [n, q] of [['x', x], ['y', y], ['width', w], ['height', hh], ['rx', r]]) e.setAttribute(n, q); e.setAttribute('class', c); v.append(e); };
    if (k === 'clean') { box(4, 4, 24, 60, 6, 'a'); box(8, 10, 16, 3, 1.5, 'c'); box(8, 17, 12, 3, 1.5, 'b'); box(8, 24, 14, 3, 1.5, 'b'); for (const x of [36, 63, 90]) box(x, 10, 22, 22, 5, 'b'); box(40, 50, 68, 13, 6.5, 'a'); box(44, 53, 7, 7, 3.5, 'c'); box(56, 55, 36, 3, 1.5, 'b'); }
    else { box(0, 0, 26, 56, 0, 'a'); box(5, 10, 16, 3, 1.5, 'b'); box(5, 17, 12, 3, 1.5, 'b'); box(5, 24, 14, 3, 1.5, 'b'); for (const x of [34, 62, 90]) box(x, 10, 23, 23, 2, 'b'); box(0, 56, 120, 12, 0, 'a'); box(0, 55, 48, 2, 0, 'c'); box(4, 59, 7, 7, 1, 'b'); box(48, 61, 24, 3, 1.5, 'b'); }
    return v;
  };
  const looks = Object.entries({ clean: 'Czysty', klasyczny: 'Klasyczny' }).map(([k, l]) => { const b = h('button', { type: 'button', on: { click: () => { closeView(); S.look = k; apply(); applyLook(); guard(); } } }, sketch(k), h('span', {}, l)); redraw.push(() => b.setAttribute('aria-pressed', S.look === k)); return b; });
  const idle = pick('idle', 'Włącz po bezczynności', [[0, 'Nigdy'], [1, 'Po 1 min'], [3, 'Po 3 min'], [5, 'Po 5 min'], [10, 'Po 10 min']]);
  const seg = h('div', { className: 'zsp-seg zsp-looks' }, looks); redraw.push(() => glide(seg, '[aria-pressed="true"]', 'zsp-pill'));
  const bReset = h('button', { type: 'button', className: 'zsp-reset', on: { click: e => { const b = e.currentTarget; if (!b.armed) { b.armed = true; b.textContent = tr('Na pewno? Kliknij jeszcze raz'); an(b, { translate: ['0 0', '-7px 0', '6px 0', '-4px 0', '2px 0', '0 0'] }, { duration: 420, easing: 'ease-out' }); setTimeout(() => { b.armed = false; b.textContent = tr('Przywróć domyślne'); }, 3500); return; } b.armed = false; b.textContent = tr('Przywróć domyślne'); S = { ...DEF, frames: {} }; apply(); applyLook(); accentFrom(track.cover); } } }, 'Przywróć domyślne');
  const PAGES = [
    ['bg', 'Tło', [grid, msg, file, pick('rotate', 'Zmieniaj tło', [[0, 'Nigdy'], [1, 'Z każdym utworem'], [2, 'Co 10 minut']]),
      h('div', { className: 'zsp-frame zsp-fold' }, h('div', { className: 'zsp-fi' }, fitPick, frameRange('zoom', 'Powiększenie tapety', 250, 100), frameRange('px', 'Przesuń w bok', 100), frameRange('py', 'Przesuń w pionie', 100), resetFit)),
      flag('autoDim', 'Jasność dobierana do tła'), range('dim', 'Przyciemnienie tapety', 85), range('blur', 'Rozmycie tapety', 30, ' px')]],
    ['snow', 'Efekty', [range('snow', 'Śnieg', 100), flag('drift', 'Śnieg osiada na odtwarzaczu'), flag('stars', 'Spadające gwiazdy'), flag('vinyl', 'Okrągła, obracająca się okładka'), flag('motion', 'Animacje interfejsu')]],
    ['look', 'Wygląd', [seg, flag('accent', 'Kolory z okładki'), flag('glass', 'Ciemniejsze tło pod listami'), moveBox, bReset]],
    ['clock', 'Ekran', [flag('clock', 'Pokaż zegar i datę'), flag('mini', 'Pokaż mały odtwarzacz'), idle,
      h('button', { type: 'button', className: 'zsp-go', on: { click: () => setNight(true) } }, 'Tapeta na cały ekran', h('kbd', {}, 'Z')),
      h('button', { type: 'button', className: 'zsp-file', on: { click: () => { togglePanel(false); setFull(!isFull()); } } }, 'Aplikacja na cały ekran ', h('kbd', {}, 'X'))]],
  ].map(([k, name, parts], i) => ({ el: h('div', { className: 'zsp-pg', role: 'tabpanel', ariaLabel: name }, parts), tab: h('button', { type: 'button', role: 'tab', on: { click: () => showPage(i) } }, glyph(k), h('span', {}, name)) }));
  const ptabs = h('div', { className: 'zsp-pt', role: 'tablist' }, PAGES.map(p => p.tab));
  let page = -1;
  const showPage = i => {
    if (i === page) return; const from = page, a = panel.offsetHeight; page = i; if (opened) opened(false);
    PAGES.forEach((p, k) => { p.el.hidden = k !== i; p.tab.setAttribute('aria-selected', k === i); });
    glide(ptabs, '[aria-selected="true"]', 'zsp-pill'); glide(seg, '[aria-pressed="true"]', 'zsp-pill'); glide(grid, '[data-id][aria-pressed="true"]', 'zsp-ring');
    if (from < 0 || !panel.classList.contains('zsp-open')) return;
    panel.scrollTop = 0; poke(PAGES[i].tab.firstChild); const b = panel.offsetHeight, d = i > from ? 1 : -1;
    if (a !== b) an(panel, { height: [a + 'px', b + 'px'] }, { duration: 340, easing: EASE });
    [...PAGES[i].el.children].filter(e => e.offsetHeight).forEach((e, n) => an(e, { opacity: [0, 1], translate: [`${34 * d}px 0`, '0 0'] }, { duration: 460, delay: Math.min(n, 9) * 24, fill: 'backwards' }));
  };
  const panel = h('div', { className: 'zsp-panel', role: 'dialog', ariaLabel: 'Ustawienia motywu Zaspa' },
    h('div', { className: 'zsp-ph' }, h('b', {}, 'Zaspa'), btn('', 'Zamknij', I.x, () => togglePanel(false), true)), ptabs, PAGES.map(p => p.el));
  showPage(0);
  const togglePanel = on => { const was = panel.classList.contains('zsp-open'); if (on) drawGrid(); else if (opened) opened(false); panel.classList.toggle('zsp-open', on); bGear.classList.toggle('zsp-turn', on); if (on && !was) panelIn(); };
  addEventListener('pointerdown', e => { if (!panel.contains(e.target) && !tools.contains(e.target)) togglePanel(false); }, true);
  panel.addEventListener('dragleave', e => { if (!panel.contains(e.relatedTarget)) panel.classList.remove('zsp-dropping'); });
  for (const n of ['dragover', 'drop']) panel.addEventListener(n, e => { e.preventDefault(); e.stopPropagation(); panel.classList.toggle('zsp-dropping', n === 'dragover'); if (n === 'drop' && e.dataTransfer.files.length) addFiles([...e.dataTransfer.files].filter(f => /^(image|video)\//.test(f.type))); });
  // Klawisze wpisane w panelu nie mogą sterować muzyką.
  panel.addEventListener('keydown', e => { if (e.key !== 'Escape') e.stopPropagation(); });

  const bFull = btn('zsp-i-full', 'Aplikacja na cały ekran (X)', I.full, () => setFull(!isFull()), true);
  if (!document.fullscreenEnabled) bFull.hidden = true;
  const bGear = btn('zsp-i-gear', 'Ustawienia motywu', I.gear, () => togglePanel(!panel.classList.contains('zsp-open')), true);
  const tools = h('div', { className: 'zsp-tools' }, bFull,
    btn('zsp-i-moon', 'Tapeta na cały ekran (Z)', I.moon, () => setNight(true), true),
    bGear);

  /* ───────────── tapeta: przełączanie ───────────── */
  let mine = [];
  const loadMine = async () => {
    const keys = await db('readonly', s => s.getAllKeys()).catch(() => []), vals = await db('readonly', s => s.getAll()).catch(() => []);
    const old = new Map(mine.map(m => [m.id, m]));
    mine = keys.map((id, i) => old.get(id) || { id, name: vals[i].name || tr('Moje tło'), film: (vals[i].type || '').startsWith('video/'), url: URL.createObjectURL(vals[i]) });
    old.forEach((m, id) => { if (!keys.includes(id)) setTimeout(() => URL.revokeObjectURL(m.url), 3000); });
  };
  const bgId = () => pack(S.bg) || S.bg === 'chata' || S.bg === 'okladka' || mine.some(m => m.id === S.bg) ? S.bg : DEF.bg;
  const showBg = () => {
    const id = bgId(), own = mine.find(m => m.id === id), film = !!own && own.film, mode = own || pack(id) ? 'obraz' : id;
    const src = pack(id) ? pack(id)[2] : id === 'okladka' ? track.cover : own && !film ? own.url : '';
    bgHost.dataset.mode = panel.dataset.mode = mode; bgHost.classList.toggle('zsp-film', film);
    $('.zsp-frame', panel).classList.toggle('zsp-show', mode === 'obraz');
    if (bgHost.dataset.shown && bgHost.dataset.shown !== id) ghost();
    bgHost.dataset.shown = id;
    if (src) { if (pic.getAttribute('src') !== src) { pic.style.opacity = 0; pic.src = src; } } else pic.removeAttribute('src');
    if (film) { if (!clip.isConnected) pic.after(clip); if (clip.getAttribute('src') !== own.url) { clip.style.opacity = 0; clip.src = own.url; } clip.play().catch(() => {}); }
    else if (clip.hasAttribute('src')) { clip.removeAttribute('src'); clip.load(); clip.remove(); }
    layoutBg();
  };
  let turned = Date.now();
  const rotate = () => {
    const pool = [...PACK.map(p => p[0]), ...mine.map(m => m.id)]; turned = Date.now();
    if (pool.length < 2) return;
    S.bg = pool[(pool.indexOf(bgId()) + 1) % pool.length]; apply();
  };
  const apply = () => {
    root.style.setProperty('--zsp-blur', S.blur + 'px');
    
    root.classList.toggle('zsp-mv', !!S.motion); root.classList.toggle('zsp-glass', !!S.glass); root.classList.toggle('zsp-vinyl', S.vinyl); root.classList.toggle('zsp-noclock', !S.clock); root.classList.toggle('zsp-nomini', !S.mini);
    showBg(); save(); redraw.forEach(f => f()); frameDraw.forEach(f => f()); paintGlow(); populate(); if (!S.drift || !S.snow) { pile.fill && pile.fill(0); } frontDirty = true;
  };

  /* ───────────── pilnowanie strony ───────────── */
  // Strona bywa przebudowywana. Zamiast ufać samym selektorom, szukamy dużych
  // nieprzezroczystych płaszczyzn, które zasłaniałyby tapetę, i zdejmujemy im tło.
  const SKIP = 'ytmusic-popup-container, tp-yt-paper-dialog, ytmusic-dialog, ytmusic-player, video, img, canvas, [class^="zsp-"]';
  const unveil = () => {
    if (night.on || (document.fullscreenElement && !isFull())) return;
    const seen = new Set();
    for (const fx of [.12, .5, .88]) for (const fy of [.2, .5, .8]) for (const e of document.elementsFromPoint(W * fx, H * fy)) seen.add(e);
    for (const e of seen) {
      if (e === root || e === document.body || e.hasAttribute('data-zsp-clear') || e.closest(SKIP)) continue;
      const b = e.getBoundingClientRect(); if (b.width * b.height < W * H * .4) continue;
      const cs = getComputedStyle(e), m = cs.backgroundColor.match(/[\d.]+/g) || [];
      if (m.join() === '8,13,30,0.56') continue;   // nasza własna płyta pod listą
      if ((m.length === 3 || +m[3] > .5) || cs.backgroundImage.includes('gradient')) e.setAttribute('data-zsp-clear', '');
    }
  };

  const track = { title: '', artist: '', cover: '', ad: false, playing: false, loaded: false, started: false, cur: 0, dur: 0, liked: false };
  let fmtLang = '', fD, fT, playIcon = null;
  const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  const tick = () => {
    const n = now(); if (aim) { if (performance.now() < aim.until && aim.title === n.title && Math.abs(n.cur - aim.t) > 3) n.cur = aim.t; else aim = null; }
    const id = n.title + '|' + n.artist, was = track.title + '|' + track.artist, cover = track.cover;
    Object.assign(track, n); if (n.playing) track.started = true;
    root.classList.toggle('zsp-playing', n.playing);
    if (id !== was && was !== '|' && !n.ad) { shake(); C.lyr = ''; if (S.rotate === 1 && n.title) rotate(); }
    if (S.rotate === 2 && Date.now() - turned > 600000) rotate();
    if (n.cover !== cover) { if (n.cover) cCover.src = n.cover; else cCover.removeAttribute('src'); accentFrom(n.cover); if (bgId() === 'okladka') showBg(); if (panel.classList.contains('zsp-open')) drawGrid(); }
    slideText(cTitle, n.title || tr('Nic teraz nie gra')); slideText(cArtist, n.title ? n.artist : tr('Włącz utwór, a pojawi się tutaj'));
    put(cCur, mmss(n.cur)); put(cDur, mmss(n.dur));
    paintSeek(cLine, n);
    if (playIcon !== n.playing) { playIcon = n.playing; bPlay.replaceChildren(icon(n.playing ? I.pause : I.play)); an(bPlay.firstChild, { scale: [.3, 1], rotate: ['-70deg', '0deg'] }); }
    bLike.classList.toggle('zsp-on', n.liked); bLike.setAttribute('aria-pressed', n.liked);

    fullState(); paintPlayer(n);

    const lang = root.lang || navigator.language || 'pl';
    if (lang !== fmtLang) { fmtLang = lang; try { fD = new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }); fT = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }); } catch { fD = new Intl.DateTimeFormat('pl', { weekday: 'long', day: 'numeric', month: 'long' }); fT = new Intl.DateTimeFormat('pl', { hour: '2-digit', minute: '2-digit' }); } }
    const d = new Date(); put(dDate, fD.format(d)); const parts = fT.formatToParts(d), ap = parts.find(p => p.type === 'dayPeriod');
    setDigits(dNum, parts.filter(p => p !== ap).map(p => p.value).join('').trim()); put(dAp, ap ? ap.value : '');

    if (S.idle && !night.on && n.playing && !document.hidden && (!document.fullscreenElement || isFull()) && !panel.classList.contains('zsp-open') && Date.now() - lastTouch > S.idle * 60000) setNight(true, true);
  };
  const guard = () => {
    if (!document.body) return;
    root.classList.add('zsp');
    if (!style.isConnected) (document.head || root).append(style);
    // Warstwy stoją za <body>, żeby film z tapety nigdy nie wyprzedził odtwarzacza strony.
    for (const e of [bgHost, side, island, view, nightEl, front, panel]) if (e.parentNode !== root) root.append(e);
    const spot = $('ytmusic-nav-bar .right-content, ytmusic-nav-bar #right-content');
    measure(); syncSide(); followPage();
    if (root.classList.contains('zsp-side-ok') && !root.classList.contains('zsp-noside')) { if (tools.parentNode !== sideFoot) { sideFoot.append(tools); tools.classList.remove('zsp-float'); } }
    else if (spot) { if (tools.parentNode !== spot) { spot.prepend(tools); tools.classList.remove('zsp-float'); } }
    else if (!tools.isConnected) { tools.classList.add('zsp-float'); root.append(tools); }
    unveil();
  };

//__FIT__
//__CLEAN__
//__MOTION__
  const style = h('style', { textContent: CSS });
  const start = async () => {
    guard();
    // Najpierw Twoje tła, potem pierwszy obraz: przy wejściu nie miga domyślna tapeta.
    await Promise.race([loadMine(), new Promise(r => setTimeout(r, 1200))]);
    resize(); setAccent(AMBER); apply(); applyLook(); tick();
    for (const [name, b64, range] of FONT) {
      try {
        const f = new FontFace(name, Uint8Array.from(atob(b64), c => c.charCodeAt(0)), { weight: '200 900', unicodeRange: range });
        document.fonts.add(await f.load());
      } catch {}
    }
    if (!mine.length) { await loadMine(); if (mine.length) apply(); }
    const refit = () => { clearTimeout(start.t); start.t = setTimeout(() => { const b = bgHost.getBoundingClientRect(); if (Math.round(b.width) !== W || Math.round(b.height) !== H) resize(); guard(); }, 120); };
    addEventListener('resize', refit); new ResizeObserver(refit).observe(bgHost);
    setInterval(tick, 500); setInterval(guard, 1500);
    // Strona zmienia widok bez przeładowania. Daje znać przez Navigation API, a w starszych przeglądarkach patrzymy na adres.
    if (window.navigation && navigation.addEventListener) navigation.addEventListener('navigatesuccess', arrived);
    else { let at = location.href; setInterval(() => { if (at !== location.href) { at = location.href; arrived(); } }, 200); }
    requestAnimationFrame(loop);
  };
  const FONT = [['Zaspa', '/*__F1__*/', 'U+0-FF'], ['Zaspa UI', '/*__O1__*/', 'U+0-FF,U+2000-206F'], ['Zaspa UI', '/*__O2__*/', 'U+100-24F']];
  root.classList.add('zsp'); if (S.look === 'clean') root.classList.add('zsp-clean'); root.append(style);
  if (document.body) start();
  else new MutationObserver((_, o) => { if (document.body) { o.disconnect(); start(); } }).observe(root, { childList: true });
  }
})();
