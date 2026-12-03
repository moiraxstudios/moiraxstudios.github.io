// MOIRAX STUDIOS — escena de tormenta, ilustraciones e interacciones
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;

  function mulberry32(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

  /* =========================================================
     Grano de película (textura generada, sin imágenes externas)
     ========================================================= */
  {
    const g = canvasOf(160, 160), ctx = g.getContext("2d"), img = ctx.createImageData(160, 160);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    document.documentElement.style.setProperty("--grain", `url(${g.toDataURL()})`);
  }

  /* =========================================================
     Piezas de la tormenta
     ========================================================= */
  function cloudLayer(w, h, opt, seed) {
    const c = canvasOf(w, h), ctx = c.getContext("2d"), r = mulberry32(seed);
    for (let i = 0; i < opt.count; i++) {
      const x = r() * w, y = h * (opt.top + r() * (opt.bottom - opt.top));
      const rad = (opt.size * (0.5 + r())) * h;
      // se repite en los bordes para que la capa sea continua al desplazarse
      for (const dx of [-w, 0, w]) {
        const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, rad);
        g.addColorStop(0, opt.color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(x + dx, y, rad * 1.8, rad, 0, 0, TAU); ctx.fill();
        if (opt.rim) { // borde iluminado por arriba
          const gr = ctx.createRadialGradient(x + dx, y - rad * 0.45, 0, x + dx, y - rad * 0.45, rad * 0.8);
          gr.addColorStop(0, opt.rim);
          gr.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.ellipse(x + dx, y - rad * 0.45, rad * 1.4, rad * 0.6, 0, 0, TAU); ctx.fill();
        }
      }
    }
    return c;
  }

  function ridge(w, base, amp, rough, seed) {
    const r = mulberry32(seed), n = 128, pts = new Array(n + 1);
    pts[0] = r(); pts[n] = r();
    (function split(a, b, d) {
      if (b - a < 2) return;
      const m = (a + b) >> 1;
      pts[m] = (pts[a] + pts[b]) / 2 + (r() - 0.5) * d;
      split(a, m, d * rough); split(m, b, d * rough);
    })(0, n, 1);
    return pts.map((v, i) => [(i / n) * w, base - v * amp]);
  }

  function buildLand(W, H, S) {
    const c = canvasOf(W, H), ctx = c.getContext("2d");
    const layers = [
      { base: 0.66, amp: 0.2, rough: 0.55, col: "#283241", fog: "rgba(58,70,88,.55)", seed: 3 },
      { base: 0.76, amp: 0.2, rough: 0.6, col: "#161b24", fog: "rgba(28,34,46,.6)", seed: 8, keep: true },
      { base: 0.9, amp: 0.16, rough: 0.5, col: "#0a0c10", fog: null, seed: 15 },
    ];
    let keep = null;
    for (const L of layers) {
      const pts = ridge(W, H * L.base, H * L.amp, L.rough, L.seed);
      ctx.fillStyle = L.col;
      ctx.beginPath(); ctx.moveTo(0, H);
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      if (L.keep) keep = pts;
      if (L.fog) {
        const g = ctx.createLinearGradient(0, H * (L.base - 0.06), 0, H * (L.base + 0.08));
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, L.fog);
        ctx.fillStyle = g; ctx.fillRect(0, H * (L.base - 0.06), W, H * 0.3);
      }
      if (L.keep) drawKeep(ctx, keep, W, H, S);
    }
    return c;
  }

  // Fortaleza sobre la cresta intermedia
  function drawKeep(ctx, pts, W, H, S) {
    const i = Math.round(pts.length * 0.74), [x, y] = pts[i];
    const s = Math.max(0.6, Math.min(W, H * 1.6) / 1100) * S;
    ctx.fillStyle = "#161b24";
    const rect = (dx, dy, w, h) => ctx.fillRect(x + dx * s, y - dy * s, w * s, h * s);
    const spire = (dx, dy, w, h) => { ctx.beginPath(); ctx.moveTo(x + dx * s, y - dy * s); ctx.lineTo(x + (dx + w / 2) * s, y - (dy + h) * s); ctx.lineTo(x + (dx + w) * s, y - dy * s); ctx.fill(); };
    rect(-46, 40, 92, 52);            // muralla
    rect(-30, 92, 18, 60); spire(-33, 92, 24, 30);
    rect(12, 78, 16, 46); spire(9, 78, 22, 24);
    rect(-8, 130, 14, 98); spire(-11, 130, 20, 44); // torre mayor
    for (let k = -46; k < 46; k += 10) rect(k, 46, 6, 6); // almenas
    ctx.fillStyle = "#e0722e";
    rect(-3, 112, 4, 6); rect(-24, 76, 3, 5); rect(17, 64, 3, 4);
    const gl = ctx.createRadialGradient(x, y - 109 * s, 0, x, y - 109 * s, 22 * s);
    gl.addColorStop(0, "rgba(224,114,46,.22)"); gl.addColorStop(1, "rgba(224,114,46,0)");
    ctx.fillStyle = gl; ctx.fillRect(x - 22 * s, y - 131 * s, 44 * s, 44 * s);
  }

  function makeBolt(x, y0, y1, r) {
    const paths = [];
    (function branch(x, y, len, angle, width, depth) {
      const pts = [[x, y]];
      let cx = x, cy = y;
      const steps = Math.round(len / 14);
      for (let i = 0; i < steps; i++) {
        angle += (r() - 0.5) * 0.9;
        angle = Math.max(Math.PI * 0.2, Math.min(Math.PI * 0.8, angle));
        cx += Math.cos(angle) * 14; cy += Math.sin(angle) * 14;
        pts.push([cx, cy]);
        if (depth < 2 && r() < 0.12) branch(cx, cy, len * (0.25 + r() * 0.3), angle + (r() < 0.5 ? -0.7 : 0.7), width * 0.5, depth + 1);
        if (cy > y1) break;
      }
      paths.push({ pts, width });
    })(x, y0, (y1 - y0) * 1.3, Math.PI / 2, 2.6, 0);
    return paths;
  }

  function drawWyvern(ctx, x, y, s, dir, flap, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s * dir, s);
    ctx.fillStyle = `rgba(7,9,12,${alpha})`;
    const wing = (f, off) => {
      ctx.beginPath();
      ctx.moveTo(8 + off, -2);
      ctx.lineTo(-4 + off, -38 * f - 4);
      ctx.lineTo(-48 + off, -64 * f - 6);
      ctx.quadraticCurveTo(-40 + off, -30 * f, -30 + off, -14 * f);
      ctx.quadraticCurveTo(-26 + off, -22 * f, -18 + off, -8 * f);
      ctx.quadraticCurveTo(-14 + off, -12 * f, -16 + off, -2);
      ctx.closePath(); ctx.fill();
    };
    ctx.globalAlpha = 0.75; wing(flap * 0.85, 6);
    ctx.globalAlpha = 1;
    ctx.beginPath(); // cuerpo, cuello, cabeza y cola
    ctx.ellipse(0, 0, 30, 6.5, 0, 0, TAU); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(24, -4); ctx.quadraticCurveTo(44, -14, 58, -12);
    ctx.lineTo(72, -9); ctx.lineTo(60, -6); ctx.quadraticCurveTo(46, -6, 26, 3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(60, -12); ctx.lineTo(54, -19); ctx.lineTo(57, -12); ctx.fill(); // cuerno
    ctx.beginPath();
    ctx.moveTo(-26, -3); ctx.quadraticCurveTo(-70, 4, -104, -2);
    ctx.lineTo(-112, -6); ctx.lineTo(-108, 1); ctx.lineTo(-114, 5); ctx.lineTo(-102, 2);
    ctx.quadraticCurveTo(-70, 10, -26, 4); ctx.fill();
    wing(flap, 0);
    ctx.restore();
  }

  /* =========================================================
     Motor de la escena (hero y panel de contacto)
     ========================================================= */
  function storm(canvas, opt) {
    const ctx = canvas.getContext("2d");
    let W, H, S, L, t = 0, last = 0, running = false, onScreen = false;
    const r = mulberry32(opt.seed || 1);

    function build() {
      const rect = canvas.getBoundingClientRect();
      S = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.width = Math.round(rect.width * S);
      H = canvas.height = Math.round(rect.height * S);
      const sky = canvasOf(W, H), sctx = sky.getContext("2d");
      const g = sctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#06080c");
      g.addColorStop(0.42, "#18202c");
      g.addColorStop(0.68, "#2f3a48");
      g.addColorStop(opt.land ? 0.8 : 1, "#5a4a3e");
      g.addColorStop(1, "#14171c");
      sctx.fillStyle = g; sctx.fillRect(0, 0, W, H);
      const glow = sctx.createRadialGradient(W * 0.72, H * 0.4, 0, W * 0.72, H * 0.4, Math.max(W, H) * 0.42);
      glow.addColorStop(0, "rgba(185,215,245,.34)");
      glow.addColorStop(0.35, "rgba(140,175,215,.14)");
      glow.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = glow; sctx.fillRect(0, 0, W, H);
      const cw = Math.round(W * 1.5);
      L = {
        sky,
        far: cloudLayer(cw, H, { count: 40, top: 0.05, bottom: 0.55, size: 0.16, color: "rgba(88,102,122,.34)", rim: "rgba(205,220,240,.1)" }, 2),
        mid: cloudLayer(cw, H, { count: 34, top: 0, bottom: 0.4, size: 0.15, color: "rgba(32,40,52,.55)", rim: "rgba(175,195,225,.08)" }, 5),
        near: cloudLayer(cw, H, { count: 26, top: -0.08, bottom: 0.22, size: 0.18, color: "rgba(12,15,20,.75)" }, 9),
        land: opt.land ? buildLand(W, H, S) : null,
        rain: Array.from({ length: Math.round((W * H) / (9000 * S * S)) + 60 }, () => ({ x: r() * W, y: r() * H, l: (8 + r() * 14) * S, v: (9 + r() * 6) * S })),
        embers: opt.land ? Array.from({ length: 34 }, () => newEmber(true)) : [],
        bolt: null, flash: 0, flashX: W * 0.6, nextBolt: 50 + r() * 60,
        wyv: null, nextWyv: 240 + r() * 300,
      };
    }
    function newEmber(anywhere) {
      return { x: r() * W, y: anywhere ? H * (0.5 + r() * 0.5) : H + 10, v: (0.3 + r() * 0.7) * S, ph: r() * TAU, s: (0.8 + r() * 1.6) * S, a: 0.3 + r() * 0.6 };
    }

    function layer(img, speed, y = 0) {
      const off = (t * speed * S) % img.width;
      ctx.drawImage(img, -off, y);
      if (img.width - off < W) ctx.drawImage(img, img.width - off, y);
    }

    function step() {
      t++;
      // rayos
      if (--L.nextBolt <= 0) {
        L.flashX = W * (0.2 + r() * 0.7);
        if (r() < 0.65) L.bolt = { paths: makeBolt(L.flashX, H * 0.08, H * (opt.land ? 0.62 : 0.95), r), life: 0 };
        L.flash = 1;
        L.nextBolt = 160 + r() * 280;
      }
      if (L.bolt && ++L.bolt.life > 26) L.bolt = null;
      L.flash *= 0.9;
      // dragón
      if (opt.wyvern && !L.wyv && --L.nextWyv <= 0) {
        const dir = r() < 0.5 ? 1 : -1;
        L.wyv = { x: dir > 0 ? -160 * S : W + 160 * S, y: H * (0.2 + r() * 0.14), dir, s: Math.max(0.85, W / S / 1000) * S, ph: 0 };
      }
      if (L.wyv) {
        const w = L.wyv;
        w.x += w.dir * 1.35 * S; w.ph += 0.09;
        if ((w.dir > 0 && w.x > W + 200 * S) || (w.dir < 0 && w.x < -200 * S)) { L.wyv = null; L.nextWyv = 900 + r() * 900; }
      }
    }

    function draw() {
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(L.sky, 0, 0);
      layer(L.far, 0.12);
      // destello dentro de las nubes
      const flicker = L.bolt ? [1, 0.4, 1, 0.7, 0.2, 0.8][Math.min(5, L.bolt.life >> 2)] : 1;
      const fl = L.flash * flicker;
      if (fl > 0.02) {
        ctx.globalCompositeOperation = "screen";
        const g = ctx.createRadialGradient(L.flashX, H * 0.25, 0, L.flashX, H * 0.25, W * 0.6);
        g.addColorStop(0, `rgba(190,220,255,${0.55 * fl})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = `rgba(160,190,230,${0.12 * fl})`; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "source-over";
      }
      if (L.bolt) {
        ctx.save();
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(170,215,255,.9)"; ctx.shadowBlur = 18 * S;
        for (const p of L.bolt.paths) {
          ctx.strokeStyle = `rgba(225,240,255,${flicker})`;
          ctx.lineWidth = p.width * S;
          ctx.beginPath(); p.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        }
        ctx.restore();
      }
      layer(L.mid, 0.25);
      if (L.wyv) drawWyvern(ctx, L.wyv.x, L.wyv.y + Math.sin(L.wyv.ph * 0.5) * 8 * S, L.wyv.s, L.wyv.dir, Math.sin(L.wyv.ph) * 0.9 + 0.1, 0.92);
      layer(L.near, 0.45);
      if (L.land) ctx.drawImage(L.land, 0, 0);
      // lluvia
      ctx.strokeStyle = "rgba(170,190,215,.13)";
      ctx.lineWidth = 1 * S;
      ctx.beginPath();
      for (const d of L.rain) {
        if (!reduceMotion) { d.y += d.v; d.x += d.v * 0.22; if (d.y > H) { d.y = -d.l; d.x = r() * W * 1.2 - W * 0.1; } }
        ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.22, d.y + d.l);
      }
      ctx.stroke();
      // ascuas
      if (L.embers.length) {
        ctx.globalCompositeOperation = "lighter";
        for (const e of L.embers) {
          if (!reduceMotion) { e.y -= e.v; e.ph += 0.03; e.x += Math.sin(e.ph) * 0.4 * S; }
          if (e.y < H * 0.35) Object.assign(e, newEmber(false));
          const fade = Math.min(1, (e.y - H * 0.35) / (H * 0.2));
          ctx.fillStyle = `rgba(255,${140 + (e.s * 20) | 0},70,${e.a * fade})`;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.s, 0, TAU); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
      }
    }

    function loop(now) {
      if (!running) return;
      requestAnimationFrame(loop);
      if (now - last < 16) return;
      last = now;
      step(); draw();
    }
    function setRun(on) {
      if (reduceMotion || on === running) return;
      running = on;
      if (on) requestAnimationFrame(loop);
    }
    build(); draw();
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; setRun(onScreen && !document.hidden); }).observe(canvas);
    document.addEventListener("visibilitychange", () => setRun(onScreen && !document.hidden));
    let rz, lastW = innerWidth;
    addEventListener("resize", () => {
      clearTimeout(rz);
      rz = setTimeout(() => {
        // en móvil la barra del navegador cambia el alto: solo se reconstruye si cambia el ancho
        if (innerWidth === lastW && opt.land) return;
        lastW = innerWidth; build(); draw();
      }, 200);
    });
  }

  storm(document.getElementById("scene"), { land: true, wyvern: true, seed: 11 });
  const cs = document.querySelector(".contact-storm");
  if (cs) storm(cs, { land: false, wyvern: false, seed: 29 });

  /* =========================================================
     Ilustraciones de los proyectos
     ========================================================= */
  const glowDot = (ctx, x, y, rad, col) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
  };
  const fillRidge = (ctx, w, h, base, amp, rough, seed, col) => {
    const pts = ridge(w, h * base, h * amp, rough, seed);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(w, h); ctx.fill();
  };
  const stars = (ctx, w, h, n, seed, maxY = 1) => {
    const r = mulberry32(seed);
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = `rgba(240,235,220,${0.2 + r() * 0.7})`;
      ctx.fillRect(r() * w, r() * h * maxY, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1);
    }
  };

  const ART = {
    aurora(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#050a10"); g.addColorStop(0.6, "#0d2430"); g.addColorStop(1, "#0a1418");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      stars(ctx, w, h, 160, 4, 0.7);
      ctx.globalCompositeOperation = "lighter";
      const bands = [["rgba(80,230,180,", 0.3, 0.035], ["rgba(120,160,255,", 0.22, 0.025], ["rgba(90,255,200,", 0.38, 0.02]];
      bands.forEach(([col, yb, a], k) => {
        for (let x = 0; x < w; x += 2) {
          const y = h * yb + Math.sin(x * 0.012 + k * 2) * 30 + Math.sin(x * 0.031 + k) * 12;
          const len = 70 + Math.sin(x * 0.02 + k * 3) * 40;
          const lg = ctx.createLinearGradient(0, y - len, 0, y + 10);
          lg.addColorStop(0, col + "0)"); lg.addColorStop(0.85, col + (a * 6) + ")"); lg.addColorStop(1, col + "0)");
          ctx.fillStyle = lg; ctx.fillRect(x, y - len, 2, len + 10);
        }
      });
      ctx.globalCompositeOperation = "source-over";
      // constelación de datos
      const pts = [[70, 90], [140, 60], [210, 105], [300, 70], [380, 120], [470, 80], [560, 110]];
      ctx.strokeStyle = "rgba(230,201,138,.5)"; ctx.lineWidth = 1;
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
      pts.forEach(([x, y]) => { glowDot(ctx, x, y, 8, "rgba(230,201,138,.6)"); ctx.fillStyle = "#fff3d6"; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); });
      fillRidge(ctx, w, h, 0.78, 0.3, 0.55, 21, "#0b1a20");
      fillRidge(ctx, w, h, 0.92, 0.2, 0.5, 22, "#05090c");
    },
    moon(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0a0b12"); g.addColorStop(0.7, "#2a1d22"); g.addColorStop(1, "#140f12");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      stars(ctx, w, h, 120, 7, 0.6);
      const mx = w * 0.6, my = h * 0.5, R = h * 0.32;
      glowDot(ctx, mx, my, R * 2.2, "rgba(224,140,80,.25)");
      const mg = ctx.createRadialGradient(mx - R * 0.35, my - R * 0.35, R * 0.1, mx, my, R);
      mg.addColorStop(0, "#f6dfb8"); mg.addColorStop(0.7, "#c98b58"); mg.addColorStop(1, "#7a4a30");
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, R, 0, TAU); ctx.fill();
      const r = mulberry32(12);
      for (let i = 0; i < 14; i++) {
        const a = r() * TAU, d = r() * R * 0.8, cr = 4 + r() * 14;
        ctx.fillStyle = "rgba(110,60,35,.25)";
        ctx.beginPath(); ctx.arc(mx + Math.cos(a) * d, my + Math.sin(a) * d, cr, 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = "rgba(246,223,184,.35)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(mx, my, R * 1.9, R * 0.45, -0.25, 0, TAU); ctx.stroke();
      // nave en órbita
      ctx.save(); ctx.translate(mx - R * 1.55, my + R * 0.25); ctx.rotate(-0.25);
      ctx.fillStyle = "#0b0a0e";
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 7, 0, 0, TAU); ctx.fill();
      ctx.fillRect(-10, -16, 3, 16); ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(8, -8); ctx.lineTo(-8, -6); ctx.fill();
      glowDot(ctx, -28, 0, 10, "rgba(255,170,90,.8)");
      ctx.restore();
      fillRidge(ctx, w, h, 0.9, 0.22, 0.6, 31, "#0a080b");
    },
    crystal(ctx, w, h) {
      ctx.fillStyle = "#07080c"; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h * 0.58;
      glowDot(ctx, cx, cy, h * 0.75, "rgba(110,90,255,.28)");
      glowDot(ctx, cx, cy, h * 0.35, "rgba(140,220,255,.35)");
      // rayos de luz
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.22;
        const lg = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * h, cy + Math.sin(a) * h);
        lg.addColorStop(0, "rgba(160,210,255,.18)"); lg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a - 0.05) * h, cy + Math.sin(a - 0.05) * h);
        ctx.lineTo(cx + Math.cos(a + 0.05) * h, cy + Math.sin(a + 0.05) * h); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      // caverna
      ctx.fillStyle = "#0c0d14";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.25);
      for (let x = w; x >= 0; x -= 40) ctx.lineTo(x, h * (0.12 + ((x * 7) % 13) / 100) + (x % 80 ? 30 : 0));
      ctx.fill();
      fillRidge(ctx, w, h, 0.95, 0.15, 0.5, 41, "#0c0d14");
      // cristales
      const crystal = (x, y, hh, ww, tilt, c1, c2) => {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
        const lg = ctx.createLinearGradient(-ww, 0, ww, 0);
        lg.addColorStop(0, c1); lg.addColorStop(0.5, "#eaf6ff"); lg.addColorStop(1, c2);
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(-ww, 0); ctx.lineTo(-ww, -hh * 0.75); ctx.lineTo(0, -hh); ctx.lineTo(ww, -hh * 0.75); ctx.lineTo(ww, 0); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, 0); ctx.stroke();
        ctx.restore();
      };
      crystal(cx - 46, cy + 40, 90, 16, -0.35, "#4b3bd0", "#2a1f80");
      crystal(cx + 48, cy + 40, 80, 15, 0.4, "#3d8fd6", "#1e3f80");
      crystal(cx, cy + 46, 150, 24, 0, "#6c5cff", "#2c58b0");
      crystal(cx - 18, cy + 48, 60, 11, -0.15, "#9fd2ff", "#3a5fd0");
      crystal(cx + 22, cy + 48, 54, 10, 0.2, "#9fd2ff", "#4b3bd0");
      const r = mulberry32(9);
      for (let i = 0; i < 40; i++) glowDot(ctx, r() * w, h * 0.2 + r() * h * 0.6, 2 + r() * 3, "rgba(170,220,255,.7)");
    },
  };
  document.querySelectorAll("canvas[data-art]").forEach((c) => ART[c.dataset.art]?.(c.getContext("2d"), c.width, c.height));

  /* =========================================================
     Navegación
     ========================================================= */
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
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
     Aparición + contadores
     ========================================================= */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const counters = document.querySelectorAll("[data-count]");
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    counters.forEach((el) => {
      const target = +el.dataset.count;
      if (reduceMotion) { el.textContent = target; return; }
      const start = performance.now();
      (function tick(now) {
        const p = Math.min((now - start) / 1800, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  }).observe(document.querySelector(".stats"));

  /* ---------- Correo montado en el navegador (evita robots de spam) ---------- */
  document.querySelectorAll(".js-mail").forEach((a) => {
    a.href = "mailto:" + a.dataset.u + "@" + a.dataset.d;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
