// MOIRAX STUDIOS — interacciones cyberpunk
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Lluvia digital ---------- */
  const canvas = document.getElementById("rain");
  const ctx = canvas.getContext("2d");
  const glyphs = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789MOIRAX<>/{}#$";
  const size = 16;
  let cols = [], w, h, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    const n = Math.ceil(innerWidth / size);
    cols = Array.from({ length: n }, () => ({
      y: Math.random() * -innerHeight,
      speed: 0.6 + Math.random() * 1.6,
      pink: Math.random() < 0.25,
    }));
  }

  let last = 0;
  function draw(t) {
    if (t - last > 45) {
      last = t;
      ctx.fillStyle = "rgba(7, 5, 13, 0.18)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size * dpr}px "Share Tech Mono", monospace`;
      cols.forEach((c, i) => {
        const ch = glyphs[(Math.random() * glyphs.length) | 0];
        const x = i * size * dpr;
        const y = c.y * dpr;
        ctx.fillStyle = c.pink ? "rgba(255, 31, 143, 0.85)" : "rgba(0, 246, 255, 0.7)";
        ctx.fillText(ch, x, y);
        c.y += size * c.speed;
        if (c.y > innerHeight && Math.random() > 0.97) c.y = Math.random() * -200;
      });
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  requestAnimationFrame(draw);
  addEventListener("resize", resize);

  /* ---------- Navegación ---------- */
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");

  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 20), { passive: true });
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

  /* ---------- Reloj HUD ---------- */
  const clock = document.getElementById("clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString("es-ES", { hour12: false }));
  tick();
  setInterval(tick, 1000);

  /* ---------- Texto que se descifra ---------- */
  const chars = "!<>-_\\/[]{}—=+*^?#ｱｲｳｴｵ01";
  function scramble(el) {
    const final = el.dataset.text;
    let frame = 0;
    const total = 28;
    (function step() {
      el.textContent = final
        .split("")
        .map((c, i) => (c === " " || i < (frame / total) * final.length ? c : chars[(Math.random() * chars.length) | 0]))
        .join("");
      if (frame++ < total) setTimeout(step, 40);
      else el.textContent = final;
    })();
  }
  if (!reduceMotion) {
    document.querySelectorAll(".scramble").forEach((el) => setTimeout(() => scramble(el), 400));
  }

  /* ---------- Texto rotativo ---------- */
  const words = ["software", "videojuegos", "experiencias web", "herramientas con IA", "interfaces del mañana"];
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
    setTimeout(type, deleting ? 40 : 80);
  }
  if (!reduceMotion) setTimeout(type, 2200);

  /* ---------- Aparición + contadores ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    const start = performance.now();
    (function step(now) {
      const p = Math.min((now - start) / 1600, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  });

  /* ---------- Terminal ---------- */
  const term = document.getElementById("terminal-text");
  const lines = [
    ["$ ", "jack_in --user=moirax --nivel=7"],
    ["", '<span class="ok">[OK]</span> enlace neural establecido'],
    ["", '<span class="ok">[OK]</span> cargando módulos creativos'],
    ["", '<span class="ok">[OK]</span> esquivando ICE corporativo'],
    ["$ ", "deploy --target=neo_madrid.net"],
    ["", '<span class="hl">>>></span> subiendo a github pages…'],
    ["", '<span class="ok">[OK]</span> listo. bienvenido/a al futuro.'],
    ["$ ", "█"],
  ];
  let started = false;
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting || started) return;
    started = true;
    obs.disconnect();
    let i = 0;
    (function next() {
      if (i >= lines.length) return;
      const [prompt, text] = lines[i++];
      term.innerHTML += `${prompt ? `<span class="hl">${prompt}</span>` : "  "}${text}\n`;
      setTimeout(next, reduceMotion ? 0 : 380);
    })();
  }).observe(term);

  document.getElementById("year").textContent = new Date().getFullYear();
})();
