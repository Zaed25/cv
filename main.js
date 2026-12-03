/* Muhammad Zaid Al Nahhas — portfolio behaviour (shared by index.html and design.html) */
(() => {
  document.documentElement.classList.remove("no-js");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- nav ---------- */
  const nav = $(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const menuBtn = $(".menu-btn");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    $$(".nav-links a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  // highlight the section in view
  const navLinks = $$('.nav-links a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            navLinks.forEach((a) => a.classList.remove("active"));
            map.get(e.target.id)?.classList.add("active");
          }
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    map.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  /* ---------- reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox");
  if (lb) {
    const img = $("img", lb);
    const title = $(".lb-title", lb);
    const count = $(".lb-count", lb);
    let items = [];
    let idx = 0;
    const show = () => {
      const it = items[idx];
      img.src = it.src;
      img.alt = it.alt;
      title.textContent = it.alt;
      count.textContent = items.length > 1 ? `${idx + 1} / ${items.length}` : "";
      $$(".lb-prev, .lb-next", lb).forEach((b) => (b.hidden = items.length < 2));
    };
    const step = (d) => {
      idx = (idx + d + items.length) % items.length;
      show();
    };
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-gallery]");
      if (!t) return;
      const group = t.dataset.gallery;
      const all = $$(`[data-gallery="${group}"]`).filter((el) => !el.closest("[hidden]"));
      items = all.map((el) => ({ src: el.dataset.full || $("img", el).src, alt: el.dataset.caption || $("img", el).alt }));
      idx = all.indexOf(t);
      show();
      lb.showModal();
    });
    $(".lb-prev", lb).addEventListener("click", () => step(-1));
    $(".lb-next", lb).addEventListener("click", () => step(1));
    $(".lb-close", lb).addEventListener("click", () => lb.close());
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close();
    });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
    let x0 = null;
    lb.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50 && items.length > 1) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
    lb.addEventListener("close", () => (img.src = ""));
  }

  /* ---------- project file viewer ---------- */
  const fv = $("#file-viewer");
  if (fv && window.PROJECT_FILES) {
    const tabs = $(".fv-tabs", fv);
    const frame = $("iframe", fv);
    const openList = $(".fv-open", fv);
    const titleEl = $(".lb-title", fv);
    const select = (files, i) => {
      $$("button", tabs).forEach((b, j) => b.setAttribute("aria-selected", String(i === j)));
      frame.src = encodeURI(files[i].path);
    };
    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-files]");
      if (!t) return;
      const proj = window.PROJECT_FILES[t.dataset.files];
      if (!proj) return;
      titleEl.textContent = proj.title;
      tabs.innerHTML = "";
      openList.innerHTML = "";
      proj.files.forEach((f, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.textContent = f.name;
        b.addEventListener("click", () => select(proj.files, i));
        tabs.appendChild(b);
        const a = document.createElement("a");
        a.href = encodeURI(f.path);
        a.target = "_blank";
        a.rel = "noopener";
        a.innerHTML = `<span></span><span aria-hidden="true">↗</span>`;
        a.firstChild.textContent = f.name;
        openList.appendChild(a);
      });
      if (window.matchMedia("(min-width: 761px)").matches) select(proj.files, 0);
      fv.showModal();
    });
    $(".lb-close", fv).addEventListener("click", () => fv.close());
    fv.addEventListener("close", () => (frame.src = "about:blank"));
  }

  /* ---------- YouTube facade ---------- */
  $$(".video[data-yt]").forEach((v) =>
    v.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0`;
      f.title = v.getAttribute("aria-label") || "Video";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      f.allowFullscreen = true;
      v.appendChild(f);
    }, { once: true })
  );

  /* ---------- design page filters ---------- */
  const filters = $$(".filters button");
  if (filters.length) {
    filters.forEach((b) =>
      b.addEventListener("click", () => {
        filters.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const cat = b.dataset.filter;
        $$(".project-block").forEach((blk) => {
          blk.hidden = cat !== "all" && !blk.dataset.cat.split(" ").includes(cat);
        });
      })
    );
  }

  /* ---------- hero: multi-agent network ---------- */
  const canvas = $("#agents");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const ACCENT = "17,17,17";
    const nodes = [
      { id: "brief", x: 0.16, y: 0.24 },
      { id: "planner", x: 0.5, y: 0.2 },
      { id: "researcher", x: 0.82, y: 0.3 },
      { id: "tools", x: 0.86, y: 0.64 },
      { id: "critic", x: 0.5, y: 0.52 },
      { id: "memory", x: 0.15, y: 0.62 },
      { id: "renderer", x: 0.48, y: 0.82 },
    ];
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const edges = [
      ["brief", "planner"], ["planner", "researcher"], ["researcher", "tools"], ["tools", "critic"],
      ["planner", "critic"], ["critic", "renderer"], ["memory", "planner"], ["memory", "critic"],
      ["researcher", "critic"], ["renderer", "memory"],
    ].map(([a, b]) => ({ a: byId[a], b: byId[b] }));
    let packets = [];
    let W = 0, H = 0, dpr = 1, t0 = performance.now(), running = false, raf = 0;
    const stepLabel = $("#agent-step");

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = () => {
      const e = edges[Math.floor(Math.random() * edges.length)];
      const rev = Math.random() < 0.35;
      packets.push({ from: rev ? e.b : e.a, to: rev ? e.a : e.b, p: 0, s: 0.006 + Math.random() * 0.006 });
      if (stepLabel) stepLabel.textContent = `${(rev ? e.b : e.a).id} → ${(rev ? e.a : e.b).id}`;
    };
    const draw = (now) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      const P = (n) => [n.x * W + Math.sin(t * 0.6 + n.x * 9) * 4, n.y * H + Math.cos(t * 0.5 + n.y * 7) * 4];
      // edges
      ctx.lineWidth = 1;
      edges.forEach((e) => {
        const [x1, y1] = P(e.a), [x2, y2] = P(e.b);
        ctx.strokeStyle = "rgba(17,17,17,0.10)";
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      });
      // packets
      packets.forEach((k) => {
        k.p += k.s;
        const [x1, y1] = P(k.from), [x2, y2] = P(k.to);
        const x = x1 + (x2 - x1) * k.p, y = y1 + (y2 - y1) * k.p;
        const tail = Math.max(0, k.p - 0.18);
        const g = ctx.createLinearGradient(x1 + (x2 - x1) * tail, y1 + (y2 - y1) * tail, x, y);
        g.addColorStop(0, `rgba(${ACCENT},0)`); g.addColorStop(1, `rgba(${ACCENT},0.9)`);
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * tail, y1 + (y2 - y1) * tail); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = `rgb(${ACCENT})`;
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
        if (k.p >= 1) k.to.hit = 1;
      });
      packets = packets.filter((k) => k.p < 1);
      // nodes
      const small = W < 380;
      nodes.forEach((n) => {
        const [x, y] = P(n);
        n.hit = Math.max(0, (n.hit || 0) - 0.02);
        if (n.hit > 0) {
          ctx.fillStyle = `rgba(${ACCENT},${0.18 * n.hit})`;
          ctx.beginPath(); ctx.arc(x, y, 14 + 14 * (1 - n.hit), 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = n.hit > 0 ? `rgba(${ACCENT},0.9)` : "rgba(17,17,17,0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = n.hit > 0 ? `rgb(${ACCENT})` : "rgba(17,17,17,0.7)";
        ctx.font = `${small ? 10 : 11}px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.fillText(n.id, x, y - 14);
      });
    };
    let last = 0;
    const loop = (now) => {
      if (now - last > 520) { spawn(); last = now; }
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    resize();
    window.addEventListener("resize", () => { resize(); if (!running) draw(performance.now()); });
    if (reduced) {
      draw(performance.now());
    } else {
      new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop()))).observe(canvas);
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    }
  }
})();
