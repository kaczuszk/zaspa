
  /* wejście i wyjście ekranu „Teraz gra”: okładka przelatuje z wyspy i z powrotem */
  const spot = e => { const b = e.getBoundingClientRect(); return b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2, w: e.offsetWidth || b.width } : null; };
  const enterView = from => {
    glide(tabs, '[aria-pressed="true"]', 'zsp-pill'); glide(vQueue, '.zsp-act', 'zsp-qp');
    const to = spot(vCover); if (from && to) an(vCover, { translate: [`${from.x - to.x}px ${from.y - to.y}px`, '0 0'], scale: [from.w / to.w, 1], ...(S.vinyl ? {} : { borderRadius: [14 * to.w / from.w + 'px', '26px'] }) }, { duration: 620, easing: EASE });
    [...vCover.parentNode.children].slice(1).forEach((e, i) => an(e, { opacity: [0, 1], translate: ['0 22px', '0 0'] }, { duration: 560, delay: 110 + i * 55, fill: 'backwards' }));
    [tabs, ...[...(C.side === 'q' ? vQueue : vText).children].filter(e => e.tagName !== 'I').slice(0, 14)].forEach((e, i) => an(e, { opacity: [0, 1], translate: ['34px 0', '0 0'] }, { duration: 520, delay: 90 + i * 32, fill: 'backwards' }));
  };
  const leaveView = from => {
    if (!mv()) return; root.classList.add('zsp-leaving'); setTimeout(() => root.classList.remove('zsp-leaving'), 260);
    requestAnimationFrame(() => { const to = spot(iCover); if (!from || !to || !iCover.getAttribute('src')) return;
      const f = h('img', { className: 'zsp-fly', alt: '', src: iCover.src }); Object.assign(f.style, { left: to.x - to.w / 2 + 'px', top: to.y - to.w / 2 + 'px', width: to.w + 'px', height: to.w + 'px', borderRadius: S.vinyl ? '50%' : '14px' }); root.append(f); iCover.style.opacity = 0;
      an(f, { translate: [`${from.x - to.x}px ${from.y - to.y}px`, '0 0'], scale: [from.w / to.w, 1], ...(S.vinyl ? {} : { borderRadius: [26 * to.w / from.w + 'px', '14px'] }) }, { duration: 440, easing: EASE }); setTimeout(() => { f.remove(); iCover.style.opacity = ''; }, 430); });
  };
  /* zegar: cyfry przewijają się przy zmianie minuty */
  const setDigits = (box, str) => {
    if (box.now === str) return; const old = box.now || ''; box.now = str;
    if (old.length !== str.length || !mv() || !box.offsetWidth) { box.replaceChildren(...[...str].map(c => h('span', { className: 'zsp-dg' }, h('span', {}, document.createTextNode(c))))); return; }
    [...str].forEach((c, i) => { if (c === old[i]) return; const s = box.children[i], o = s.lastChild, n = h('span', {}, document.createTextNode(c)); o.classList.add('zsp-old'); s.append(n);
      an(o, { translate: ['0 0', '0 -70%'], opacity: [1, 0] }, { duration: 420, easing: EASE, fill: 'forwards' }); an(n, { translate: ['0 70%', '0 0'], opacity: [0, 1] }, { duration: 620 }); setTimeout(() => o.remove(), 430); });
  };
  /* panel: wysuwa się z przycisku, a wiersze wchodzą jeden po drugim */
  const panelIn = () => {
    glide(ptabs, '[aria-selected="true"]', 'zsp-pill'); glide(seg, '[aria-pressed="true"]', 'zsp-pill'); glide(grid, '[aria-pressed="true"]', 'zsp-ring');
    const rows = [panel.children[0], ptabs, ...PAGES[page].el.children].filter(e => e.offsetHeight); rows.forEach((e, i) => an(e, { opacity: [0, 1], translate: ['0 20px', '0 0'] }, { duration: 540, delay: 50 + Math.min(i, 13) * 28, fill: 'backwards' }));
    [...grid.children].filter(e => !e.classList.contains('zsp-ring')).forEach((e, i) => an(e, { scale: [.7, 1], opacity: [0, 1] }, { duration: 560, delay: 110 + i * 38, fill: 'backwards' }));
    panel.querySelectorAll('.zsp-gl').forEach((g, i) => setTimeout(() => poke(g), 160 + i * 38));
  };
  const nudge = (b, x) => an(b.firstChild, { translate: ['0 0', `${x}px 0`, '0 0'] }, { duration: 420, easing: EASE });
  for (const c of [iCtl, vCtl]) {
    c.next.addEventListener('click', () => { C.dir = 1; nudge(c.next, 6); }); c.prev.addEventListener('click', () => { C.dir = -1; nudge(c.prev, -6); });
    c.shuffle.addEventListener('click', () => an(c.shuffle.firstChild, { rotate: ['0deg', '-16deg', '14deg', '0deg'], scale: [1, 1.16, 1.1, 1] }, { duration: 460, easing: 'ease-out' }));
    c.repeat.addEventListener('click', () => an(c.repeat.firstChild, { rotate: ['0deg', '360deg'] }, { duration: 620 }));
  }
  for (const l of [iLike, vLike, bLike]) l.addEventListener('click', () => { an(l.firstChild, { scale: [1, .6, 1] }, { duration: 560 }); if (!track.liked) burst(l); });
  /* nowy widok strony wpływa zamiast przeskakiwać */
  const arrived = () => { setTimeout(guard, 60); if (C.on() && !C.view) requestAnimationFrame(() => an($('ytmusic-app-layout > #content'), { opacity: [0, 1], translate: ['0 18px', '0 0'] }, { duration: 420, easing: EASE })); };
