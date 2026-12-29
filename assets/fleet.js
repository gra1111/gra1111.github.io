/* Small robots that drive around the projects section and a fixed wing drone that flies over it.
   Ground robots plan on a grid where every line of text and every image is a wall. */
(() => {
  "use strict";
  const TAU = Math.PI * 2, CELL = 8, SIDE = 90; /* SIDE: strip outside the page where robots come and go */
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = (a, b) => a + Math.random() * (b - a);

  /* greyscale technical drawings seen from above, looking right */
  const both = f => f(1) + f(-1);
  const E = 'stroke="#3d4751" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"';
  const SEAM = 'fill="none" stroke="#8d98a2" stroke-width=".7" stroke-linecap="round"';
  const DEFS = `<defs><linearGradient id="fa" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fdfdfd"/><stop offset="1" stop-color="#d5dbdf"/></linearGradient>
    <linearGradient id="fb" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c3cad0"/><stop offset="1" stop-color="#98a3ac"/></linearGradient>
    <linearGradient id="fc" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5c6772"/><stop offset="1" stop-color="#2d3741"/></linearGradient></defs>`;
  const tyre = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#fc)"/><path d="${Array.from({ length: Math.floor(w / 2.6) }, (_, i) => `M${x + 1.8 + i * 2.6} ${y + .8}v${h - 1.6}`).join("")}" stroke="#79858f" stroke-width=".6"/>`;
  const ART = {
    /* two wheels, deck and a spinning laser */
    round: `${both(s => tyre(-8, s * 17 - 3, 16, 6))}
      <path d="M-9-16H7l9 9V7l-9 9H-9l-7-8V-8z" fill="url(#fa)" ${E}/><path d="M-8-13H6l7 7V6l-7 7H-8l-5-6V-7z" ${SEAM}/>
      ${[[-9, -10], [-9, 10], [6, -10], [6, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.100" fill="#8d98a2"/>`).join("")}
      <rect x="11" y="-3.500" width="3.500" height="7" rx="1" fill="url(#fc)"/>
      <circle cx="-1.500" r="7.800" fill="url(#fb)" ${E}/><g class="lidar"><circle cx="-1.500" r="5.600" fill="url(#fc)"/><rect x=".5" y="-1.900" width="3.600" height="3.800" rx=".8" fill="#e9edef"/></g>`,
    /* four legs: hip, thigh and foot */
    legs: `${[[13, 1, "a"], [-13, -1, "a"], [13, -1, "b"], [-13, 1, "b"]].map(([x, s, c]) => `<g class="leg ${c}"><path d="M${x} ${s * 11}h-7" stroke="#2d3741" stroke-width="4.200" stroke-linecap="round"/><circle cx="${x - 7}" cy="${s * 11}" r="1.500" fill="#98a3ac"/></g><rect x="${x - 4}" y="${s * 9.500 - 3}" width="8" height="6" rx="2.400" fill="url(#fb)" ${E}/>`).join("")}
      <path d="M-18-6q0-2 2-2H16q3 0 3 3V5q0 3-3 3H-16q-2 0-2-2z" fill="url(#fa)" ${E}/><path d="M-9-8V8M9-8V8M-6-5H6M-6 5H6" ${SEAM}/>
      <rect x="-5" y="-3" width="10" height="6" rx="1.500" fill="url(#fc)"/><path d="M-15-3v6M-12.500-3v6" ${SEAM}/>
      <path d="M19-5.500h4q3 0 3 3v5q0 3-3 3h-4z" fill="url(#fc)"/><circle cx="23.300" cy="-2.300" r="1" fill="#e9edef"/><circle cx="23.300" cy="2.300" r="1" fill="#e9edef"/>`,
    /* high wing, tail plane, ailerons */
    plane: `<path d="M-37-1.800L-39-15q0-1.600 1.600-1.600h4.200q1.400 0 2 1.400L-28-2v4l-3.200 13.200q-.6 1.400-2 1.400h-4.200Q-39 16.600-39 15l2-13.200z" fill="url(#fa)" ${E}/><path d="M-35.500-15.500L-34.500-2.500M-35.500 15.500L-34.500 2.500" ${SEAM}/>
      <path d="M27 0c0-3.600-4.500-5.800-11-5.800H2L-36-2v4L2 5.800h14C22.500 5.800 27 3.600 27 0z" fill="url(#fa)" ${E}/>
      <path d="M11 0V-8L6.500-50q-.4-3-3.500-3H-2.500q-2.300 0-2.200 2.400L-3.500 0l-1.200 50.600Q-4.800 53-2.500 53H3q3.100 0 3.500-3L11 8z" fill="url(#fa)" ${E}/>
      <path d="M4.200-49L8-8V8L4.200 49" ${SEAM}/><path d="M-4.500-47H-.5V-20H-3.900M-4.500 47H-.5V20H-3.900" ${SEAM}/>
      <path d="M-4.600-51.500Q-4.600-53-2.500-53H3q2.900 0 3.400 2.600l.3 2.900H-4.600zM-4.600 51.500Q-4.600 53-2.500 53H3q2.900 0 3.400-2.600l.3-2.900H-4.600z" fill="url(#fb)"/>
      <path d="M13-3h4.500q3.200.8 3.200 3t-3.200 3H13q-1.500-3 0-6z" fill="url(#fc)"/><path d="M-6-2.500h-14M-6 2.500h-14" ${SEAM}/>
      <ellipse class="prop" cx="28" rx="1" ry="10" fill="#3d4751" opacity=".55"/><circle cx="27.500" r="1.800" fill="url(#fc)"/>`,
  };

  const page = document.body, small = () => innerWidth < 760;
  const layer = name => { const d = document.createElement("div"); d.className = "fleet " + name; d.setAttribute("aria-hidden", "true"); page.append(d); return d; };
  const ground = layer("ground"), air = layer("air");
  const svg = k => `<svg viewBox="-60 -60 120 120" width="120" height="120">${DEFS}${ART[k]}</svg>`;
  const GAP = () => small() ? 26 : 34; /* robots never get closer than this, centre to centre */

  /* map: 0 free, 1 wall. Column 0 starts SIDE px to the left of the page */
  let W = 0, H = 0, gw = 0, gh = 0, wall, rects = [], titles = [];
  let Y0 = 0, Y1 = 0; /* the projects section: nobody leaves it, and the laser knows nothing about its limits */
  const tall = () => Math.min(innerHeight, Y1 - Y0), view = () => Math.max(Y0, Math.min(Y1 - tall(), scrollY)); /* the window, kept inside the section */
  const id = (x, y) => Math.min(gh - 1, Math.max(0, y / CELL | 0)) * gw + Math.min(gw - 1, Math.max(0, (x + SIDE) / CELL | 0));
  const px = i => (i % gw + .5) * CELL - SIDE, py = i => ((i / gw | 0) + .5) * CELL;
  function survey() {
    W = document.documentElement.clientWidth; H = document.querySelector(".page").offsetHeight;
    ground.style.height = air.style.height = H + "px";
    gw = Math.ceil((W + SIDE * 2) / CELL); gh = Math.ceil(H / CELL); wall = new Uint8Array(gw * gh);
    const pad = small() ? 9 : 14, top = scrollY; rects = [];
    { const q = document.querySelector("#projects").getBoundingClientRect(); Y0 = q.top + top + 24; Y1 = q.bottom + top - 24; }
    const block = (q, seen = true) => {
      if (!q.width || !q.height) return;
      if (seen) rects.push([q.left, q.top + top, q.right, q.bottom + top]); /* what the laser hits */
      const x0 = Math.max(0, Math.floor((q.left - pad + SIDE) / CELL)), x1 = Math.min(gw - 1, Math.floor((q.right + pad + SIDE) / CELL));
      const y0 = Math.max(0, Math.floor((q.top + top - pad) / CELL)), y1 = Math.min(gh - 1, Math.floor((q.bottom + top + pad) / CELL));
      for (let y = y0; y <= y1; y++) wall.fill(1, y * gw + x0, y * gw + x1 + 1);
    };
    const walk = document.createTreeWalker(document.querySelector(".page"), NodeFilter.SHOW_TEXT), r = document.createRange();
    while (walk.nextNode()) if (walk.currentNode.data.trim() && !walk.currentNode.parentElement.closest("header, .side")) { r.selectNodeContents(walk.currentNode); [...r.getClientRects()].forEach(b => block(b)); }
    /* sticky titles slide down their section with the reader: robots keep out of the whole strip, the laser sees the title where it is now */
    titles = [];
    document.querySelectorAll(".side").forEach(e => {
      r.selectNodeContents(e); const q = r.getBoundingClientRect(), c = getComputedStyle(e);
      if (c.position !== "sticky") { [...r.getClientRects()].forEach(b => block(b)); return; }
      const f = e.parentElement, z = f.getBoundingClientRect(), g = getComputedStyle(f), t = z.top + parseFloat(g.paddingTop) + parseFloat(g.borderTopWidth), b = z.bottom - parseFloat(g.paddingBottom) - parseFloat(g.borderBottomWidth);
      block({ left: q.left, right: q.right, top: t, bottom: b, width: q.width, height: b - t }, false);
      titles.push({ x0: q.left, x1: q.right, h: q.height, stick: parseFloat(c.top), y0: t + top, y1: b + top - q.height });
    });
    document.querySelectorAll(".page img:not(.scene img), .page figure, main .btn, summary").forEach(e => block(e.getBoundingClientRect()));
  }

  /* a few loose obstacles in the empty areas */
  let blocks = [];
  function scatter() {
    blocks.forEach(b => b.remove()); blocks = [];
    const spots = [[60, W - 60, Y1 - 110, Y1 - 30], [60, W - 60, Y0 + 40, Y1 - 160]];
    spots.forEach(([a, b, c, d], n) => { for (let k = 0; k < (small() ? 1 : 2); k++) {
      const i = d > c ? free(a, b, c, d) : -1; if (i < 0 || bots.some(o => Math.hypot(o.x - px(i), o.y - py(i)) < 60)) continue;
      const e = document.createElement("b"), x = px(i), y = py(i), s = small() ? 7 : 9, m = s / 2 + (small() ? 9 : 14);
      if ((n + k) % 2) e.style.borderRadius = "50%";
      e.style.left = x - s / 2 + "px"; e.style.top = y - s / 2 + "px"; e.style.width = e.style.height = s + "px"; ground.append(e); blocks.push(e); rects.push([x - s / 2, y - s / 2, x + s / 2, y + s / 2]);
      for (let v = y - m; v <= y + m; v += CELL) for (let u = x - m; u <= x + m; u += CELL) wall[id(u, v)] = 1;
    } });
  }

  /* breadth of A*: 8 neighbours, prefers a little distance from walls */
  function route(s, g, others) {
    const shut = new Uint8Array(gw * gh), R = GAP() + 12;
    for (const o of others) for (let y = o.y - R; y <= o.y + R; y += CELL) for (let x = o.x - R; x <= o.x + R; x += CELL)
      if (x > -SIDE && x < W + SIDE && y > 0 && y < H && Math.hypot(x - o.x, y - o.y) < R) shut[id(x, y)] = 1;
    const busy = i => shut[i], done = new Uint8Array(gw * gh);
    if (wall[g] || busy(g)) return null;
    const lo = Math.max(Y0, Math.min(view(), py(s), py(g)) - 200) / CELL, hi = Math.min(Y1, Math.max(view() + tall(), py(s), py(g)) + 200) / CELL - 1;
    const cost = new Float32Array(gw * gh).fill(Infinity), prev = new Int32Array(gw * gh).fill(-1), Q = [[0, s]];
    const gx = g % gw, gy = g / gw | 0, est = i => Math.hypot(i % gw - gx, (i / gw | 0) - gy);
    const push = e => { let k = Q.push(e) - 1; while (k) { const p = k - 1 >> 1; if (Q[p][0] <= e[0]) break; Q[k] = Q[p]; k = p; } Q[k] = e; };
    const pop = () => { const t = Q[0], e = Q.pop(), n = Q.length; if (n) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && Q[c + 1][0] < Q[c][0]) c++; if (Q[c][0] >= e[0]) break; Q[k] = Q[c]; k = c; } Q[k] = e; } return t; };
    cost[s] = 0;
    let budget = 60000;
    while (Q.length && budget--) {
      const i = pop()[1]; if (i === g) break; if (done[i]) continue; done[i] = 1;
      const x = i % gw, y = i / gw | 0;
      for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
        if (!a && !b || x + a < 0 || x + a >= gw || y + b < lo || y + b > hi) continue;
        const n = i + b * gw + a; if (wall[n] && !wall[i] || busy(n) && !busy(i)) continue;
        const c = cost[i] + (a && b ? 1.414 : 1);
        if (c < cost[n]) { cost[n] = c; prev[n] = i; push([c + est(n), n]); }
      }
    }
    if (prev[g] < 0) return null;
    let p = []; for (let i = g; i >= 0; i = prev[i]) p.unshift([px(i), py(i)]);
    for (let k = 0; k < 10; k++) for (let i = 1; i < p.length - 1; i++) {
      const x = (p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4, y = (p[i - 1][1] + p[i][1] * 2 + p[i + 1][1]) / 4;
      if (!wall[id(x, y)]) p[i] = [x, y];
    }
    return p;
  }
  const free = (x0, x1, y0, y1) => { for (let k = 0; k < 60; k++) { const i = id(rnd(x0, x1), rnd(y0, y1)); if (!wall[i]) return i; } return -1; };
  const far = (o, m) => o.y < Math.max(view() - m, Y0 - 60) || o.y > Math.min(view() + tall() + m, Y1 + 60);

  class Ground {
    constructor(kind, speed) {
      this.el = document.createElement("div"); this.el.innerHTML = svg(kind); ground.append(this.el);
      this.speed = speed; this.wait = 0; this.path = null; this.v = 0;
      this.beam = document.createElementNS("http://www.w3.org/2000/svg", "svg"); this.beam.setAttribute("class", "beam"); this.beam.setAttribute("width", 240); this.beam.setAttribute("height", 240); this.beam.setAttribute("viewBox", "-120 -120 240 240");
      this.beam.innerHTML = "<path/><path class='hit'/>"; ground.prepend(this.beam);
    }
    /* laser: rays stop at the first text line, obstacle or robot */
    scan() {
      this.beam.style.transform = `translate(${this.x - 120}px,${this.y - 120}px)`;
      const now = performance.now(); if (now - (this.seen || -1e3) < 80) return; this.seen = now - rnd(0, 16); /* robots take turns, not all in the same frame */
      const R = small() ? 48 : 78, { x, y } = this, near = rects.filter(q => q[0] < x + R && q[2] > x - R && q[1] < y + R && q[3] > y - R);
      for (const t of titles) { const v = Math.max(t.y0, Math.min(t.y1, scrollY + t.stick)); near.push([t.x0, v, t.x1, v + t.h]); }
      for (const o of this.others()) near.push([o.x - 8, o.y - 8, o.x + 8, o.y + 8]);
      let rays = "", hits = "";
      for (let i = 0; i < 28; i++) {
        const a = this.a + i / 28 * TAU, dx = Math.cos(a) || 1e-6, dy = Math.sin(a) || 1e-6; let z = R;
        for (const q of near) {
          const l = (q[0] - x) / dx, r = (q[2] - x) / dx, t = (q[1] - y) / dy, b = (q[3] - y) / dy;
          const s = Math.max(Math.min(l, r), Math.min(t, b)), e = Math.min(Math.max(l, r), Math.max(t, b));
          if (s > 0 && s <= e && s < z) z = s;
        }
        const u = (dx * z).toFixed(1), v = (dy * z).toFixed(1); rays += `M${(dx * 10).toFixed(1)} ${(dy * 10).toFixed(1)}L${u} ${v}`; if (z < R) hits += `M${u} ${v}h0`;
      }
      this.beam.children[0].setAttribute("d", rays); this.beam.children[1].setAttribute("d", hits);
    }
    /* wait just outside the page, level with what the visitor is reading */
    enter() {
      const left = Math.random() < .5; this.x = left ? -60 : W + 60; this.y = view() + rnd(.1, .9) * tall();
      this.a = left ? 0 : Math.PI; this.path = null; this.wait = rnd(0, 1.5); this.k = 0;
      for (let t = 0; t < 30 && this.close(this.x, this.y); t++) this.y = view() + rnd(.05, .95) * tall();
      if (this.close(this.x, this.y)) this.x += (left ? -1 : 1) * GAP() * (1 + bots.indexOf(this));
    }
    others() { return bots.filter(o => o !== this && o.x !== undefined); }
    close(x, y) { return this.others().some(o => Math.hypot(o.x - x, o.y - y) < GAP()); }
    place() { let i, t = 0; do i = free(20, W - 20, view() + 80, view() + tall() - 30); while (i >= 0 && this.close(px(i), py(i)) && ++t < 40); if (i < 0 || t > 39) return this.enter(); this.x = px(i); this.y = py(i); this.a = rnd(0, TAU); this.path = null; this.k = 0; }
    send(g) { const p = g >= 0 && route(id(this.x, this.y), g, this.others()); if (p) { this.goal = g; this.path = p; this.k = 0; this.stuck = 0; } return !!p; }
    step(dt) {
      if (far(this, innerHeight * .6)) this.enter();
      if (this.wait > 0) { this.wait -= dt; this.v = 0; return; }
      if (!this.path) { this.send(free(20, W - 20, view() + 60, view() + tall() - 20)); if (!this.path) this.wait = 1; return; }
      const P = this.path; while (this.k < P.length - 1 && Math.hypot(P[this.k][0] - this.x, P[this.k][1] - this.y) < 10) this.k++;
      const [tx, ty] = P[this.k], d = Math.hypot(tx - this.x, ty - this.y);
      if (this.k === P.length - 1 && d < 5) { this.path = null; this.wait = rnd(.8, 3.5); this.called = false; return; }
      const e = wrap(Math.atan2(ty - this.y, tx - this.x) - this.a);
      this.a += Math.max(-3.2 * dt, Math.min(3.2 * dt, e));
      let want = Math.abs(e) > .9 ? 0 : this.speed * Math.cos(e) * (this.called ? 1.7 : 1);
      /* somebody ahead: plan again around them */
      this.look = (this.look || 0) - dt;
      const ahead = this.others().some(o => Math.hypot(o.x - this.x, o.y - this.y) < GAP() * 2.4 && Math.abs(wrap(Math.atan2(o.y - this.y, o.x - this.x) - this.a)) < 1);
      if (ahead) { want *= .6; if (this.look < 0) { this.look = .7; if (!this.send(this.goal)) this.path = null; } }
      this.v += (want - this.v) * Math.min(1, dt * 6);
      const nx = this.x + Math.cos(this.a) * this.v * dt, ny = this.y + Math.sin(this.a) * this.v * dt;
      /* last word: a step that would touch another robot is not taken */
      if (this.others().some(o => { const d = Math.hypot(o.x - nx, o.y - ny); return d < GAP() && d < Math.hypot(o.x - this.x, o.y - this.y); })) { this.v = 0; this.stuck += dt; if (this.stuck > .5) { this.stuck = 0; this.path = null; } return; }
      this.x = nx; this.y = ny;
    }
    draw() { const k = small() ? .4 : .48; this.el.style.transform = `translate(${this.x - 60}px,${this.y - 60}px) rotate(${this.a}rad) scale(${k})`; this.el.classList.toggle("go", this.v > 4); this.scan(); }
  }

  /* one leg of the flight: a gentle curve that starts where the last one ends. It fades in and out, never pops */
  class Leg {
    constructor(from) {
      const wide = small() ? 60 : 150, reach = small() ? 180 : Math.min(W * .3, 420); let best = null;
      const curve = (x1, y1, x2, y2, tx, ty, N) => {
        const P = []; let s = 0, r = 1e9, out = 0;
        for (let i = 0; i <= N; i++) {
          const t = i / N, u = 1 - t, x = u * u * u * from.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * tx, y = u * u * u * from.y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ty;
          const q = P[i - 1], l = q ? Math.hypot(x - q.x, y - q.y) : 0, a = q ? Math.atan2(y - q.y, x - q.x) : from.a;
          out = Math.max(out, Y0 + 30 - y, y - Y1 + 30); s += l; if (q && i > 1) r = Math.min(r, l / (Math.abs(wrap(a - q.a)) + 1e-6)); P.push({ x, y, a, s });
        }
        return { P, r: out > 0 ? r / (10 + out) : r }; /* a curve that leaves the section is the last choice */
      };
      /* many quick tries, keep the gentlest; the target is inside the window and leaves room to turn afterwards */
      for (let n = 0; n < 400 && !(best && best.r > wide); n++) {
        const tx = rnd(.08, .92) * W, ty = view() + rnd(.16, .9) * tall(), d = Math.hypot(tx - from.x, ty - from.y);
        if (d < reach) continue;
        const b = Math.atan2(ty - from.y, tx - from.x) + rnd(-1.6, 1.6), c = d * rnd(.35, .9), e = d * rnd(.35, .7);
        const K = [from.x + Math.cos(from.a) * c, from.y + Math.sin(from.a) * c, tx - Math.cos(b) * e, ty - Math.sin(b) * e, tx, ty];
        let { r } = curve(...K, 30);
        const ex = tx + Math.cos(b) * wide * 1.4, ey = ty + Math.sin(b) * wide * 1.4;
        if (ex < 0 || ex > W || ey < view() || ey > view() + tall()) r *= .5;
        if (!best || r > best.r) best = { r, K };
      }
      if (best) best.P = curve(...best.K, 240).P;
      this.P = best ? best.P : [0, 1].map(i => ({ x: from.x + Math.cos(from.a) * reach * i, y: from.y + Math.sin(from.a) * reach * i, a: from.a, s: reach * i }));
      this.end = this.P[this.P.length - 1]; this.i = 1; this.drawn = -99;
      const xs = this.P.map(p => p.x), ys = this.P.map(p => p.y), x0 = Math.min(...xs) - 12, y0 = Math.min(...ys) - 12, w = Math.max(...xs) + 12 - x0, h = Math.max(...ys) + 12 - y0, m = small() ? 3 : 4;
      const e = this.el = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("class", "plan"); e.setAttribute("viewBox", `${x0} ${y0} ${w} ${h}`);
      e.style.cssText = `left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
      e.innerHTML = `<path/><path class="x" d="M${this.end.x - m} ${this.end.y - m}l${m * 2} ${m * 2}m0 ${-m * 2}l${-m * 2} ${m * 2}"/>`;
      air.prepend(e); this.trim(0); getComputedStyle(e).opacity; e.classList.add("on"); /* reading it first makes the fade start from zero */
    }
    /* drawn from the target backwards, so that the dashes stay still while the drone eats them */
    trim(s) {
      if (s - this.drawn < 3) return; this.drawn = s; let d = "";
      for (let i = this.P.length - 1; i >= 0 && this.P[i].s >= s; i--) d += (d ? "L" : "M") + this.P[i].x.toFixed(1) + " " + this.P[i].y.toFixed(1);
      this.el.children[0].setAttribute("d", d);
    }
    at(s) {
      while (this.i < this.P.length - 1 && this.P[this.i].s < s) this.i++;
      const p = this.P[this.i - 1], q = this.P[this.i], t = (s - p.s) / (q.s - p.s || 1);
      return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, a: p.a + wrap(q.a - p.a) * t };
    }
    drop() { this.el.classList.remove("on"); setTimeout(() => this.el.remove(), 2600); }
  }

  class Drone {
    constructor(kind, speed) {
      this.shadow = document.createElement("div"); this.shadow.className = "shadow"; this.shadow.innerHTML = svg(kind); air.append(this.shadow);
      this.el = document.createElement("div"); this.el.innerHTML = svg(kind); air.append(this.el);
      this.speed = speed;
    }
    start() { if (this.leg) this.leg.drop(); if (this.next) this.next.drop(); this.leg = new Leg(this); this.next = null; this.s = 0; }
    enter() { const left = Math.random() < .5; this.x = left ? -50 : W + 50; this.y = view() + rnd(.25, .75) * tall(); this.a = left ? 0 : Math.PI; this.start(); }
    place() { this.x = rnd(.7, .92) * W; this.y = view() + rnd(.35, .5) * tall(); this.a = rnd(2.8, 3.5); this.start(); }
    step(dt) {
      if (far(this, innerHeight * .4)) this.enter(); /* only once it is well out of sight */
      this.s += this.speed * dt;
      const end = this.leg.end;
      if (!this.next && end.s - this.s < this.speed * 5) this.next = new Leg(end);
      if (this.s >= end.s) { this.s -= end.s; this.leg.drop(); this.leg = this.next; this.next = null; }
      Object.assign(this, this.leg.at(this.s));
    }
    draw() {
      const k = small() ? .4 : .5, t = `rotate(${this.a}rad) scale(${k})`;
      this.el.style.transform = `translate(${this.x - 60}px,${this.y - 60}px) ${t}`;
      this.shadow.style.transform = `translate(${this.x - 60 + 8}px,${this.y - 60 + 14}px) ${t}`;
      this.leg.trim(this.s);
    }
  }

  const button = document.querySelector("[data-fleet]");
  let bots = [], drones = [], on = false, last = 0;
  const all = () => [...bots, ...drones];
  function frame(t) {
    if (!on) return;
    const dt = Math.min((t - last) / 1000, .05); last = t;
    bots.forEach(b => b.step(dt)); drones.forEach(d => d.step(dt)); all().forEach(o => o.draw());
    requestAnimationFrame(frame);
  }
  function run(v) {
    if (on === v) return; on = v; [ground, air].forEach(l => l.classList.toggle("still", !v));
    button.textContent = v ? button.dataset.stop : button.dataset.start;
    if (v) requestAnimationFrame(t => { last = t; frame(t); });
  }
  document.fonts.ready.then(() => {
    survey(); scatter();
    bots = [["round", 34], ["legs", 42], ["round", 30]].map(b => new Ground(...b));
    drones = [new Drone("plane", small() ? 30 : 42)];
    bots.forEach(b => b.place()); drones.forEach(d => d.place()); all().forEach(o => o.draw());
    button.hidden = false; button.textContent = button.dataset.start;
    [ground, air].forEach(l => l.classList.add("still"));
    if (!calm.matches) run(true);
    button.addEventListener("click", () => run(!on));
    let wait; new ResizeObserver(() => { if (W === document.documentElement.clientWidth && H === document.querySelector(".page").offsetHeight) return; clearTimeout(wait); wait = setTimeout(() => { survey(); scatter(); bots.forEach(b => { b.path = null; if (b.x > W + 60) b.enter(); }); }, 250); }).observe(document.querySelector(".page"));
    page.addEventListener("click", e => {
      if (!on || e.target.closest("a, button, video, figure") || String(getSelection())) return;
      const y = e.clientY + scrollY, g = id(e.clientX, y);
      if (wall[g] || y < Y0 || y > Y1) return;
      const b = bots.filter(o => !far(o, 0)).sort((p, q) => Math.hypot(p.x - e.clientX, p.y - y) - Math.hypot(q.x - e.clientX, q.y - y))[0];
      if (b && b.send(g)) {
        b.wait = 0; b.called = true;
        const m = document.createElement("i"); m.style.cssText = `left:${px(g)}px;top:${py(g)}px`; ground.append(m); setTimeout(() => m.remove(), 1400);
      }
    });
  });

  /* silent loop: plays in view, stops when the visitor says so */
  document.querySelectorAll("figure video").forEach(v => {
    const b = v.parentElement.querySelector(".pause"); let off = calm.matches;
    const label = () => { b.textContent = v.paused ? b.dataset.play : b.dataset.pause; };
    v.addEventListener("play", label); v.addEventListener("pause", label);
    b.addEventListener("click", () => { off = !v.paused; off ? v.pause() : v.play(); });
    new IntersectionObserver(e => { e[0].isIntersecting && !off ? v.play().catch(() => {}) : v.pause(); }, { threshold: .25 }).observe(v);
  });
})();
