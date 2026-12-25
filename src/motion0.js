
  /* ═════════════ ruch w interfejsie ═════════════
     Wszystko poniżej wyłącza jeden przełącznik „Animacje interfejsu”. */
  const mv = () => S.motion && !document.hidden;
  const SPR = 'linear(/*__SPRING__*/)', EASE = 'cubic-bezier(.22, .9, .3, 1)';
  const springy = !!window.CSS && window.CSS.supports('transition-timing-function', 'linear(0, 1)');
  const an = (el, kf, o = {}) => {
    // Ruch w schowanym panelu zostawia w Chrome jego części niewidoczne także po otwarciu.
    if (!mv() || !el || !el.isConnected || !el.animate || getComputedStyle(el).visibility === 'hidden') return null;
    try { return el.animate(kf, { duration: 460, easing: springy ? SPR : EASE, ...o }); } catch { return null; }
  };
  const slideText = (el, t, dir = 1) => {                 // stary napis odpływa, nowy wpływa
    if (el.goal === t || (!el.goal && el.textContent === t)) return;
    const a = el.textContent && el.offsetWidth ? an(el, { opacity: [1, 0], translate: ['0 0', `0 ${-7 * dir}px`] }, { duration: 110, easing: 'ease-in', fill: 'forwards' }) : null;
    if (!a) { el.goal = ''; el.textContent = t; return; }
    el.goal = t;
    const done = () => { if (el.goal !== t) return; el.goal = ''; el.textContent = t; a.cancel(); an(el, { opacity: [0, 1], translate: [`0 ${10 * dir}px`, '0 0'] }, { duration: 380 }); };
    a.onfinish = done; setTimeout(done, 260);
  };
  const setNum = (el, t, live) => {                       // liczby dojeżdżają do nowej wartości
    if (el.last === t) return;
    const a = parseFloat(el.last), b = parseFloat(t), unit = t.replace(/^-?\d+/, ''); el.last = t; const me = el.run = {};
    if (live || !mv() || !el.offsetWidth || isNaN(a) || isNaN(b) || Math.abs(a - b) < 3) { if (isNaN(a) !== isNaN(b) && !live) slideText(el, t); else { el.goal = ''; el.textContent = t; } return; }
    const t0 = performance.now(), go = now => { if (el.run !== me) return; const k = clamp((now - t0) / 420, 0, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(a + (b - a) * e) + unit; if (k < 1) requestAnimationFrame(go); };
    el.goal = ''; requestAnimationFrame(go); setTimeout(() => { if (el.run === me) el.textContent = t; }, 520);
  };
  /* Jedno podświetlenie, które ślizga się między opcjami, zamiast gasnąć i zapalać się. */
  const glide = (box, sel, cls) => {
    let p = box.querySelector(':scope > .' + cls); if (!p) { p = h('i', { className: cls, ariaHidden: 'true' }); box.prepend(p); }
    const t = box.querySelector(sel); if (!t || !t.offsetWidth) { p.style.opacity = 0; p.dataset.at = ''; return; }
    let x = 0, y = 0; for (let e = t; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    const at = [x, y, t.offsetWidth, t.offsetHeight].join(); if (p.dataset.at === at) return;
    if (!p.dataset.at) { p.style.transition = 'none'; }
    Object.assign(p.style, { opacity: 1, width: t.offsetWidth + 'px', height: t.offsetHeight + 'px', translate: `${x}px ${y}px` });
    if (!p.dataset.at) { p.getBoundingClientRect(); p.style.transition = ''; }
    p.dataset.at = at;
  };
  const flip = (box, change) => {                         // elementy przesuwają się na nowe miejsca
    const was = new Map([...box.children].map(e => [e, [e.offsetLeft, e.offsetTop]])); change();
    for (const e of box.children) { if (e.classList.contains('zsp-ring')) continue; const o = was.get(e); if (!o) an(e, { opacity: [0, 1], scale: [.4, 1] }, { duration: 560 }); else if (o[0] !== e.offsetLeft || o[1] !== e.offsetTop) an(e, { translate: [`${o[0] - e.offsetLeft}px ${o[1] - e.offsetTop}px`, '0 0'] }, { duration: 480 }); }
  };
  const burst = el => {                                   // iskry przy polubieniu
    if (!mv()) return; const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (!b.width) return;
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * 6.283 + Math.random() * .4, d = 22 + Math.random() * 20, s = h('i', { className: 'zsp-spark' }); s.style.left = x + 'px'; s.style.top = y + 'px'; root.append(s);
      const r = an(s, { translate: ['-50% -50%', `calc(-50% + ${Math.cos(a) * d}px) calc(-50% + ${Math.sin(a) * d}px)`], scale: [1, 0], opacity: [1, 1, 0] }, { duration: 520 + Math.random() * 220, easing: 'cubic-bezier(.1, .8, .3, 1)' }); setTimeout(() => s.remove(), r ? 780 : 0);
    }
  };
  const poke = e => { if (!S.motion || !e) return; e.classList.remove('zsp-poke'); void e.getBoundingClientRect(); e.classList.add('zsp-poke'); clearTimeout(e.pk); e.pk = setTimeout(() => e.classList.remove('zsp-poke'), 900); };

  /* Ikony ustawień z ruchomymi częściami. „a”, „b”, „c” to kawałki, którymi steruje styl. */
  const GL = {
    bg: [['rect', { x: 3, y: 4.6, width: 18, height: 14.8, rx: 3.2 }], ['path', { d: 'M4.4 17.4l5-5.2 3.6 3.6 2.4-2.2 4.2 3.8' }], ['circle', { cx: 15.8, cy: 9.2, r: 1.7, fill: 'currentColor' }, 'a']],
    look: [['rect', { x: 3, y: 4.6, width: 18, height: 14.8, rx: 3.2 }], ['path', { d: 'M9 4.8v14.4' }], ['path', { d: 'M12.4 15.6h5.2' }, 'a']],
    glass: [['rect', { x: 3, y: 4, width: 18, height: 16, rx: 3.6, fill: 'currentColor', 'fill-opacity': .22 }, 'c'], ['path', { d: 'M7 9h10' }, 'a'], ['path', { d: 'M7 13h10' }, 'b'], ['path', { d: 'M7 17h6' }, 'a']],
    dim: [['circle', { cx: 12, cy: 12, r: 3.8 }], ['path', { d: 'M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6' }, 'a']],
    autoDim: [['circle', { cx: 12, cy: 12, r: 8 }], ['path', { d: 'M12 4a8 8 0 0 1 0 16z', fill: 'currentColor' }]],
    blur: [['path', { d: 'M12 3.6s6 6.4 6 10.8a6 6 0 0 1-12 0c0-4.4 6-10.8 6-10.8z' }, 'a']],
    snow: [['path', { d: I.flake }, 'a']],
    zoom: [['circle', { cx: 10.8, cy: 10.8, r: 6.6 }], ['path', { d: 'M15.8 15.8l4.7 4.7' }], ['path', { d: 'M10.8 8v5.6M8 10.8h5.6' }, 'a']],
    px: [['rect', { x: 3, y: 6, width: 18, height: 12, rx: 3 }], ['rect', { x: 5.6, y: 8.8, width: 5, height: 6.4, rx: 1.4, fill: 'currentColor' }, 'a']],
    py: [['rect', { x: 5, y: 3, width: 14, height: 18, rx: 3 }], ['rect', { x: 8, y: 5.6, width: 8, height: 4.4, rx: 1.4, fill: 'currentColor' }, 'a']],
    drift: [['path', { d: 'M3.5 17.5h17' }], ['path', { d: 'M4.5 15.6c1.8-3.6 4.4-1.2 6.4-3.4s5-2.4 8.6 3.4z', fill: 'currentColor' }, 'a']],
    stars: [['path', { d: 'M16 4l1.2 2.7 2.9.3-2.2 2 .6 2.9L16 10.4l-2.5 1.5.6-2.9-2.2-2 2.9-.3z', fill: 'currentColor' }], ['path', { d: 'M11 12.6L4.4 19.2M8.4 9.8l-3.6 3.6M14 15l-3.4 3.4' }, 'a']],
    vinyl: [['circle', { cx: 12, cy: 12, r: 8.6 }], ['circle', { cx: 12, cy: 12, r: 2 }], ['path', { d: 'M12 6.6a5.4 5.4 0 0 1 5.4 5.4M12 17.4A5.4 5.4 0 0 1 6.6 12' }]],
    accent: [['circle', { cx: 9.2, cy: 10, r: 4.8 }], ['circle', { cx: 14.8, cy: 10, r: 4.8 }], ['circle', { cx: 12, cy: 14.6, r: 4.8 }]],
    motion: [['path', { d: 'M2.8 12c2.4-7 5-7 7.4 0s5 7 7.4 0c1-2.8 2.2-4.4 3.6-4.7', pathLength: 100 }, 'a']],
    clock: [['circle', { cx: 12, cy: 12, r: 8.6 }], ['path', { d: 'M12 12V6.8' }, 'a'], ['path', { d: 'M12 12h3.4' }, 'b']],
    mini: [['rect', { x: 3, y: 6, width: 18, height: 12, rx: 3.6 }], ['path', { d: 'M8 14.6V9.4' }, 'a'], ['path', { d: 'M12 14.6V9.4' }, 'b'], ['path', { d: 'M16 14.6V9.4' }, 'c']],
    idle: [['path', { d: 'M7 3.6h10M7 20.4h10M8.2 3.6c0 4.4 7.6 5.2 7.6 8.4s-7.6 4-7.6 8.4M15.8 3.6c0 4.4-7.6 5.2-7.6 8.4s7.6 4 7.6 8.4' }]],
    rotate: [['rect', { x: 3.4, y: 8.6, width: 11.4, height: 9.6, rx: 2.4 }, 'a'], ['rect', { x: 9.2, y: 5.2, width: 11.4, height: 9.6, rx: 2.4 }, 'b']],
    fit: [['path', { d: 'M9 4.8H4.8V9M15 4.8h4.2V9M9 19.2H4.8V15M15 19.2h4.2V15' }, 'a'], ['rect', { x: 9, y: 9.4, width: 6, height: 5.2, rx: 1.2, fill: 'currentColor' }]],
  };
  const glyph = key => {
    const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'zsp-gl'); s.dataset.k = key;
    for (const [t, at, c] of GL[key] || []) { const e = document.createElementNS(ns, t); for (const k in at) e.setAttribute(k, at[k]); if (c) e.setAttribute('class', c); s.append(e); }
    return s;
  };

