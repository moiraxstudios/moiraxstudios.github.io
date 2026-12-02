// MOIRAX STUDIOS — interacciones street pop
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  /* ---------- Reloj de la pegatina ---------- */
  const clock = document.getElementById("clock");
  const tick = () => (clock.textContent = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }));
  tick();
  setInterval(tick, 10000);

  /* ---------- Parallax de pegatinas ---------- */
  const stickers = [...document.querySelectorAll("[data-depth]")];
  if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      stickers.forEach((s) => {
        const d = +s.dataset.depth * 24;
        s.style.transform = `translate(${x * d}px, ${y * d}px)`;
      });
    });
  }

  /* ---------- Texto rotativo ---------- */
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

  /* ---------- Consola de doble pantalla ---------- */
  const log = document.getElementById("screen-log");
  const intro = [
    "> MOIRAX.SYS v3.0",
    "> cargando estilo......OK",
    "> cargando color.......OK",
    "> cargando ruido.......OK",
    "> ¡LISTO PARA CREAR!",
  ];
  let lines = [];
  function render() { log.textContent = lines.slice(-8).join("\n") + "\n> █"; }
  function typeLine(text, done) {
    if (reduceMotion) { lines.push(text); render(); return done && done(); }
    let i = 0;
    lines.push("");
    (function step() {
      lines[lines.length - 1] = text.slice(0, ++i);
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

  document.getElementById("year").textContent = new Date().getFullYear();
})();
