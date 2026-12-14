/* The Production Board · small, dependency-free behaviour layer.
   Everything here is progressive: the page reads and works without it. */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");

  /* ---------- 1. Hero diorama: pointer tilt + scroll parallax ---------- */
  const diorama = document.querySelector(".diorama");
  if (diorama) {
    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0, s: 0 };
    let raf = 0;

    const tick = () => {
      now.x += (target.x - now.x) * 0.08;
      now.y += (target.y - now.y) * 0.08;
      const r = diorama.getBoundingClientRect();
      const s = Math.min(Math.max(-r.top / r.height, 0), 1);
      now.s += (s - now.s) * 0.2;
      diorama.style.setProperty("--mx", now.x.toFixed(4));
      diorama.style.setProperty("--my", now.y.toFixed(4));
      diorama.style.setProperty("--sy", now.s.toFixed(4));
      const settled = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001 && Math.abs(s - now.s) < 0.001;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf && !reduceMotion.matches) raf = requestAnimationFrame(tick); };

    window.addEventListener("pointermove", (e) => {
      if (!finePointer.matches) return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      kick();
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { target.x = 0; target.y = 0; kick(); });
    window.addEventListener("scroll", kick, { passive: true });
  }

  /* ---------- 2. Chapters: active nav, tracker, pencil underline ---------- */
  const navLinks = [...document.querySelectorAll(".chapters a")];
  const questCh = document.querySelector(".quest-ch");
  const questTitle = document.querySelector(".quest-title");
  const chapters = [...document.querySelectorAll("[data-chapter]")];

  const setActive = (el) => {
    const ch = el.dataset.chapter;
    const id = el.id || chapters.find((c) => c.dataset.chapter === ch && c.id)?.id;
    navLinks.forEach((a) => {
      if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (questCh) {
      questCh.textContent = `Ch. ${ch}`;
      questTitle.textContent = el.dataset.title;
    }
  };

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    chapters.forEach((c) => spy.observe(c));

    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".ch-head").forEach((h) => reveal.observe(h));
  } else {
    document.documentElement.classList.add("no-js");
  }

  const bar = document.querySelector(".quest-bar");
  const progress = () => {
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
      const link = navLinks[Number(e.key) - 1];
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
    if ("IntersectionObserver" in window && !reduceMotion.matches) {
      new IntersectionObserver(([e]) => { e.isIntersecting ? broll.play().catch(() => {}) : broll.pause(); }).observe(broll);
    }
  }
})();
