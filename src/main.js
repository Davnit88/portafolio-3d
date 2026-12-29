import { initAnalytics, trackEvent } from "./analytics.js";
import { initMotion } from "./motion.js";

const PROFILES = {
  fullstack: {
    badge: "Perfil 01 · Software & Automatización",
    title: "Desarrollador Full-Stack (Python / Django · React · Android) & Automatización",
    cvHref: "cv/CV_David_Chingate_FullStack_Automatizacion.pdf",
    summary:
      "Desarrollador Full-Stack y estudiante de Ingeniería Multimedia con diplomados en desarrollo móvil y de software (Universidad Nacional de Colombia y Sergio Arboleda) y más de 4 años en control operativo y financiero. Creador end-to-end de la plataforma Fulgens, uniendo ingeniería de software práctica con reglas reales de negocio.",
    highlightTitle: "Fulgens — Plataforma Full-Stack, Geoespacial y Móvil (2025 – 2026)",
    bullets: [
      "API REST en Python, Django 4.2 y Django REST Framework con PostgreSQL, sesiones/CSRF, rate limiting y cifrado de campos sensibles.",
      "Frontend SPA en React 19 y Vite con mapas Deck.gl / MapLibre GL, rutas GeoJSON, geocercas y carga masiva de mallas en Excel (xlsx).",
      "App Android nativa en Kotlin y Jetpack Compose (Material 3) con Room (offline-first), WorkManager, Retrofit, TensorFlow Lite y biometría.",
      "Telemetría MQTT (Mosquitto), contenedores Docker con Gunicorn/Nginx y reportes automáticos en Python (openpyxl, matplotlib, python-docx)."
    ],
    skills: [
      "Python", "Django", "Django REST Framework", "PostgreSQL", "React 19", "Vite",
      "JavaScript", "Three.js / WebGL", "Shaders GLSL", "Kotlin", "Jetpack Compose",
      "Android", "Deck.gl", "MapLibre GL", "GeoJSON", "Docker", "Nginx", "MQTT",
      "IA Aplicada (MCP / LLMs)", "Git", "Buenas prácticas OWASP"
    ]
  },
  controller: {
    badge: "Perfil 02 · Finanzas, Operaciones & Datos",
    title: "Controller Operativo y Financiero | Control de Gestión, Datos y Automatización con Python",
    cvHref: "cv/CV_David_Chingate_Controller_Datos_Python.pdf",
    summary:
      "Controller Operativo y Financiero con más de 4 años de experiencia continua en la gestión integral de contratos de seguridad privada (UNP). Especializado en conciliación de nómina vs. facturación, modelación financiera, control de utilidades e inventarios críticos, con diferencial técnico en automatización con Python y Excel.",
    highlightTitle: "Controller Operativo y Financiero — Vigil (Contrato UNP, 2022 – Actualidad)",
    bullets: [
      "Conciliación quincenal y mensual de nómina operativa frente a facturación (días, descansos, relación 1/6 de relevantes y novedades UNP).",
      "Modelación financiera (Estados de Resultados y Flujos de Caja), control de utilidades y revisión de actas y facturación de Unión Temporal.",
      "Control integral de viáticos y anticipos conciliado con contabilidad y gestión de recuperación de valores no reconocidos.",
      "Automatización en Python (openpyxl, matplotlib, python-docx) para analizar novedades operativas y generar informes ejecutivos."
    ],
    skills: [
      "Control de Gestión", "Conciliación Nómina vs. Facturación", "Estados de Resultados",
      "Flujos de Caja", "Control de Utilidades", "Viáticos y Anticipos", "Auditoría de Inventarios",
      "Gestión Contractual UNP", "Python (Datos y Reportes)", "Excel Avanzado", "SQL / PostgreSQL",
      "Automatización de Informes", "IA Aplicada (Automatización)"
    ]
  },
  creative: {
    badge: "Perfil 03 · 2D/3D, Motion & Diseño Sonoro",
    title: "Artista 2D/3D · Motion Designer · Diseño Sonoro & Prototipado Técnico (Python/Blender)",
    cvHref: "cv/CV_David_Chingate_3D_Motion_TechnicalArtist.pdf",
    summary:
      "Artista 2D/3D, Motion Designer y estudiante de Ingeniería Multimedia (UNAD) con más de 6 años de experiencia en producción multimedia y Realidad Aumentada en vivo, certificado por Certiport en Adobe After Effects y formado en Animación 3D y Rigging. Combino dirección visual 2D/3D y audio con prototipado técnico en Python.",
    highlightTitle: "EnergyKids (6 años) & Estudio Daferchi — Multimedia, AR en Vivo y Audio",
    bullets: [
      "Diseño e implementación de eventos virtuales en vivo integrando Realidad Aumentada en tiempo real y producción audiovisual (EnergyKids).",
      "Motion graphics, VFX y composición en Adobe After Effects (Certiport), Photoshop, Illustrator y Toon Boom Harmony.",
      "Modelado, shaders estilizados NPR y estudios de rigging facial/corporal en Blender (AutoRigPro), Maya, ZBrush y Unity.",
      "Composición musical y diseño sonoro (SFX) con Bitwig Studio, MuseScore 4 e IK Multimedia, más prototipos I+D en Python (Blender API)."
    ],
    skills: [
      "Adobe After Effects (Certiport)", "Blender", "AutoRigPro", "Autodesk Maya",
      "ZBrush", "Toon Boom Harmony", "Grease Pencil v3", "Unity", "Three.js / WebGL",
      "Shaders GLSL", "Motion Graphics 2D/3D", "VFX y Composición",
      "Realidad Aumentada en vivo", "Bitwig Studio", "MuseScore 4",
      "Diseño Sonoro (SFX)", "IA Generativa (ComfyUI / LLMs)",
      "Python (Blender API - prototipos)"
    ]
  }
};

