// MOIRAX STUDIOS — interacciones
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Campo de estrellas ---------- */
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");
  let stars = [];
  let w, h, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    const count = Math.floor((innerWidth * innerHeight) / 5000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: Math.random() * 0.8 + 0.2,
      tw: Math.random() * Math.PI * 2,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.y += s.z * 0.25 * dpr;
      s.tw += 0.02;
      if (s.y > h) { s.y = 0; s.x = Math.random() * w; }
      const a = 0.4 + Math.sin(s.tw) * 0.3 * s.z;
      ctx.fillStyle = s.z > 0.8 ? `rgba(0,240,255,${a})` : `rgba(230,236,255,${a})`;
      ctx.fillRect(s.x, s.y, s.z * 1.6 * dpr, s.z * 1.6 * dpr);
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  draw();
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

  /* ---------- Texto rotativo ---------- */
  const words = ["software", "videojuegos", "experiencias web", "herramientas con IA", "interfaces del mañana"];
  const typed = document.getElementById("typed");
  let wi = 0, ci = words[0].length, deleting = true;

  function type() {
    const word = words[wi];
    typed.textContent = word.slice(0, ci);
    if (deleting) {
      ci--;
      if (ci < 0) { deleting = false; wi = (wi + 1) % words.length; ci = 0; }
    } else {
      ci++;
      if (ci > words[wi].length) { deleting = true; return setTimeout(type, 1800); }
    }
    setTimeout(type, deleting ? 45 : 85);
  }
  if (!reduceMotion) setTimeout(type, 2000);

  /* ---------- Aparición al hacer scroll + contadores ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    const start = performance.now();
    const dur = 1600;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });

  /* ---------- Brillo que sigue al ratón en tarjetas ---------- */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Terminal animada ---------- */
  const term = document.getElementById("terminal-text");
  const lines = [
    ["$ ", "moirax init --studio"],
    ["", '<span class="ok">✔</span> cargando módulos creativos'],
    ["", '<span class="ok">✔</span> compilando ideas'],
    ["", '<span class="ok">✔</span> optimizando experiencia'],
    ["$ ", "moirax deploy --target=futuro"],
    ["", '<span class="hl">→</span> desplegando en github pages…'],
    ["", '<span class="ok">✔</span> listo. bienvenido/a al futuro.'],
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
      setTimeout(next, reduceMotion ? 0 : 420);
    })();
  }).observe(term);

  document.getElementById("year").textContent = new Date().getFullYear();
})();
