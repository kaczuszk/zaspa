
  /* ═════════════ każde tło ma pasować ═════════════
     Obraz może mieć dowolny kształt i wielkość. Gdy kadrowanie ucięłoby za dużo albo
     obraz byłby zbyt rozciągnięty, pokazujemy go w całości, a boki płynnie przedłużamy. */
  const seen = new Map();
  let auto = { px: 50, py: 50 }, bgLum = .3;
  const analyse = (id, el, nw, nh) => {
    if (seen.has(id)) return seen.get(id);
    const w = 96, q = clamp(Math.round(96 * nh / nw), 12, 220), c = h('canvas', { width: w, height: q }), x = c.getContext('2d', { willReadFrequently: true });
    const a = { cols: new Float32Array(w), rows: new Float32Array(q), lum: .35 };
    try {
      x.drawImage(el, 0, 0, w, q); const d = x.getImageData(0, 0, w, q).data, L = new Float32Array(w * q); let mr = 0, mg = 0, mb = 0;
      for (let i = 0; i < w * q; i++) { const r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255; L[i] = .3 * r + .59 * g + .11 * b; mr += r; mg += g; mb += b; }
      mr /= w * q; mg /= w * q; mb /= w * q; let sum = 0; tone.set(el.src, [mr, mg, mb].map(v => Math.round(v * 120)).join(','));
      for (let y = 0; y < q; y++) for (let k = 0; k < w; k++) {
        const i = y * w + k, r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255;
        const edge = (k ? Math.abs(L[i] - L[i - 1]) : 0) + (y ? Math.abs(L[i] - L[i - w]) : 0), odd = Math.hypot(r - mr, g - mg, b - mb);
        const skin = r > .36 && r > g && g > b && r - g > .05 && r - g < .38 && r - b > .1 ? 1 : 0, v = edge * 1.2 + odd * .5 + skin * .55;
        a.cols[k] += v; a.rows[y] += v; sum += L[i];
      }
      const s = Float32Array.from(L).sort(); a.lum = .35 * sum / L.length + .65 * s[Math.floor(s.length * .92)];
    } catch {}
    seen.set(id, a); return a;
  };
  const bestPos = (prof, part, home) => {               // okno, w którym zostaje najwięcej treści
    const n = prof.length, m = Math.max(1, Math.round(n * part)), room = n - m; if (room < 1) return 50;
    const total = prof.reduce((x, y) => x + y, 0) || 1; let run = 0, best = -9, at = 0; for (let i = 0; i < m; i++) run += prof[i];
    for (let o = 0; o <= room; o++) { if (o) run += prof[o + m - 1] - prof[o - 1]; const sc = run / total - Math.abs(o / room - home) * .12; if (sc > best) { best = sc; at = o; } }
    return at / room * 100;
  };
  const tone = new Map();                                // przyciemniony średni kolor, uspokaja szerokie boki
  const mask = (e, v) => { e.style.webkitMaskImage = v; e.style.maskImage = v; };
  /* Boki powstają z rozciągniętych krawędzi obrazu, więc horyzont i kolory się zgadzają, a nic się nie powtarza. */
  const drawFill = (el, b) => {
    const k = 8, M = 70, cw = Math.ceil((W + 2 * M) / k), ch = Math.ceil((H + 2 * M) / k), x = fill.getContext('2d'); fill.width = cw; fill.height = ch;
    const nw = el.naturalWidth || el.videoWidth, nh = el.naturalHeight || el.videoHeight, ex = nw * .035, ey = nh * .035;
    const X = [0, (M + b.x) / k, (M + b.x + b.w) / k, cw], Y = [0, (M + b.y) / k, (M + b.y + b.h) / k, ch], sx = [[0, ex], [0, nw], [nw - ex, ex]], sy = [[0, ey], [0, nh], [nh - ey, ey]];
    // krawędź najpierw ściskamy do kilku pikseli, dzięki czemu nie zostają smugi
    const t = h('canvas', { width: 28, height: 28 }), tx = t.getContext('2d');
    try {
      for (const [i, j] of [[0, 0], [2, 0], [0, 2], [2, 2], [1, 0], [1, 2], [0, 1], [2, 1], [1, 1]]) {
        const dw = X[i + 1] - X[i], dh = Y[j + 1] - Y[j]; if (dw <= 0 || dh <= 0) continue;
        if (i === 1 && j === 1) { x.drawImage(el, X[1], Y[1], dw, dh); continue; }
        const far = dw * k > W * .2, n = far ? 9 : 28; tx.imageSmoothingQuality = 'high';
        tx.drawImage(el, sx[i][0], sy[j][0], sx[i][1], sy[j][1], 0, 0, 28, n);          // cały kafelek wypełniony, żeby wygładzanie nie łapało pustych pikseli
        const px = i === 1 ? [0, 28] : [12, 4], py = j === 1 ? [0, n] : [n * .4, n * .2]; x.drawImage(t, px[0], py[0], px[1], py[1], X[i] - .5, Y[j] - .5, dw + 1, dh + 1);
      }
      const avg = tone.get(el.src) || '20,24,44', big = Math.max(b.x, W - b.x - b.w) > W * .2;
      if (big) for (const [x0, x1] of [[X[1], 0], [X[2], cw]]) { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(${avg},0)`); g.addColorStop(.3, `rgba(${avg},.14)`); g.addColorStop(1, `rgba(${avg},.6)`); x.fillStyle = g; x.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), ch); }
      const dark = (x0, y0, x1, y1, gap) => { if (gap < 40) return; const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(5, 8, 20, ${clamp(gap / Math.max(W, H) * 1.7, .1, .62)})`); g.addColorStop(1, 'rgba(5, 8, 20, 0)'); x.fillStyle = g; x.fillRect(0, 0, cw, ch); };
      dark(0, 0, X[1], 0, b.x); dark(cw, 0, X[2], 0, W - b.x - b.w); dark(0, 0, 0, Y[1], b.y); dark(0, ch, 0, Y[2], H - b.y - b.h);
    } catch {}
    fill.style.filter = 'blur(38px)';
  };
  const setDim = lum => {
    bgLum = lum; const d = S.autoDim ? clamp(1 - .3 / Math.max(lum, .05), .24, .74) : S.dim / 100;
    root.style.setProperty('--zsp-dim', d.toFixed(3)); root.style.setProperty('--zsp-ndim', (S.autoDim ? clamp((lum - .5) * .5, .05, .28) : d * .22).toFixed(3));
    root.style.setProperty('--zsp-scrim', clamp((lum - .18) * 1.5, 0, 1).toFixed(3));
    if (S.autoDim) S.dim = Math.round(d * 100);
  };
  let fillT = 0;
  const ghost = () => {                                 // stara tapeta rozpływa się nad nową, bez czarnego mignięcia
    if (calm || !W || bgHost.querySelector('.zsp-ghost')) return;
    const g = h('div', { className: 'zsp-ghost' }), f = h('canvas', { width: fill.width, height: fill.height, className: 'zsp-fill' });
    if (fill.style.opacity === '1') { f.getContext('2d').drawImage(fill, 0, 0); f.style.filter = fill.style.filter; f.style.opacity = 1; g.append(f); }
    if (bgHost.dataset.mode === 'chata' && scene.width) { const c = h('canvas', { width: Math.ceil(W / 2), height: Math.ceil(H / 2) }), x = c.getContext('2d'); for (const l of [scene, glow]) x.drawImage(l, 0, 0, c.width, c.height); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; g.append(c); }
    else if (pic.getAttribute('src') && pic.complete) { const c = hold.cloneNode(false), i = pic.cloneNode(false); c.append(i); g.append(c); }
    else return;
    hold.after(g); requestAnimationFrame(() => requestAnimationFrame(() => { g.style.opacity = 0; })); setTimeout(() => g.remove(), 900);
  };
  const layoutBg = () => {
    const id = bgId(), m = bgHost.dataset.mode; clearInterval(fillT);
    fill.style.opacity = 0; mask(hold, 'none'); mask(pic, 'none'); mask(clip, 'none');
    if (m === 'chata') return setDim(.55);
    const el = bgHost.classList.contains('zsp-film') ? clip : pic, nw = el.naturalWidth || el.videoWidth, nh = el.naturalHeight || el.videoHeight;
    if (!nw || !nh || (el === pic && !pic.complete)) return;
    if (m === 'okladka') { Object.assign(pic.style, { left: '-90px', top: '-90px', width: W + 180 + 'px', height: H + 180 + 'px' }); pic.style.opacity = 1; return setDim(track.cover.startsWith('data:') ? analyse(track.cover, pic, nw, nh).lum : .5); }
    const a = analyse(id, el, nw, nh), f = S.frames[id] || {}, cov = Math.max(W / nw, H / nh), con = Math.min(W / nw, H / nh);
    const lost = 1 - con / cov, wide = nw / nh > W / H, whole = f.fit === 2 || (f.fit !== 1 && (lost > (wide ? .7 : .2) || cov > 2.6));
    const base = whole ? Math.min(con, Math.max(2.4, con * .75)) : cov, s = base * ((f.zoom || 100) / 100 + S.blur * .004), w = nw * s, q = nh * s;
    auto = { px: w > W + 1 ? bestPos(a.cols, W / w, .5) : 50, py: q > H + 1 ? bestPos(a.rows, H / q, .3) : 50 };
    const b = { w, h: q, x: (W - w) * (f.px ?? auto.px) / 100, y: (H - q) * (f.py ?? auto.py) / 100 };
    Object.assign(el.style, { left: b.x + 'px', top: b.y + 'px', width: w + 'px', height: q + 'px' });
    const gl = b.x > 1, gr = b.x + w < W - 1, gt = b.y > 1, gb = b.y + q < H - 1, F = Math.min(w * .14, 240), G = Math.min(q * .14, 180);
    if (gl || gr) mask(el, `linear-gradient(90deg, ${gl ? 'transparent' : '#000'} 0, #000 ${F}px, #000 calc(100% - ${F}px), ${gr ? 'transparent' : '#000'} 100%)`);
    if (gt || gb) mask(hold, `linear-gradient(${gt ? 'transparent' : '#000'} ${Math.max(0, b.y)}px, #000 ${Math.max(0, b.y) + G}px, #000 ${Math.min(H, b.y + q) - G}px, ${gb ? 'transparent' : '#000'} ${Math.min(H, b.y + q)}px)`);
    if (gl || gr || gt || gb) { drawFill(el, b); fill.style.opacity = 1; if (el === clip) fillT = setInterval(() => { if (!document.hidden) drawFill(el, b); }, 1500); }
    el.style.opacity = 1; setDim(a.lum);
    frameDraw.forEach(g => g());
  };
  pic.addEventListener('load', () => layoutBg());
  clip.addEventListener('loadeddata', () => layoutBg());

  /* Duże zdjęcia zmniejszamy przy dodawaniu, a plik, którego przeglądarka nie otworzy, odrzucamy od razu. */
  const prepare = async f => {
    const url = URL.createObjectURL(f);
    try {
      if (f.type.startsWith('video/')) {
        await new Promise((ok, no) => { const v = h('video', { className: 'zsp-video', muted: true, preload: 'metadata' }); v.onloadedmetadata = () => v.videoWidth ? ok() : no(); v.onerror = no; setTimeout(no, 15000); v.src = url; });
        return f;
      }
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.max(im.naturalWidth / 3840, im.naturalHeight / 2400);
      if (k <= 1 || /gif/.test(f.type)) return f;
      const c = h('canvas', { width: Math.round(im.naturalWidth / k), height: Math.round(im.naturalHeight / k) }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
      const o = await new Promise(ok => c.toBlob(ok, 'image/webp', .9)); return o ? new File([o], f.name, { type: o.type }) : f;
    } finally { URL.revokeObjectURL(url); }
  };