const tabButtons = document.querySelectorAll(".tab-btn");
const panel = document.getElementById("profilePanel");
const panelBadge = document.getElementById("panelBadge");
const panelTitle = document.getElementById("panelTitle");
const panelCvLink = document.getElementById("panelCvLink");
const panelSummary = document.getElementById("panelSummary");
const panelHighlightTitle = document.getElementById("panelHighlightTitle");
const panelBullets = document.getElementById("panelBullets");
const panelChips = document.getElementById("panelChips");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const scene3dBackdrop = document.getElementById("scene3dBackdrop");
const hero3dViewport = document.getElementById("hero3dViewport");
const hero3dProfileBtns = document.querySelectorAll("[data-hero3d-profile]");
const hero3dPauseBtn = document.getElementById("hero3dPauseBtn");

let activeProfileKey = "fullstack";
let hero3dController = null;
const motionController = initMotion();

function syncHero3DPills(activeKey) {
  hero3dProfileBtns.forEach((btn) => {
    const selected = btn.dataset.hero3dProfile === activeKey;
    btn.classList.toggle("is-active", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });
}

function selectProfile(key, updateHash = false) {
  const data = PROFILES[key] || PROFILES.fullstack;
  const activeKey = PROFILES[key] ? key : "fullstack";
  activeProfileKey = activeKey;

  panel.setAttribute("data-accent", activeKey);
  panelBadge.textContent = data.badge;
  panelTitle.textContent = data.title;
  panelCvLink.setAttribute("href", data.cvHref);
  panelSummary.textContent = data.summary;
  panelHighlightTitle.textContent = data.highlightTitle;

  panelBullets.replaceChildren(
    ...data.bullets.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    })
  );

  panelChips.replaceChildren(
    ...data.skills.map((skill) => {
      const span = document.createElement("span");
      span.className = "chip";
      span.textContent = skill;
      return span;
    })
  );

  tabButtons.forEach((btn) => {
    const selected = btn.dataset.profile === activeKey;
    btn.classList.toggle("is-active", selected);
    btn.setAttribute("aria-selected", String(selected));
  });

  document.body.dataset.theme = activeKey;
  syncHero3DPills(activeKey);
  hero3dController?.setProfile(activeKey);
  motionController?.setAccent(activeKey);
  if (hero3dController) {
    motionController?.animateProfileSwap(panel);
  }

  if (updateHash) {
    history.replaceState(null, "", `#${activeKey}`);
    trackEvent(`event/profile/${activeKey}`, `Perfil: ${activeKey}`);
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => selectProfile(btn.dataset.profile, true));
});

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

