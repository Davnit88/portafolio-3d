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
      "JavaScript", "Kotlin", "Jetpack Compose", "Android", "Deck.gl", "MapLibre GL",
      "GeoJSON", "Docker", "Nginx", "MQTT", "Git", "Buenas prácticas OWASP"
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
      "Automatización de Informes"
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
      "ZBrush", "Toon Boom Harmony", "Grease Pencil v3", "Unity", "Motion Graphics 2D/3D",
      "VFX y Composición", "Realidad Aumentada en vivo", "Bitwig Studio", "MuseScore 4",
      "Diseño Sonoro (SFX)", "Python (Blender API - prototipos)"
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

function selectProfile(key, updateHash = false) {
  const data = PROFILES[key] || PROFILES.fullstack;
  const activeKey = PROFILES[key] ? key : "fullstack";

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

  if (updateHash) {
    history.replaceState(null, "", `#${activeKey}`);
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
