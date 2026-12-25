
  /* ═════════════ czysty interfejs ═════════════
     Własny pasek boczny, wyspa odtwarzacza i ekran „Teraz gra”. Sterują prawdziwymi
     przyciskami strony. Element strony znika dopiero wtedy, gdy zamiennik ma dane. */
  const C = { on: () => S.look === 'clean', view: false, native: false, navSig: '', qSig: '', side: 'q', lyr: '' };
  const guideEntries = () => {
    const seen = new Set();
    return [...document.querySelectorAll('ytmusic-guide-entry-renderer')].map(e => {
      const t = (e.querySelector('.title') || e).textContent.trim().split('\n')[0].trim();
      const ep = e.data && e.data.navigationEndpoint && e.data.navigationEndpoint.browseEndpoint;
      return { e, t, id: (ep && ep.browseId) || '', active: e.hasAttribute('active') };
    }).filter(x => x.t && !seen.has(x.t) && seen.add(x.t));
  };
  const NAV = [['FEmusic_home', 'home'], ['FEmusic_explore', 'compass'], ['FEmusic_library', 'library'], ['VLLM', 'heart']];
  const sideNav = h('nav', { className: 'zsp-nav', ariaLabel: 'Menu' }), sideLists = h('nav', { className: 'zsp-nav zsp-lists', ariaLabel: 'Playlisty' });
  const sideHead = h('div', { className: 'zsp-sh' },
    h('b', {}, 'Zaspa'), btn('', 'Zwiń lub rozwiń menu', I.side, () => { const b = $('#guide-button button') || $('ytmusic-nav-bar button') || $('#guide-button'); if (b) b.click(); setTimeout(guard, 60); setTimeout(guard, 350); }, true));
  const sideFoot = h('div', { className: 'zsp-sf' });
  const side = h('aside', { className: 'zsp-side' }, sideHead, sideNav, sideLists, sideFoot);
  // Każda playlista ma swój stały kolor, liczony z nazwy.
  const dot = t => { let n = 7; for (const c of t) n = (n * 31 + c.codePointAt(0)) % 3600; const d = h('i', { className: 'zsp-dot' }, [...t][0].toUpperCase()); d.style.background = `linear-gradient(140deg, hsl(${n % 360} 62% 58%), hsl(${(n + 45) % 360} 58% 36%))`; return d; };
  const navBtn = (x, ic) => h('button', { type: 'button', className: 'zsp-ni zsp-i-' + (ic || 'list') + (x.active ? ' zsp-act' : ''), title: x.t, on: { click: ev => { closeView(); if (ic !== 'plus') { side.querySelectorAll('.zsp-act').forEach(b => b.classList.remove('zsp-act')); ev.currentTarget.classList.add('zsp-act'); C.navSig = ''; C.navHold = performance.now() + 800; glideNav(); } (x.e.querySelector('tp-yt-paper-item, a') || x.e).click(); setTimeout(syncSide, 250); setTimeout(syncSide, 900); } } }, ic ? icon(I[ic], true) : dot(x.t), h('span', {}, x.t));
  const glideNav = () => { glide(sideNav, '.zsp-act', 'zsp-np'); glide(sideLists, '.zsp-act', 'zsp-np'); };
  const syncSide = () => {
    const all = guideEntries(), ok = C.on() && all.length > 1;
    root.classList.toggle('zsp-side-ok', ok);
    if (!ok) return;
    const extra = [...document.querySelectorAll('ytmusic-guide-section-renderer #buttons button, ytmusic-guide-section-renderer yt-button-renderer button')].map(e => ({ e, t: e.textContent.trim(), active: false })).filter(x => x.t);
    const sig = all.map(x => x.t + x.active).join('|') + '#' + extra.map(x => x.t).join('|');
    if (performance.now() < (C.navHold || 0)) return;
    if (sig === C.navSig) return glideNav(); const names = sig.replace(/(true|false)(?=[|#])/g, ''); C.navSig = sig;
    if (names === C.navNames && sideNav.isConnected) {          // zmieniło się tylko zaznaczenie: niech się przesunie
      side.querySelectorAll('.zsp-ni').forEach(b => { const x = all.find(q => q.t === b.title); b.classList.toggle('zsp-act', !!x && x.active); }); return glideNav();
    }
    C.navNames = names;
    const main = [], lists = [];
    all.forEach((x, i) => {
      const k = NAV.find(n => x.id.startsWith(n[0])) || (!x.id && i < 3 ? NAV[i] : null);
      (k ? main : lists).push(navBtn(x, k && k[1]));
    });
    sideNav.replaceChildren(...main);
    sideLists.replaceChildren(...lists, ...extra.map(x => navBtn(x, 'plus')));
    glideNav(); side.querySelectorAll('.zsp-ni').forEach((e, i) => an(e, { opacity: [0, 1], translate: ['-18px 0', '0 0'] }, { duration: 480, delay: Math.min(i, 14) * 26, fill: 'backwards' }));
  };
  const measure = () => {
    const g = $('#guide-wrapper, tp-yt-app-drawer#guide'), m = $('#mini-guide, #mini-guide-background');
    const w = e => { if (!e) return 0; const b = e.getBoundingClientRect(); return b.left > -10 && b.height > 200 ? b.width : 0; };
    let gw = w(g) || w(m); if (!g && !m) gw = innerWidth > 1150 ? 240 : 0;
    gw = gw > 150 ? 240 : gw > 30 ? 72 : 0;
    root.style.setProperty('--zsp-gw', (C.on() ? gw : 0) + 'px');
    const rail = gw === 72, chg = rail !== root.classList.contains('zsp-rail'); root.classList.toggle('zsp-rail', rail); if (chg) { setTimeout(glideNav, 30); setTimeout(glideNav, 480); if (!rail) side.querySelectorAll('.zsp-ni span, .zsp-sh b').forEach(e => an(e, { opacity: [0, 1], translate: ['-10px 0', '0 0'] }, { duration: 360, delay: 90, fill: 'backwards' })); } root.classList.toggle('zsp-noside', gw === 0);
  };

  const vol = {
    get: () => { const p = $('#movie_player'), v = media(); return p && p.getVolume ? (p.isMuted && p.isMuted() ? 0 : p.getVolume()) : v ? (v.muted ? 0 : v.volume * 100) : 100; },
    set: n => { const p = $('#movie_player'), v = media(), sl = $('#volume-slider, input#slider', bar() || document);
      if (p && p.setVolume) { if (n > 0 && p.unMute) p.unMute(); p.setVolume(n); } else if (v) { v.muted = false; v.volume = n / 100; }
      if (sl && 'value' in sl) { sl.value = n; for (const k of ['input', 'change']) sl.dispatchEvent(new Event(k, { bubbles: true })); } },
  };
  const mode = {
    shuffle: () => { const b = bar(), n = b && $('.ytmusicPlayerControlsShuffleButton button', b); return n ? n.getAttribute('aria-pressed') === 'true' : !!b && b.hasAttribute('shuffle-on'); },
    repeat: () => { const b = bar(), n = b && $('.ytmusicPlayerControlsRepeatButton button', b);
      if (n) return n.getAttribute('aria-pressed') !== 'true' ? 'NONE' : /\b(jeden|one|uno|eins|einen|une?|один|одну)\b/i.test(n.getAttribute('aria-label') || '') ? 'ONE' : 'ALL';
      let r = ''; try { r = b.getState().queue.repeatMode; } catch {} return String(r || (b && (b.getAttribute('repeat-mode') || b.getAttribute('repeat-mode_'))) || 'NONE').toUpperCase(); },
  };
  const later = f => () => { f(); setTimeout(tick, 80); setTimeout(tick, 350); };

  /* wyspa */
  const ctl = big => {
    const o = {
      shuffle: btn('zsp-sm', 'Losowo', I.shuffle, later(() => act.shuffle()), true), prev: btn('', 'Poprzedni', I.prev, later(() => act.prev())),
      play: btn('zsp-pp', 'Odtwórz lub wstrzymaj', I.play, toggle), next: btn('', 'Następny', I.next, later(() => act.next())), repeat: btn('zsp-sm', 'Powtarzanie', I.repeat, later(() => act.repeat()), true),
    };
    o.el = h('div', { className: 'zsp-cl' + (big ? ' zsp-clb' : '') }, o.shuffle, o.prev, o.play, o.next, o.repeat); return o;
  };
  const iCover = h('img', { alt: '' }), iTitle = h('div', { className: 'zsp-title' }), iArtist = h('div', { className: 'zsp-artist' }), iTime = h('span', { className: 'zsp-it' });
  const iLike = btn('zsp-sm', 'Lubię to', I.heart, later(() => act.like()), true), iCtl = ctl(), iSeek = seekBar('zsp-is');
  const volBox = () => {
    const i = h('input', { type: 'range', min: 0, max: 100, ariaLabel: 'Głośność', on: { input: () => { vol.set(+i.value); paintVol(+i.value, true); } } });
    const b = btn('zsp-sm', 'Wycisz', I.vol, () => { if (vol.get() > 0) { C.lastVol = vol.get(); vol.set(0); } else vol.set(C.lastVol || 60); tick(); }, true);
    const n = h('b', { className: 'zsp-tip', ariaHidden: 'true' }), el = h('div', { className: 'zsp-vol' }, b, h('span', { className: 'zsp-vw' }, i, n));
    // Kółko myszy nad głośnością zmienia ją co 5%.
    el.addEventListener('wheel', ev => { ev.preventDefault(); const v = clamp(Math.round(vol.get() / 5) * 5 + (ev.deltaY < 0 ? 5 : -5), 0, 100); vol.set(v); paintVol(v, true); el.classList.add('zsp-tipon'); clearTimeout(el.t); el.t = setTimeout(() => el.classList.remove('zsp-tipon'), 900); an(b.firstChild, { scale: [1, 1.2, 1] }, { duration: 240, easing: 'ease-out' }); }, { passive: false });
    return { el, b, i, n };
  };
  const paintVol = (v, own) => {
    v = Math.round(v);
    for (const x of vols) { if (own || document.activeElement !== x.i) x.i.value = v; x.el.style.setProperty('--zsp-pv', v + '%'); x.el.style.setProperty('--zsp-pn', v / 100); put(x.n, v + '%'); if (x.off !== !v) { x.off = !v; x.b.replaceChildren(icon(v ? I.vol : I.mute, true)); an(x.b.firstChild, { scale: [.5, 1] }); } }
  };
  const vols = [volBox(), volBox()], iVol = vols[0].i, iVolB = vols[0].b;
  const iAd = h('button', { type: 'button', className: 'zsp-ad', on: { click: () => toNative() } }, 'Reklama: pokaż');
  const island = h('section', { className: 'zsp-isl', ariaLabel: 'Odtwarzacz' },
    h('button', { type: 'button', className: 'zsp-ic', ariaLabel: 'Teraz gra', title: 'Teraz gra', on: { click: () => openView() } }, iCover),
    h('div', { className: 'zsp-meta', on: { click: () => openView() } }, iTitle, iArtist), iLike, iCtl.el,
    h('div', { className: 'zsp-ir' }, iAd, iTime, vols[0].el, btn('zsp-sm', 'Kolejka', I.queue, () => { showSide('q'); openView(); }, true)), iSeek);

  /* ekran „Teraz gra” */
  const vCover = h('img', { className: 'zsp-vc', alt: '' }), vTitle = h('h2'), vArtist = h('p'), vCtl = ctl(true), vSeek = seekBar(''), vCur = h('span'), vDur = h('span');
  const vLike = btn('', 'Lubię to', I.heart, later(() => act.like()), true);
  const vQueue = h('div', { className: 'zsp-q' }), vText = h('div', { className: 'zsp-ly', tabIndex: 0 });
  const tabQ = h('button', { type: 'button', on: { click: () => showSide('q') } }, 'Kolejka'), tabT = h('button', { type: 'button', on: { click: () => showSide('t') } }, 'Tekst');
  const vLeft = h('span', { className: 'zsp-left' }), tabs = h('div', { className: 'zsp-tabs' }, tabQ, tabT, vLeft);
  const showSide = k => { const from = C.side; C.side = k; tabQ.setAttribute('aria-pressed', k === 'q'); tabT.setAttribute('aria-pressed', k === 't'); vQueue.hidden = k !== 'q'; vText.hidden = k !== 't'; vLeft.hidden = k !== 'q'; glide(tabs, '[aria-pressed="true"]', 'zsp-pill'); if (from !== k && C.view) an(k === 'q' ? vQueue : vText, { opacity: [0, 1], translate: [`${k === 'q' ? -36 : 36}px 0`, '0 0'] }, { duration: 480 }); if (k === 'q') glide(vQueue, '.zsp-act', 'zsp-qp'); if (k === 't') lyrics(); };
  const pageTabs = () => document.querySelectorAll('ytmusic-player-page tp-yt-paper-tab, ytmusic-player-page [role="tab"]');
  const lyrics = async () => {
    const id = track.title + '|' + track.artist; if (C.lyr === id || C.busy) return; C.busy = true;
    const read = () => { const e = [...document.querySelectorAll('ytmusic-player-page ytmusic-description-shelf-renderer')].pop(); if (!e) return null; const d = [$('.non-expandable.description', e), $('.description', e)].find(x => x && x.textContent.trim()), f = $('.footer', e); return d && d.textContent.trim() ? [d.textContent.trim(), f ? f.textContent.trim() : ''] : null; };
    vText.replaceChildren(h('p', { className: 'zsp-empty' }, 'Szukam tekstu…')); let got = null;
    const old = read(), first = pageTabs()[0];
    for (let i = 0; i < 24 && !got; i++) {
      const t = pageTabs()[1];
      if (i > 6 && t && t.hasAttribute('disabled')) break;
      if (t && !t.hasAttribute('disabled') && !(i % 6)) t.click();
      await new Promise(r => setTimeout(r, 220));
      const r = read(); if (r && (!old || r[0] !== old[0] || C.lyrText !== old[0] || i > 14)) got = r;
    }
    if (first) first.click();
    C.busy = false; if (id !== track.title + '|' + track.artist) return lyrics();
    C.lyr = id; C.lyrText = got ? got[0] : '';
    vText.scrollTop = 0; vText.replaceChildren(...(got ? [h('div', { className: 'zsp-lt' }, document.createTextNode(got[0])), h('small', {}, document.createTextNode(got[1]))] : [h('p', { className: 'zsp-empty' }, 'Do tego utworu nie ma tekstu.')]));
    an(vText.firstChild, { opacity: [0, 1], translate: ['0 26px', '0 0'] }, { duration: 620 });
  };
  const toNative = () => { C.native = true; C.view = false; if (!pageOpen()) act.page(); syncView(); };
  const view = h('section', { className: 'zsp-view', ariaLabel: 'Teraz gra' },
    btn('zsp-vx', 'Zamknij', I.down, () => closeView(), true),
    h('div', { className: 'zsp-vl' }, vCover, h('div', { className: 'zsp-vt' }, h('div', {}, vTitle, vArtist), vLike), h('div', { className: 'zsp-seek' }, vCur, vSeek, vDur), vCtl.el,
      h('div', { className: 'zsp-va' }, vols[1].el, h('button', { type: 'button', on: { click: () => toNative() } }, 'Wideo'))),
    h('div', { className: 'zsp-vr' }, tabs, vQueue, vText));
  showSide('q');

  const barBtns = () => { const b = bar(); return b ? [...b.querySelectorAll('button')] : []; };
  const act = {
    prev: () => press('.previous-button', '.ytmusicPlayerControlsPreviousButton') || (barBtns()[0] && barBtns()[0].click()),
    next: () => press('.next-button', '.ytmusicPlayerControlsNextButton') || (barBtns()[2] && barBtns()[2].click()),
    shuffle: () => press('.shuffle', '.ytmusicPlayerControlsShuffleButton'), repeat: () => press('.repeat', '.ytmusicPlayerControlsRepeatButton'),
    like: () => press('#button-shape-like', '.like', 'like-button-view-model', '#like-button-renderer'),
    page: () => { const i = $('ytmusic-miniplayer .ytMusicMiniPlayerTrackInfo'); if (i && !$('ytmusic-player-bar')) return i.click(); return act.pageOld(); },
    pageOld: () => press('.toggle-player-page-button', '.player-page-button') || (barBtns().length > 6 && barBtns().pop().click()),
  };
  const layout = () => $('ytmusic-app-layout');
  const pageOpen = () => { const l = layout(); return !!l && (l.getAttribute('player-ui-state') === 'PLAYER_PAGE_OPEN' || l.hasAttribute('player-page-open')); };
  const openView = () => { C.native = false; C.view = true; syncQueue(true); syncView(); const go = () => { if (C.view && !pageOpen()) act.page(); }; if (mv()) setTimeout(go, 240); else go(); };   // strona otwiera swój odtwarzacz dopiero, gdy już jej nie widać
  const closeView = () => { const was = C.view || C.native; C.view = C.native = false; if (was && pageOpen()) act.page(); syncView(); };
  const syncView = () => {
    const was = root.classList.contains('zsp-viewing'), to = C.on() && C.view, from = was !== to ? spot(was ? vCover : iCover) : null;
    ledge = null; frontDirty = true; if (to) root.classList.remove('zsp-leaving');
    root.classList.toggle('zsp-viewing', to); root.classList.toggle('zsp-native', C.native || !C.on());
    if (to && !was) enterView(from); else if (was && !to) leaveView(from);
  };
  let wasOpen = false;
  const followPage = () => {                       // strona sama otwiera i zamyka swój odtwarzacz, my idziemy za nią
    const l = layout(); if (l && /FULLSCREEN/.test(l.getAttribute('player-ui-state') || '')) return;   // pełny ekran nie zmienia wyboru
    const o = pageOpen();
    if (o !== wasOpen) { wasOpen = o; if (C.on()) { if (o && !C.native) { C.view = true; syncQueue(true); } if (!o) C.view = C.native = false; syncView(); } }
  };

  const queueItems = () => [...document.querySelectorAll('ytmusic-player-queue-item')].filter(e => !e.closest('#counterpart-renderer')).slice(0, 80).map(e => {
    const f = [...e.querySelectorAll('yt-formatted-string')], tx = (s, i) => { const q = e.querySelector(s) || f[i]; return q ? q.textContent.trim() : ''; }, im = e.querySelector('img');
    return { e, t: tx('.song-title', 0), a: tx('.byline', 1), d: tx('.duration', 2), c: qThumb(e).replace(/=w\d+-h\d+/, '=w120-h120') || real(im && im.src), now: e.hasAttribute('selected') || ['playing', 'paused'].includes(e.getAttribute('play-button-state')) };
  }).filter(x => x.t);
  const syncQueue = force => {
    if (!C.on() || (!C.view && !force)) return;
    const q = queueItems(), names = q.map(x => x.t + x.c).join('|'), sig = names + q.findIndex(x => x.now);
    const secs = d => (d || '').split(':').reduce((a, x) => a * 60 + (+x || 0), 0), rest = Math.round(q.slice(q.findIndex(x => x.now) + 1).reduce((a, x) => a + secs(x.d), 0) / 60), span = rest > 59 ? `${Math.floor(rest / 60)} h ${rest % 60} min` : rest + ' min';
    put(vLeft, rest > 0 ? (PL ? 'zostało ' + span : span + ' left') : '');
    if (sig === C.qSig) return; C.qSig = sig;
    if (names === C.qNames && vQueue.querySelector('.zsp-qi')) {   // ta sama kolejka, inny utwór: podświetlenie przejeżdża
      vQueue.querySelectorAll('.zsp-qi').forEach((b, i) => b.classList.toggle('zsp-act', !!q[i] && q[i].now)); glide(vQueue, '.zsp-act', 'zsp-qp');
      const c = vQueue.querySelector('.zsp-act'); if (c) c.scrollIntoView({ block: 'nearest', behavior: S.motion ? 'smooth' : 'auto' }); return;
    }
    C.qNames = names;
    vQueue.replaceChildren(...(q.length ? q.map((x, k) => h('button', { type: 'button', className: 'zsp-qi' + (x.now ? ' zsp-act' : ''), on: { click: () => { const it = (queueItems()[k] || x).e, b = it.querySelector('ytmusic-play-button-renderer, .play-button, [role="button"], button'); (b || it).click(); setTimeout(() => syncQueue(true), 300); setTimeout(tick, 500); } } },
      x.c ? h('img', { alt: '', src: x.c }) : h('i', { className: 'zsp-dot' }, '♪'), h('i', { className: 'zsp-qg', ariaHidden: 'true' }, icon(I.play)), h('span', {}, h('b', {}, x.t), h('small', {}, x.a)), h('span', { className: 'zsp-eq zsp-qe', ariaHidden: 'true' }, h('i'), h('i'), h('i')), h('em', {}, x.d))) : [h('p', { className: 'zsp-empty' }, 'Kolejka pokaże się, gdy włączysz muzykę.')]));
    const cur = vQueue.querySelector('.zsp-act'); if (cur) cur.scrollIntoView({ block: 'nearest' }); glide(vQueue, '.zsp-act', 'zsp-qp');
  };

  const paintPlayer = n => {
    const has = C.on() && !!n.title && !!bar() && barBtns().length > 2;
    const rise = has && !root.classList.contains('zsp-isl-ok'); root.classList.toggle('zsp-isl-ok', has);
    if (rise && !C.view) an(island, { translate: ['0 130px', '0 0'], opacity: [0, 1] }, { duration: 760 });
    if (!has) { if (C.view) { C.view = false; syncView(); } return; }
    for (const i of [iCover, vCover]) if ((i.getAttribute('src') || '') !== n.cover) { const had = i.getAttribute('src'); if (n.cover) i.src = n.cover; else i.removeAttribute('src'); if (had) an(i, { translate: [`${(i === vCover ? 70 : 14) * (C.dir || 1)}px 0`, '0 0'], scale: [.7, 1], opacity: [0, 1] }, { duration: 560 }); }
    const ad = n.ad; island.classList.toggle('zsp-hasad', ad);   // reklam nie chowamy
    for (const [e, t] of [[iTitle, n.title], [iArtist, n.artist], [vTitle, n.title], [vArtist, n.artist]]) slideText(e, t);
    put(iTime, mmss(n.cur) + ' / ' + mmss(n.dur)); put(vCur, mmss(n.cur)); put(vDur, mmss(n.dur));
    paintSeek(iSeek, n); paintSeek(vSeek, n);
    const sh = mode.shuffle(), rp = mode.repeat(), v = Math.round(vol.get());
    for (const c of [iCtl, vCtl]) {
      if (c.st !== n.playing) { const first = c.st === undefined; c.st = n.playing; c.play.replaceChildren(icon(n.playing ? I.pause : I.play)); if (!first) an(c.play.firstChild, { scale: [.3, 1], rotate: ['-70deg', '0deg'] }); }
      c.shuffle.classList.toggle('zsp-lit', sh); c.repeat.classList.toggle('zsp-lit', rp !== 'NONE'); c.repeat.classList.toggle('zsp-one', rp === 'ONE');
    }
    for (const l of [iLike, vLike]) { l.classList.toggle('zsp-on', n.liked); l.setAttribute('aria-pressed', n.liked); }
    paintVol(v);
    root.classList.toggle('zsp-songonly', !$('ytmusic-player[video-mode]')); followPage(); syncQueue(); if (C.view && C.side === 't') lyrics();
  };
  const applyLook = () => {
    root.classList.toggle('zsp-clean', C.on()); measure(); C.navSig = ''; syncSide(); syncView();
    if (!C.on()) root.classList.remove('zsp-isl-ok', 'zsp-viewing');
  };
