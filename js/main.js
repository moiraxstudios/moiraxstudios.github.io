// MOIRAX STUDIOS — interacciones y pixel art generado en canvas
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     Utilidades de pixel art
     ========================================================= */
  const PAL = {
    k: "#0a0820", w: "#f4f1ff", s: "#c9bfff", c: "#3cf0ff", b: "#1f8fb8",
    p: "#ff4fa3", y: "#ffd23f", g: "#8cff5a", l: "#9d86ff", d: "#5a3fd6",
    m: "#2e2470", n: "#221a55", o: "#1a1446", r: "#c12f78",
  };
  // Matriz de Bayer 4x4 para el tramado (dithering) ordenado
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const dither = (x, y) => (BAYER[(x & 3) + ((y & 3) << 2)] + 0.5) / 16;
  const pick = (pal, v, x, y) => {
    const f = Math.max(0, Math.min(0.9999, v)) * (pal.length - 1);
    const i = Math.floor(f);
    return pal[Math.min(f - i > dither(x, y) ? i + 1 : i, pal.length - 1)];
  };
  const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  function mulberry32(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function paintRows(ctx, rows, ox = 0, oy = 0) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (PAL[ch]) { ctx.fillStyle = PAL[ch]; ctx.fillRect(ox + x, oy + y, 1, 1); }
    }));
  }
  function spriteCanvas(rows) {
    const c = canvasOf(Math.max(...rows.map((r) => r.length)), rows.length);
    paintRows(c.getContext("2d"), rows);
    return c;
  }
  // Las mitades se reflejan para sprites simétricos
  const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(""));

  /* =========================================================
     Sprites (originales)
     ========================================================= */
  const MOXI = mirror([
    "......ky",
    ".......k",
    ".kk....k",
    ".kpk.kkk",
    ".kllklll",
    ".kllllll",
    "klllllll",
    "klkkkkkk",
    "klkcwkkk",
    "klkcckkk",
    "klkkkkkk",
    "klplllll",
    ".kllllll",
    "..kkllll",
    "...kkkkk",
    "...kck..",
    "....y...",
    "....p...",
  ]);
  const MOXI_BLINK = MOXI.map((r, i) => (i === 8 ? "klkkkkkkkkkkkklk" : i === 9 ? "klkcckkkkkkccklk" : r));

  const SPRITES = {
    moxi: MOXI,
    monitor: [
      "kkkkkkkkkkkkkk",
      "kmmmmmmmmmmmmk",
      "kmkkkkkkkkkkmk",
      "kmkpkkkkkkkkmk",
      "kmkkpkccckkkmk",
      "kmkpkkkkkkkkmk",
      "kmkkkkyykgkkmk",
      "kmkkkkkkkkkkmk",
      "kmkkcccckkkkmk",
      "kmkkkkkkkkkkmk",
      "kmmmmmmmmmmmmk",
      "kkkkkkkkkkkkkk",
      ".....kmmk.....",
      "...kkkkkkkk...",
    ],
    pad: [
      "..kkkkkkkkkk..",
      ".kllllllllllk.",
      "kllklllllllplk",
      "klkkklllllylsk",
      "kllklllllllclk",
      "kllllllllllllk",
      "klllk....klllk",
      ".kkk......kkk.",
    ],
    chip: [
      "..k..kk..k..",
      ".kkkkkkkkkk.",
      "kkddddddddkk",
      ".kdccccccdk.",
      "kkdcwccwcdkk",
      ".kdccccccdk.",
      "kkdcwwwwcdkk",
      ".kdccccccdk.",
      "kkddddddddkk",
      ".kkkkkkkkkk.",
      "..k..kk..k..",
    ],
  };

  const moxiCanvases = [];
  document.querySelectorAll("[data-sprite]").forEach((slot) => {
    const rows = SPRITES[slot.dataset.sprite];
    if (!rows) return;
    const c = spriteCanvas(rows);
    c.className = "sprite";
    c.style.setProperty("--w", c.width);
    c.style.setProperty("--h", c.height);
    slot.append(c);
    if (slot.dataset.sprite === "moxi") moxiCanvases.push(c);
  });

  // Parpadeo de Moxi
  if (!reduceMotion && moxiCanvases.length) {
    const open = spriteCanvas(MOXI), shut = spriteCanvas(MOXI_BLINK);
    const show = (src) => moxiCanvases.forEach((c) => {
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(src, 0, 0);
    });
    setInterval(() => { show(shut); setTimeout(() => show(open), 160); }, 3200);
  }

  /* =========================================================
     Baldosas: suelo y fondo de estrellas → variables CSS
     ========================================================= */
  const GROUND = [
    "cccccccccccccccc",
    "bbbbbbbbbbbbbbbb",
    "kkkkkkkkkkkkkkkk",
    "mmmmmmmkmmmmmmmk",
    "moooooykmooooonk",
    "mooooonkmooooonk",
    "mooooonkmooooonk",
    "mnnnnnnkmnnnnnnk",
    "kkkkkkkkkkkkkkkk",
    "mmmkmmmmmmmkmmmm",
    "oonkmooooonkmooo",
    "oonkmoooopnkmooo",
    "oonkmooooonkmooo",
    "nnnkmnnnnnnkmnnn",
    "kkkkkkkkkkkkkkkk",
    "oooooooooooooooo",
  ];
  const root = document.documentElement.style;
  root.setProperty("--tile-ground", `url(${spriteCanvas(GROUND).toDataURL()})`);

  const starTile = canvasOf(96, 96);
  {
    const ctx = starTile.getContext("2d"), r = mulberry32(7);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = ["#2e2470", "#3d3290", "#5a4aa8", "#3cf0ff33"][Math.floor(r() * 4)];
      ctx.fillRect(Math.floor(r() * 96), Math.floor(r() * 96), 1, 1);
    }
  }
  root.setProperty("--tile-stars", `url(${starTile.toDataURL()})`);

  /* =========================================================
     Escena del hero: ciudad futurista con parallax
     ========================================================= */
  const scene = document.getElementById("scene");
  const hero = document.querySelector(".hero");
  const SKY = ["#0a0820", "#160f3a", "#261755", "#3d1d6e", "#5e2483", "#8f2e8f", "#d0418f", "#ff6f91"];
  const PLANET = ["#1a1446", "#2e2470", "#4a33b0", "#7a5cff", "#b3a1ff", "#e6deff"];
  const NEON = ["#ff4fa3", "#3cf0ff", "#8cff5a", "#ffd23f"];
  const ROAD = 7;
  let S = null; // estado de la escena

  function makeSky(W, H) {
    const c = canvasOf(W, H), ctx = c.getContext("2d");
    const img = ctx.createImageData(W, H), d = img.data, horizon = H * 0.85;
    const rgb = SKY.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    for (let y = 0; y < H; y++) {
      const f = Math.min(y / horizon, 1) * (SKY.length - 1), i = Math.floor(f), fr = f - i;
      for (let x = 0; x < W; x++) {
        const [r, g, b] = rgb[Math.min(fr > dither(x, y) ? i + 1 : i, SKY.length - 1)];
        const p = (y * W + x) * 4;
        d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function makePlanet(R) {
    const w = Math.ceil(R * 4.2), h = Math.ceil(R * 2.4), c = canvasOf(w, h), ctx = c.getContext("2d");
    const cx = w / 2, cy = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x - cx + 0.5, dy = y - cy + 0.5;
      const outer = (dx / (R * 2)) ** 2 + (dy / (R * 0.42)) ** 2;
      const inner = (dx / (R * 1.45)) ** 2 + (dy / (R * 0.3)) ** 2;
      const ring = outer <= 1 && inner > 1;
      const inPlanet = dx * dx + dy * dy <= R * R;
      let col = null;
      if (inPlanet && !(ring && dy > 0)) {
        const nx = dx / R, ny = dy / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let v = nx * -0.55 + ny * -0.6 + nz * 0.58;
        v = v * 0.75 + 0.2 + Math.sin(ny * 9 + nx * 2) * 0.06;
        col = pick(PLANET, v, x, y);
      } else if (ring) {
        col = pick(["#7a4a1c", "#c99a12", "#ffd23f", "#fff0b8"], 0.35 + outer * 0.5 + (dy > 0 ? 0.15 : -0.2), x, y);
      }
      if (col) { ctx.fillStyle = col; ctx.fillRect(x, y, 1, 1); }
    }
    return c;
  }

  function makeCity(lw, H, opt, seed) {
    const c = canvasOf(lw, H), ctx = c.getContext("2d"), r = mulberry32(seed), lights = [];
    let bx = 0;
    while (bx < lw) {
      const bw = opt.minW + Math.floor(r() * opt.varW);
      const bh = opt.minH + Math.floor(r() * (opt.maxH - opt.minH));
      const top = H - bh;
      ctx.fillStyle = opt.body;
      ctx.fillRect(bx, top, bw, bh);
      if (bw > 7 && r() < 0.45) ctx.fillRect(bx + 2, top - 2, bw - 4, 2); // azotea escalonada
      if (bw > 9 && r() < 0.25) ctx.fillRect(bx + 3, top - 5, bw - 6, 3);
      if (opt.rim) {
        ctx.fillStyle = opt.rim;
        ctx.fillRect(bx, top, 1, bh);
        ctx.fillRect(bx, top, bw, 1);
      }
      for (let wy = top + 3; wy < H - 2; wy += 3)
        for (let wx = bx + 2; wx < bx + bw - 1; wx += 2)
          if (r() < opt.winP) {
            ctx.fillStyle = opt.wins[Math.floor(r() * opt.wins.length)];
            ctx.fillRect(wx, wy, 1, r() < 0.3 ? 2 : 1);
          }
      if (r() < 0.35) { // antena con luz parpadeante
        const ax = bx + Math.floor(bw / 2), ah = 3 + Math.floor(r() * 6);
        ctx.fillStyle = opt.body;
        ctx.fillRect(ax, top - ah, 1, ah);
        lights.push({ x: ax, y: top - ah - 1, ph: Math.floor(r() * 30) });
      }
      if (opt.signs && bh > 16 && r() < 0.3) { // cartel de neón
        ctx.fillStyle = NEON[Math.floor(r() * NEON.length)];
        const sy = top + 4 + Math.floor(r() * (bh / 3));
        ctx.fillRect(bx + bw - 2, sy, 2, 6 + Math.floor(r() * 4));
      }
      bx += bw + Math.floor(r() * 2);
    }
    return { c, lights };
  }

  function buildScene() {
    const rect = hero.getBoundingClientRect();
    const PX = innerWidth < 700 ? 3 : 4;
    const W = Math.ceil(rect.width / PX), H = Math.ceil(rect.height / PX);
    scene.width = W; scene.height = H;
    scene.style.width = W * PX + "px";
    scene.style.height = H * PX + "px";
    const gy = H - ROAD, r = mulberry32(42);
    const R = Math.max(8, Math.round(Math.min(W, H) * 0.11));
    const lw = W + 160;
    S = {
      W, H, gy, t: 0,
      sky: makeSky(W, H),
      planet: makePlanet(R),
      px: Math.round(W * 0.72), py: Math.round(H * 0.12),
      far: makeCity(lw, gy, { body: "#2a1f5e", wins: ["#4a3a98", "#6a54d6", "#3d3290"], winP: 0.35, minW: 6, varW: 12, minH: Math.round(gy * 0.25), maxH: Math.round(gy * 0.58) }, 11),
      mid: makeCity(lw, gy, { body: "#1c1446", rim: "#33287a", wins: ["#7a5cff", "#c9bfff", "#3cf0ff"], winP: 0.2, minW: 5, varW: 10, minH: Math.round(gy * 0.15), maxH: Math.round(gy * 0.42), signs: true }, 23),
      near: makeCity(lw, gy, { body: "#0e0a26", rim: "#2a2066", wins: ["#3cf0ff", "#ffd23f", "#ff4fa3", "#f4f1ff"], winP: 0.18, minW: 6, varW: 12, minH: Math.round(gy * 0.08), maxH: Math.round(gy * 0.3), signs: true }, 37),
      stars: Array.from({ length: Math.round((W * H) / 90) }, () => ({
        x: Math.floor(r() * W), y: Math.floor(r() * gy * 0.7), ph: r() * 6.28,
        c: ["#f4f1ff", "#c9bfff", "#3cf0ff", "#ffd23f"][Math.floor(r() * 4)],
      })),
      cars: Array.from({ length: 7 }, () => {
        const dir = r() < 0.5 ? 1 : -1;
        return { x: r() * W, y: Math.floor(gy * (0.3 + r() * 0.4)), v: (0.25 + r() * 0.6) * dir, c: NEON[Math.floor(r() * NEON.length)] };
      }),
    };
  }

  function layer(ctx, L, speed) {
    const lw = L.c.width, off = Math.floor(S.t * speed) % lw;
    ctx.drawImage(L.c, -off, 0);
    ctx.drawImage(L.c, lw - off, 0);
    for (const l of L.lights) {
      if (Math.floor((S.t + l.ph) / 18) % 2) continue;
      const x = (((l.x - off) % lw) + lw) % lw;
      if (x < S.W) { ctx.fillStyle = "#ff4fa3"; ctx.fillRect(x, l.y, 1, 1); }
    }
  }

  function drawScene() {
    const ctx = scene.getContext("2d"), { W, H, gy, t } = S;
    ctx.drawImage(S.sky, 0, 0);
    for (const s of S.stars) {
      const tw = Math.sin(t * 0.06 + s.ph);
      if (tw < -0.6) continue;
      ctx.fillStyle = s.c;
      ctx.fillRect(s.x, s.y, 1, 1);
      if (tw > 0.97) { ctx.fillRect(s.x - 1, s.y, 3, 1); ctx.fillRect(s.x, s.y - 1, 1, 3); }
    }
    ctx.drawImage(S.planet, S.px - S.planet.width / 2, S.py);
    layer(ctx, S.far, 0.08);
    for (const car of S.cars) { // aerodeslizadores
      car.x += car.v;
      if (car.x > W + 8) car.x = -8;
      if (car.x < -8) car.x = W + 8;
      const x = Math.floor(car.x), f = car.v > 0;
      ctx.fillStyle = car.c; ctx.fillRect(x, car.y, 5, 1);
      ctx.fillStyle = "#c9bfff"; ctx.fillRect(x + 1, car.y - 1, 3, 1);
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(f ? x + 5 : x - 1, car.y, 1, 1);
      ctx.fillStyle = "#ff4fa3"; ctx.fillRect(f ? x - 1 : x + 5, car.y, 1, 1);
      if (t % 4 < 2) { ctx.fillStyle = car.c; ctx.fillRect(f ? x - 3 : x + 7, car.y, 1, 1); }
    }
    layer(ctx, S.mid, 0.2);
    layer(ctx, S.near, 0.45);
    // carretera
    ctx.fillStyle = "#0d0a24"; ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = "#3cf0ff"; ctx.fillRect(0, gy, W, 1);
    ctx.fillStyle = "#1f8fb8"; ctx.fillRect(0, gy + 1, W, 1);
    ctx.fillStyle = "#ffd23f";
    const shift = Math.floor(t * 0.9) % 10;
    for (let x = -shift; x < W; x += 10) ctx.fillRect(x, gy + 4, 5, 1);
  }

  let running = false, last = 0, visible = true;
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    if (now - last < 33) return; // ~30 fps, más "retro"
    last = now;
    S.t++;
    drawScene();
  }
  function setRunning(on) {
    if (reduceMotion || on === running) return;
    running = on;
    if (on) requestAnimationFrame(loop);
  }
  buildScene();
  drawScene();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; setRunning(visible && !document.hidden); }).observe(hero);
  document.addEventListener("visibilitychange", () => setRunning(visible && !document.hidden));
  let rz;
  addEventListener("resize", () => {
    clearTimeout(rz);
    rz = setTimeout(() => { buildScene(); drawScene(); }, 150);
  });

  /* =========================================================
     Portadas de los cartuchos
     ========================================================= */
  const ART = {
    nebula(ctx, w, h) {
      const pal = ["#0a0820", "#1a1446", "#3d1d6e", "#8f2e8f", "#ff4fa3", "#ffb0d5"];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const v = 0.5 + 0.25 * Math.sin(x * 0.09 + Math.sin(y * 0.13) * 2) + 0.2 * Math.cos(y * 0.11 - x * 0.05) - Math.abs(y - h * 0.45) / h;
        ctx.fillStyle = pick(pal, v, x, y); ctx.fillRect(x, y, 1, 1);
      }
      const r = mulberry32(3);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = r() < 0.7 ? "#f4f1ff" : "#3cf0ff"; ctx.fillRect(Math.floor(r() * w), Math.floor(r() * h), 1, 1); }
      // mini gráfica de barras
      [6, 10, 7, 14, 11, 18].forEach((bh, i) => {
        ctx.fillStyle = "#0a0820"; ctx.fillRect(8 + i * 5, h - 6 - bh - 1, 5, bh + 1);
        ctx.fillStyle = i === 5 ? "#8cff5a" : "#3cf0ff"; ctx.fillRect(9 + i * 5, h - 6 - bh, 3, bh);
      });
      ctx.fillStyle = "#f4f1ff"; ctx.fillRect(7, h - 6, 32, 1);
    },
    orbit(ctx, w, h) {
      ctx.fillStyle = "#0a0820"; ctx.fillRect(0, 0, w, h);
      const r = mulberry32(5);
      for (let i = 0; i < 50; i++) { ctx.fillStyle = ["#f4f1ff", "#c9bfff", "#ffd23f"][i % 3]; ctx.fillRect(Math.floor(r() * w), Math.floor(r() * h), 1, 1); }
      const cx = 56, cy = 30, R = 13;
      // órbita punteada
      for (let a = 0; a < 6.28; a += 0.09) {
        const x = Math.round(cx + Math.cos(a) * 34), y = Math.round(cy + Math.sin(a) * 14);
        if (Math.floor(a / 0.09) % 2) { ctx.fillStyle = "#2e2470"; ctx.fillRect(x, y, 1, 1); }
      }
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        if (x * x + y * y > R * R) continue;
        const nz = Math.sqrt(1 - (x * x + y * y) / (R * R));
        const v = (-x / R) * 0.5 + (-y / R) * 0.45 + nz * 0.6;
        ctx.fillStyle = pick(["#7a2a10", "#c94a1c", "#ff8a3d", "#ffd23f", "#fff0b8"], v * 0.8 + 0.15 + Math.sin(y * 0.9) * 0.08, cx + x, cy + y);
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
      // nave con estela
      const sx = 18, sy = 40;
      for (let i = 1; i < 6; i++) { ctx.fillStyle = i % 2 ? "#3cf0ff" : "#1f8fb8"; ctx.fillRect(sx - 2 - i * 2, sy + 1 + Math.floor(i / 2), 1, 1); }
      paintRows(ctx, [".w...", "wccw.", "wcccc", "wppw.", ".w..."], sx - 2, sy - 1);
    },
    core(ctx, w, h) {
      const hz = Math.floor(h * 0.55);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        ctx.fillStyle = y < hz ? pick(["#0a0820", "#1a1446", "#2e2470"], y / hz, x, y) : "#0a0820";
        ctx.fillRect(x, y, 1, 1);
      }
      // suelo en rejilla con perspectiva
      ctx.fillStyle = "#7a5cff";
      for (let i = 0; i < 7; i++) ctx.fillRect(0, hz + Math.round((i * i) * 0.55), w, 1);
      for (let i = -12; i <= 12; i++) for (let y = hz; y < h; y++) {
        const x = Math.round(w / 2 + i * 4 * (1 + (y - hz) * 0.18));
        if (x >= 0 && x < w) ctx.fillRect(x, y, 1, 1);
      }
      // halo y núcleo en rombo
      const cx = w / 2, cy = hz - 6;
      for (let y = -20; y <= 20; y++) for (let x = -30; x <= 30; x++) {
        const d = Math.abs(x) / 1.3 + Math.abs(y);
        if (d > 20) continue;
        if (d <= 9) ctx.fillStyle = pick(["#2a8a1c", "#4fcf2a", "#8cff5a", "#e2ffd4"], 1 - d / 9 + (x < 0 ? 0.15 : -0.1), cx + x, cy + y);
        else if (((cx + x) ^ (cy + y)) & 1 && d < 14) ctx.fillStyle = "#4fcf2a55";
        else continue;
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    },
  };
  document.querySelectorAll("canvas[data-art]").forEach((c) => ART[c.dataset.art]?.(c.getContext("2d"), c.width, c.height));

  /* =========================================================
     Navegación
     ========================================================= */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  /* =========================================================
     Texto rotativo del diálogo
     ========================================================= */
  const words = ["software", "videojuegos", "webs con estilo", "herramientas con IA", "cosas que molan"];
  const typed = document.getElementById("typed");
  let wi = 0, ci = words[0].length, deleting = true;
  function type() {
    typed.textContent = words[wi].slice(0, ci);
    if (deleting) {
      ci--;
      if (ci < 0) { deleting = false; wi = (wi + 1) % words.length; ci = 0; }
    } else {
      ci++;
      if (ci > words[wi].length) { deleting = true; return setTimeout(type, 1800); }
    }
    setTimeout(type, deleting ? 40 : 85);
  }
  if (!reduceMotion) setTimeout(type, 2400);

  /* =========================================================
     Moxi: pulsar para saludar
     ========================================================= */
  const mascot = document.querySelector(".mascot");
  const bubble = document.getElementById("bubble");
  const lines = [
    "¡MOXI usó DEPLOY! Funcionó a la primera.",
    "¡MOXI está listo para un nuevo proyecto!",
    "MOXI aprendió CSS nuevo. ¡Brilla!",
    "¡MOXI te saluda con la antena!",
    "MOXI encontró un bug… y se lo comió.",
  ];
  let li = 0, bt;
  mascot.addEventListener("click", () => {
    bubble.textContent = lines[li++ % lines.length];
    bubble.classList.remove("show");
    void bubble.offsetWidth;
    bubble.classList.add("show");
    if (!reduceMotion) {
      mascot.classList.remove("jump");
      void mascot.offsetWidth;
      mascot.classList.add("jump");
    }
    clearTimeout(bt);
    bt = setTimeout(() => bubble.classList.remove("show"), 2800);
  });
  mascot.addEventListener("animationend", (e) => { if (e.animationName === "jump") mascot.classList.remove("jump"); });

  /* =========================================================
     Aparición + contadores + barras
     ========================================================= */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal, .stats").forEach((el) => io.observe(el));

  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    const start = performance.now();
    (function step(now) {
      const p = Math.min((now - start) / 1600, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  });

  /* =========================================================
     Consola de doble pantalla
     ========================================================= */
  const log = document.getElementById("screen-log");
  const intro = [
    "> MOIRAX.SYS v4.0",
    "> cargando paleta.....OK",
    "> cargando sprites....OK",
    "> cargando píxeles....OK",
    "> ¡LISTO PARA CREAR!",
  ];
  let out = [];
  function render() { log.textContent = out.slice(-8).join("\n") + "\n> █"; }
  function typeLine(text, done) {
    if (reduceMotion) { out.push(text); render(); return done && done(); }
    let i = 0;
    out.push("");
    (function step() {
      out[out.length - 1] = text.slice(0, ++i);
      render();
      if (i < text.length) setTimeout(step, 22);
      else if (done) setTimeout(done, 180);
    })();
  }
  let booted = false;
  let busy = true; // bloquea los botones hasta que termine el arranque
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting || booted) return;
    booted = true;
    obs.disconnect();
    let n = 0;
    (function next() {
      if (n < intro.length) typeLine(intro[n++], next);
      else busy = false;
    })();
  }).observe(log);

  document.querySelectorAll(".touch-grid button").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      typeLine("> " + btn.dataset.msg, () => (busy = false));
    })
  );

  /* ---------- Correo montado en el navegador (evita robots de spam) ---------- */
  document.querySelectorAll(".js-mail").forEach((a) => {
    a.href = "mailto:" + a.dataset.u + "\u0040" + a.dataset.d;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