function initFromHash() {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  if (PROFILES[hash]) {
    selectProfile(hash, false);
    document.getElementById("perfiles")?.scrollIntoView();
  } else {
    selectProfile("fullstack", false);
  }
}

window.addEventListener("hashchange", initFromHash);
initFromHash();
initAnalytics();

hero3dProfileBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.hero3dProfile;
    selectProfile(key, false);
    trackEvent(`event/3d/profile-${key}`, `3D perfil: ${key}`);
  });
});

function mountHero3D() {
  if (!scene3dBackdrop) return;
  import("./hero3d.js")
    .then(({ initHero3D }) => {
      hero3dController = initHero3D({
        container: scene3dBackdrop,
        dragTarget: hero3dViewport,
        onInteract: () => trackEvent("event/3d/interact", "Interacción 3D Hero"),
        onProfileCycle: (nextKey) => selectProfile(nextKey, false)
      });
      if (!hero3dController) {
        if (hero3dPauseBtn) hero3dPauseBtn.hidden = true;
        return;
      }
      hero3dController.setProfile(activeProfileKey);
      if (hero3dPauseBtn) {
        const renderPauseBtn = (paused) => {
          hero3dPauseBtn.setAttribute("aria-pressed", String(paused));
          const svg = paused
            ? '<polygon points="6 4 20 12 6 20 6 4"/>'
            : '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
          const label = paused ? "Reanudar 3D" : "Pausar 3D";
          hero3dPauseBtn.innerHTML = `<svg class="ui-icon ui-icon-sm" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${svg}</svg><span>${label}</span>`;
        };
        renderPauseBtn(hero3dController.isPaused());
        hero3dPauseBtn.addEventListener("click", () => {
          renderPauseBtn(hero3dController.togglePause());
        });
      }
    })
    .catch(() => {
      if (hero3dPauseBtn) hero3dPauseBtn.hidden = true;
    });
}

if ("requestIdleCallback" in window) {
  window.requestIdleCallback(mountHero3D, { timeout: 600 });
} else {
  window.setTimeout(mountHero3D, 0);
}

/* ===== Galería Interactiva y Lightbox — Caso de Estudio Fulgens ===== */
const FULGENS_SLIDES = [
  {
    src: "assets/fulgens/fulgens-mapa.webp",
    alt: "Mapa geoespacial oscuro en Fulgens con geocerca cian y ruta GeoJSON sobre Bogotá (datos demostrativos)",
    title: "Mapa Geoespacial en Tiempo Real (Deck.gl + MapLibre GL)",
    desc: "Geocercas poligonales, estados operativos por puesto, selector de capas cartográficas y trayectorias GeoJSON (8 puntos de control demostrativos en Bogotá)."
  },
  {
    src: "assets/fulgens/fulgens-turnos.webp",
    alt: "Malla mensual de turnos en Fulgens con cuadrantes D, N, DESC y novedades (datos demostrativos)",
    title: "Malla Masiva de Turnos y Conciliación Mensual",
    desc: "Cuadrante interactivo de 30 días con proyección automática (+1M), códigos de novedad (INC, PER, VAC, RE), ingesta OCR, exportación a Excel y totales de pre-nómina."
  },
  {
    src: "assets/fulgens/fulgens-modulos.webp",
    alt: "Constructor visual de formularios HSEQ en Fulgens con trazabilidad de versiones (datos demostrativos)",
    title: "Consola HSEQ & Constructor de Formularios Drag-and-Drop",
    desc: "Diseño dinámico de formatos operativos sincronizados con la app móvil Android, control de cambios con trazabilidad ISO 9001 y validación de campos obligatorios."
  },
  {
    src: "assets/fulgens/fulgens-analytics.webp",
    alt: "Tablero ejecutivo generado con Python y matplotlib para control operativo (datos demostrativos)",
    title: "Motor de Reportes Ejecutivos (Python · matplotlib · openpyxl · python-docx)",
    desc: "Ejemplo ilustrativo de generación automatizada de KPIs, cumplimiento diario vs. programación, mix de novedades y comparativa de tiempos manuales vs. automatizados."
  },
  {
    src: "assets/fulgens/fulgens-login.webp",
    alt: "Pantalla corporativa de inicio de sesión de Central Fulgens",
    title: "Acceso Corporativo y Seguridad Zero Trust",
    desc: "Autenticación por sesión/CSRF, control de tasa (django-ratelimit), políticas de privacidad y cambio obligatorio de contraseña para roles operativos."
  }
];

