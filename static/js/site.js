/* Portfolio interactions */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const forest = document.querySelector(".forest");
  const knight = forest.querySelector(".knight");
  let x = 0, y = 0, targetX = 0, targetY = 0, frame, render;
  let visible = true;
  const leaves = forest.querySelector(".leaves");
  for (let i = 0; i < 28; i++) {
    const dot = document.createElement("i");
    dot.style.left = `${48 + Math.random()*57}%`;
    dot.style.top = `${Math.random()*78+11}%`;
    dot.style.animationDelay = `${-Math.random()*22}s`;
    dot.style.scale = .25 + Math.random();
    dot.style.rotate = `${Math.random()*180}deg`;
    leaves.append(dot);
  }

  function draw() {
    frame = 0;
    if (!visible) return;
    x += (targetX-x)*.12;
    y += (targetY-y)*.12;
    forest.style.setProperty("--x", x);
    forest.style.setProperty("--y", y);
    forest.style.setProperty("--scroll", Math.min(1,scrollY/innerHeight));
    render?.(x,y);
    if (Math.abs(x-targetX)+Math.abs(y-targetY) > .002) requestDraw();
  }
  function requestDraw() {
    if (!frame && visible && !reduceMotion.matches) frame = requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    forest.classList.toggle("paused", !visible);
    requestDraw();
  }).observe(forest);
  window.addEventListener("pointermove", event => {
    if (!visible || event.pointerType !== "mouse") return;
    targetX = event.clientX/innerWidth*2-1;
    targetY = event.clientY/innerHeight*2-1;
    requestDraw();
  }, {passive:true});
  window.addEventListener("scroll", requestDraw, {passive:true});

  // Keep the painted cutout until the relief model is ready to draw.
  window.addEventListener("load", async () => {
    if (reduceMotion.matches || navigator.connection?.saveData || !matchMedia("(pointer:fine)").matches) return;
    const canvas = knight.querySelector("canvas");
    const context = canvas.getContext("webgl2", {alpha:true, antialias:true});
    if (!context) return;
    try {
      const {create} = await import("./knight.js");
      render = await create(canvas,context,knight.querySelector("img"));
      render(x,y);
      knight.classList.add("live");
      canvas.addEventListener("webglcontextlost", () => {
        render = null;
        knight.classList.remove("live");
      });
    } catch {
      knight.classList.remove("live");
    }
  }, {once:true});

  // A slow, detuned ambient chord. Audio is created only on request.
  const sound = document.querySelector(".sound");
  let audio, master, suspendTimer;
  sound.addEventListener("click", () => {
    if (!audio) {
      audio = new AudioContext();
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
      [110, 164.81, 220.35, 261.63, 329.63, 493.88].forEach((hz, i) => {
        const voice = audio.createOscillator();
        const volume = audio.createGain();
        const wave = audio.createOscillator();
        const depth = audio.createGain();
        voice.frequency.value = hz;
        wave.frequency.value = .038 + i * .014;
        volume.gain.value = .09 / (i + 1);
        depth.gain.value = volume.gain.value * .95;
        wave.connect(depth).connect(volume.gain);
        voice.connect(volume).connect(master);
        wave.start();
        voice.start();
      });
    }
    const on = sound.getAttribute("aria-pressed") !== "true";
    clearTimeout(suspendTimer);
    if (on) audio.resume();
    else suspendTimer = setTimeout(() => audio.suspend(), 450);
    master.gain.setTargetAtTime(on ? .65 : 0, audio.currentTime, on ? .6 : .05);
    sound.setAttribute("aria-pressed", String(on));
    sound.querySelector("span").textContent = on ? "Sound on" : "Sound off";
  });

  /* ---------- 2. Navigation and reading progress ---------- */
  const navLinks = [...document.querySelectorAll(".chapters a")];
  const chapters = [...document.querySelectorAll("[data-chapter]")];

  const setActive = (el) => {
    const ch = el.dataset.chapter;
    const id = el.id || chapters.find((c) => c.dataset.chapter === ch && c.id)?.id;
    navLinks.forEach((a) => {
      if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target); });
    }, { rootMargin: "-20% 0px -70% 0px" });
    chapters.forEach((c) => spy.observe(c));

  }

  const bar = document.querySelector(".quest-bar");
  const header = document.querySelector(".topbar");
  const progress = () => {
    header.classList.toggle("compact", window.scrollY > 36);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar?.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  };
  window.addEventListener("scroll", progress, { passive: true });
  progress();

  /* ---------- 3. Chapter select dialog ---------- */
  const dialog = document.getElementById("chapter-select");
  const menuBtn = document.querySelector(".menu-btn");
  const selectLinks = dialog ? [...dialog.querySelectorAll(".select-list a")] : [];

  const openSelect = () => {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    const current = navLinks.find((a) => a.hasAttribute("aria-current"))?.getAttribute("href");
    (selectLinks.find((a) => a.getAttribute("href") === current) || selectLinks[0])?.focus();
  };
  menuBtn?.addEventListener("click", openSelect);
  dialog?.querySelector(".select-close")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (e) => {
    if (e.target.closest(".select-list a")) dialog.close();
  });
  dialog?.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = selectLinks.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? (i + 1) % selectLinks.length : (i - 1 + selectLinks.length) % selectLinks.length;
    selectLinks[next].focus();
  });

  /* ---------- 4. Keyboard: 1–7 jump, M opens chapter select ---------- */
  const jumpTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    if (dialog?.open) return;
    if (/^[1-7]$/.test(e.key)) {
      const link = selectLinks[Number(e.key)];
      if (link) { e.preventDefault(); jumpTo(link.getAttribute("href").slice(1)); }
    } else if (e.key === "m" || e.key === "M") {
      e.preventDefault();
      openSelect();
    }
  });

  /* ---------- 5. YouTube facade: load the player only on click ---------- */
  document.querySelectorAll(".yt[data-yt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.yt;
      const frame = document.createElement("iframe");
      frame.className = "yt-frame";
      frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1`;
      frame.title = btn.getAttribute("aria-label").replace(/^Play /, "");
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allowFullscreen = true;
      btn.replaceWith(frame);
      frame.focus();
    }, { once: true });
  });

  /* ---------- 6. Resume: PDF / DOCX ---------- */
  const dl = document.getElementById("resume-dl");
  document.querySelectorAll('input[name="fmt"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (!dl || !input.checked) return;
      const fmt = input.value;
      dl.href = dl.dataset[fmt];
      dl.download = `Ayush_Kumar_Gupta_Resume.${fmt}`;
      dl.querySelector(".dl-fmt").textContent = fmt.toUpperCase();
    });
  });

  /* ---------- 7. B-roll: pause the loop when nobody can see it ---------- */
  const broll = document.querySelector(".broll video");
  if (broll) {
    if (reduceMotion.matches) broll.removeAttribute("autoplay"), broll.pause();
    if ("IntersectionObserver" in window && !reduceMotion.matches && !navigator.connection?.saveData) {
      new IntersectionObserver(([e]) => { e.isIntersecting ? broll.play().catch(() => {}) : broll.pause(); }).observe(broll);
    }
  }
})();
