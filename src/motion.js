// Micro-interacciones estilo Motion (ex Framer Motion) — 0 dependencias, GPU-composited

const PROFILE_ACCENTS = {
  fullstack: "#38bdf8",
  controller: "#34d399",
  creative: "#fb923c"
};

export function animateProfileSwap(panelEl) {
  if (!panelEl || typeof panelEl.animate !== "function") return;
  const reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  panelEl.animate(
    [
      { opacity: 0.45, transform: "translate3d(0, 10px, 0)" },
      { opacity: 1, transform: "translate3d(0, 0, 0)" }
    ],
    {
      duration: 340,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)"
    }
  );
}

export function initMotion() {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const progressBar = document.getElementById("scrollProgressBar");

  // 1) Barra de progreso de lectura (transform scaleX en GPU, 0 reflows)
  let progressRaf = 0;
  function updateProgress() {
    progressRaf = 0;
    if (!progressBar) return;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function onScroll() {
    if (!progressRaf) {
      progressRaf = window.requestAnimationFrame(updateProgress);
    }
  }

  if (progressBar) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateProgress();
  }

  // 2) Scroll-reveal con stagger físico vía IntersectionObserver
  const revealSelectors = [
    ".section-head",
    ".profile-panel",
    ".project-card",
    ".timeline-item",
    ".edu-card",
    ".cv-card",
    ".contact-box"
  ];
  const revealNodes = Array.from(
    document.querySelectorAll(revealSelectors.join(", "))
  );

  // Asignar stagger dentro de cada grupo padre
  const parentCounters = new WeakMap();
  revealNodes.forEach((node) => {
    node.classList.add("reveal-item");
    const parent = node.parentElement;
    if (parent) {
      const idx = parentCounters.get(parent) || 0;
      parentCounters.set(parent, idx + 1);
      const delay = Math.min(idx * 70, 280);
      node.style.setProperty("--reveal-delay", `${delay}ms`);
    }
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));

    // Red de seguridad: asegurar visibilidad si algún bloque queda fuera de umbral
    window.setTimeout(() => {
      const foldY = window.scrollY + window.innerHeight + 80;
      revealNodes.forEach((node) => {
        if (node.classList.contains("is-visible")) return;
        const rect = node.getBoundingClientRect();
        if (rect.top + window.scrollY <= foldY) {
          node.classList.add("is-visible");
        }
      });
    }, 900);
  }

  // 3) Spotlight táctil radial en tarjetas (sigue el cursor en GPU)
  const spotlightCards = document.querySelectorAll(
    ".hero-card, .profile-panel, .project-card, .cv-card, .edu-card"
  );
  if (!prefersReducedMotion) {
    spotlightCards.forEach((card) => {
      card.classList.add("spotlight-card");
      card.addEventListener(
        "pointermove",
        (ev) => {
          const rect = card.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const mx = `${(((ev.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`;
          const my = `${(((ev.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`;
          card.style.setProperty("--mx", mx);
          card.style.setProperty("--my", my);
        },
        { passive: true }
      );
    });
  }

  // 4) Efecto magnético suave + ripple táctil en botones interactivos
  if (!prefersReducedMotion) {
    const magneticTargets = document.querySelectorAll(".hero-actions .btn, .nav-cta");
    magneticTargets.forEach((btn) => {
      btn.addEventListener("pointermove", (ev) => {
        const rect = btn.getBoundingClientRect();
        const dx = (ev.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (ev.clientY - (rect.top + rect.height / 2)) * 0.18;
        const tx = Math.max(-4, Math.min(4, dx));
        const ty = Math.max(-3, Math.min(3, dy));
        btn.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(1.018)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    const rippleTargets = document.querySelectorAll(".btn, .tab-btn, .hero-3d-pill");
    rippleTargets.forEach((el) => {
      el.addEventListener("pointerdown", (ev) => {
        const rect = el.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 0.55;
        const wave = document.createElement("span");
        wave.className = "ripple-wave";
        wave.style.width = `${size}px`;
        wave.style.height = `${size}px`;
        wave.style.left = `${ev.clientX - rect.left - size / 2}px`;
        wave.style.top = `${ev.clientY - rect.top - size / 2}px`;
        el.appendChild(wave);
        wave.addEventListener("animationend", () => wave.remove());
      });
    });
  }

  function setAccent(profileKey) {
    const color = PROFILE_ACCENTS[profileKey] || PROFILE_ACCENTS.fullstack;
    if (progressBar) {
      progressBar.style.setProperty("--progress-color", color);
    }
  }

  setAccent("fullstack");

  return {
    setAccent,
    animateProfileSwap
  };
}