let currentFulgensIdx = 0;
const fulgensMainImg = document.getElementById("fulgensMainImg");
const fulgensCaptionTitle = document.getElementById("fulgensCaptionTitle");
const fulgensCaptionText = document.getElementById("fulgensCaptionText");
const galleryTabBtns = document.querySelectorAll(".gallery-tab");
const galleryThumbBtns = document.querySelectorAll(".gallery-thumb");

const lightboxEl = document.getElementById("fulgensLightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxCounter = document.getElementById("lightboxCounter");
const lightboxDesc = document.getElementById("lightboxDesc");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");
const openLightboxBtn = document.getElementById("openFulgensLightbox");
const zoomTriggerBtn = document.getElementById("galleryZoomTrigger");

function setFulgensSlide(index, userTriggered = false) {
  const total = FULGENS_SLIDES.length;
  currentFulgensIdx = ((index % total) + total) % total;
  const slide = FULGENS_SLIDES[currentFulgensIdx];
  if (userTriggered) {
    trackEvent(`event/fulgens/slide-${currentFulgensIdx}`, `Fulgens slide ${currentFulgensIdx + 1}`);
  }

  if (fulgensMainImg) {
    fulgensMainImg.src = slide.src;
    fulgensMainImg.alt = slide.alt;
  }
  if (fulgensCaptionTitle) fulgensCaptionTitle.textContent = slide.title;
  if (fulgensCaptionText) fulgensCaptionText.textContent = slide.desc;

  galleryTabBtns.forEach((btn) => {
    const active = Number(btn.dataset.slide) === currentFulgensIdx;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  galleryThumbBtns.forEach((btn) => {
    btn.classList.toggle("is-active", Number(btn.dataset.slide) === currentFulgensIdx);
  });

  if (lightboxEl && !lightboxEl.hidden) {
    renderLightbox();
  }
}

function renderLightbox() {
  const slide = FULGENS_SLIDES[currentFulgensIdx];
  if (lightboxImg) {
    lightboxImg.src = slide.src;
    lightboxImg.alt = slide.alt;
  }
  if (lightboxTitle) lightboxTitle.textContent = slide.title;
  if (lightboxCounter) lightboxCounter.textContent = `${currentFulgensIdx + 1} / ${FULGENS_SLIDES.length}`;
  if (lightboxDesc) lightboxDesc.textContent = slide.desc;
}

function openLightbox() {
  if (!lightboxEl) return;
  renderLightbox();
  lightboxEl.hidden = false;
  document.body.style.overflow = "hidden";
  lightboxClose?.focus();
  trackEvent("event/fulgens/lightbox", "Lightbox Fulgens abierto");
}

function closeLightbox() {
  if (!lightboxEl) return;
  lightboxEl.hidden = true;
  document.body.style.overflow = "";
}

galleryTabBtns.forEach((btn) => {
  btn.addEventListener("click", () => setFulgensSlide(Number(btn.dataset.slide), true));
});
galleryThumbBtns.forEach((btn) => {
  btn.addEventListener("click", () => setFulgensSlide(Number(btn.dataset.slide), true));
});

openLightboxBtn?.addEventListener("click", openLightbox);
zoomTriggerBtn?.addEventListener("click", openLightbox);
lightboxClose?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", () => setFulgensSlide(currentFulgensIdx - 1, true));
lightboxNext?.addEventListener("click", () => setFulgensSlide(currentFulgensIdx + 1, true));

lightboxEl?.addEventListener("click", (ev) => {
  if (ev.target && ev.target.dataset && ev.target.dataset.closeLightbox === "true") {
    closeLightbox();
  }
});

document.addEventListener("keydown", (ev) => {
  if (!lightboxEl || lightboxEl.hidden) return;
  if (ev.key === "Escape") closeLightbox();
  if (ev.key === "ArrowLeft") setFulgensSlide(currentFulgensIdx - 1);
  if (ev.key === "ArrowRight") setFulgensSlide(currentFulgensIdx + 1);
});
