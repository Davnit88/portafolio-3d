/**
 * Capa de analítica real (cero cookies, cero PII) para daferchi.com.
 * Soporta GoatCounter (recomendado) y Google Analytics 4 (GA4).
 *
 * Para activar sin recompilar o vía Vite:
 *   - Variables Vite: VITE_GOATCOUNTER_CODE o VITE_GA4_ID
 *   - Objeto global en index.html: window.DAFERCHI_ANALYTICS = { goatcounterCode: "daferchi" }
 */

const SAFE_CODE_RE = /^[a-z0-9][a-z0-9-]{1,62}$/i;
const SAFE_GA4_RE = /^G-[A-Z0-9]{4,16}$/i;

function readConfig() {
  const globalCfg = typeof window !== "undefined" ? window.DAFERCHI_ANALYTICS || {} : {};
  const env = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};

  const rawGc = String(globalCfg.goatcounterCode || env.VITE_GOATCOUNTER_CODE || "").trim();
  const rawGa = String(globalCfg.ga4Id || env.VITE_GA4_ID || "").trim();

  return {
    goatcounterCode: SAFE_CODE_RE.test(rawGc) ? rawGc : "",
    ga4Id: SAFE_GA4_RE.test(rawGa) ? rawGa : "",
  };
}

let activeConfig = { goatcounterCode: "", ga4Id: "" };
let initialized = false;

function isLocalHost() {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local");
}

function loadGoatCounter(code) {
  if (document.querySelector("script[data-goatcounter]")) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.setAttribute("data-goatcounter", `https://${code}.goatcounter.com/count`);
  script.setAttribute("data-goatcounter-settings", JSON.stringify({ allow_local: false }));
  document.head.appendChild(script);
}

function loadGA4(ga4Id) {
  if (isLocalHost() || document.querySelector(`script[src*="gtag/js?id=${ga4Id}"]`)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", ga4Id, { anonymize_ip: true });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ga4Id}`;
  document.head.appendChild(script);
}

export function trackEvent(path, title = "") {
  if (typeof window === "undefined" || isLocalHost()) return;
  const cleanPath = String(path || "").trim();
  if (!cleanPath) return;

  if (activeConfig.goatcounterCode && window.goatcounter && typeof window.goatcounter.count === "function") {
    window.goatcounter.count({
      path: cleanPath,
      title: title || cleanPath,
      event: true,
    });
  }

  if (activeConfig.ga4Id && typeof window.gtag === "function") {
    window.gtag("event", cleanPath.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 40), {
      event_label: title || cleanPath,
      page_location: window.location.href,
    });
  }
}

function bindAutoTracking() {
  document.addEventListener("click", (ev) => {
    const link = ev.target?.closest?.("a[href]");
    if (!link) return;
    const href = String(link.getAttribute("href") || "");
    const lower = href.toLowerCase();

    if (lower.endsWith(".pdf")) {
      const file = href.split("/").pop() || "cv.pdf";
      trackEvent(`event/cv/${file}`, `Descarga CV: ${file}`);
      return;
    }
    if (lower.includes("wa.me/")) {
      trackEvent("event/contact/whatsapp", "Clic WhatsApp");
      return;
    }
    if (lower.startsWith("mailto:")) {
      trackEvent("event/contact/email", "Clic Email");
      return;
    }
    if (lower.includes("linkedin.com/")) {
      trackEvent("event/contact/linkedin", "Clic LinkedIn");
    }
  });
}

function trackInitialContext() {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  if (hash === "fulgens" || hash === "controller" || hash === "creative" || hash === "fullstack") {
    setTimeout(() => trackEvent(`event/landing/${hash}`, `Entrada directa #${hash}`), 1200);
  }
}

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  activeConfig = readConfig();
  if (activeConfig.goatcounterCode) {
    loadGoatCounter(activeConfig.goatcounterCode);
  }
  if (activeConfig.ga4Id) {
    loadGA4(activeConfig.ga4Id);
  }

  bindAutoTracking();
  if (activeConfig.goatcounterCode || activeConfig.ga4Id) {
    trackInitialContext();
  }
}
