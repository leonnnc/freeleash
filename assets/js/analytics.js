/* =========================================================
   Free Leash · Analítica de visitas (sin dependencias)
   Registra: visitas, fuente de ingreso, país/ciudad, dispositivo,
   navegador, idioma, página y campaña UTM.

   Modos:
   1) local (por defecto): guarda en localStorage del navegador.
      El panel muestra tus propias visitas en este navegador.
   2) colector: define window.FL_ANALYTICS_CONFIG.endpoint con una URL
      que acepte POST JSON y devuelva la lista de eventos en GET.
      Así el panel ve las visitas de todos los visitantes.
   ========================================================= */
(function () {
  const CFG = window.FL_ANALYTICS_CONFIG || {};
  const KEY = "fl_analytics_v1";
  const VID_KEY = "fl_vid";
  const GEO_KEY = "fl_geo";
  const MAX_EVENTS = 1000;
  const endpoint = (CFG.endpoint || "").trim();

  const path = location.pathname.split("/").pop() || "index.html";
  if (/panel\.html$/i.test(path) && !CFG.trackPanel) return;
  if (new URLSearchParams(location.search).has("nolog")) return;

  /* ---------- identificadores ---------- */
  const uid = (p) => p + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  let vid = null;
  let isNewVisitor = false;
  try {
    vid = localStorage.getItem(VID_KEY);
    if (!vid) {
      vid = uid("v_");
      localStorage.setItem(VID_KEY, vid);
      isNewVisitor = true;
    }
  } catch {
    vid = "anon";
  }

  let sid = null;
  try {
    const last = Number(sessionStorage.getItem("fl_sid_ts") || 0);
    sid = sessionStorage.getItem("fl_sid");
    if (!sid || Date.now() - last > 30 * 60 * 1000) sid = uid("s_");
    sessionStorage.setItem("fl_sid", sid);
    sessionStorage.setItem("fl_sid_ts", String(Date.now()));
  } catch {
    sid = "s_anon";
  }

  /* ---------- fuente de ingreso ---------- */
  function classifyReferrer(ref) {
    if (!ref) return { source: "direct", label: "Directo" };
    let host = "";
    try {
      host = new URL(ref).hostname.replace(/^www\./, "");
    } catch {
      return { source: "referral", label: "Desconocido" };
    }
    if (host === location.hostname) return { source: "internal", label: "Navegación interna" };

    const map = [
      [/(^|\.)google\./, "google", "Google"],
      [/(^|\.)bing\./, "bing", "Bing"],
      [/(^|\.)yahoo\./, "yahoo", "Yahoo"],
      [/(^|\.)duckduckgo\./, "duckduckgo", "DuckDuckGo"],
      [/(^|\.)instagram\./, "instagram", "Instagram"],
      [/(^|\.)facebook\.|(^|\.)fb\./, "facebook", "Facebook"],
      [/(^|\.)tiktok\./, "tiktok", "TikTok"],
      [/(^|\.)youtube\.|(^|\.)youtu\.be/, "youtube", "YouTube"],
      [/(^|\.)twitter\.|(^|\.)x\.com/, "twitter", "X / Twitter"],
      [/(^|\.)pinterest\./, "pinterest", "Pinterest"],
      [/(^|\.)wa\.me|whatsapp/, "whatsapp", "WhatsApp"],
      [/(^|\.)linkedin\./, "linkedin", "LinkedIn"],
      [/(^|\.)reddit\./, "reddit", "Reddit"],
      [/(^|\.)github\./, "github", "GitHub"],
      [/(^|\.)t\.co/, "twitter", "X / Twitter"],
      [/(^|\.)amazon\./, "amazon", "Amazon"]
    ];
    for (const [re, source, label] of map) if (re.test(host)) return { source, label };
    return { source: "referral", label: host };
  }

  const params = new URLSearchParams(location.search);
  const utmSource = params.get("utm_source");
  const utmMedium = params.get("utm_medium");
  const utmCampaign = params.get("utm_campaign");

  let { source, label } = classifyReferrer(document.referrer);
  if (utmSource) {
    const s = utmSource.toLowerCase().trim();
    const known = ["google", "bing", "instagram", "facebook", "tiktok", "youtube", "twitter", "x", "pinterest", "whatsapp", "linkedin", "reddit", "email", "newsletter"];
    source = known.includes(s) ? (s === "x" ? "twitter" : s) : "utm:" + s;
    label = utmSource + (utmMedium ? " · " + utmMedium : "");
  }

  /* ---------- dispositivo / navegador ---------- */
  const ua = navigator.userAgent;
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const isMobile = !isTablet && /Mobi|iPhone|Android|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const device = isTablet ? "Tablet" : isMobile ? "Móvil" : "Escritorio";

  const browser =
    /Edg\//i.test(ua) ? "Edge" :
    /OPR\//i.test(ua) ? "Opera" :
    /Chrome\//i.test(ua) ? "Chrome" :
    /Safari\//i.test(ua) && !/Chrome/i.test(ua) ? "Safari" :
    /Firefox\//i.test(ua) ? "Firefox" : "Otro";

  const os =
    /Windows/i.test(ua) ? "Windows" :
    /Android/i.test(ua) ? "Android" :
    /iPhone|iPad|iPod/i.test(ua) ? "iOS" :
    /Mac OS X/i.test(ua) ? "macOS" :
    /Linux/i.test(ua) ? "Linux" : "Otro";

  /* ---------- almacenamiento ---------- */
  function readEvents() {
    try {
      const raw = localStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function writeEvents(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX_EVENTS)));
    } catch {}
  }

  const event = {
    id: uid("e_"),
    ts: new Date().toISOString(),
    path,
    source,
    label,
    medium: utmMedium || "",
    campaign: utmCampaign || "",
    ref: document.referrer ? safeHost(document.referrer) : "",
    device,
    os,
    browser,
    lang: navigator.language || "",
    screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    vid,
    sid,
    newVisitor: isNewVisitor,
    country: "",
    cc: "",
    city: "",
    region: ""
  };

  function safeHost(url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
  }

  /* ---------- geolocalización aproximada por IP ---------- */
  function cachedGeo() {
    try {
      const g = JSON.parse(sessionStorage.getItem(GEO_KEY) || "null");
      return g && g.cc ? g : null;
    } catch {
      return null;
    }
  }

  function applyGeo(geo) {
    if (!geo) return;
    event.country = geo.country || "";
    event.cc = (geo.cc || "").toUpperCase();
    event.city = geo.city || "";
    event.region = geo.region || "";
    const list = readEvents();
    const idx = list.findIndex((e) => e.id === event.id);
    if (idx > -1) {
      list[idx] = Object.assign(list[idx], {
        country: event.country, cc: event.cc, city: event.city, region: event.region
      });
      writeEvents(list);
    }
  }

  async function lookupGeo() {
    const cached = cachedGeo();
    if (cached) return applyGeo(cached);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch("https://ipwho.is/", { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || data.success === false) return;
      const geo = {
        country: data.country || "",
        cc: data.country_code || "",
        city: data.city || "",
        region: data.region || ""
      };
      try { sessionStorage.setItem(GEO_KEY, JSON.stringify(geo)); } catch {}
      applyGeo(geo);
    } catch {
      /* sin geolocalización: la visita se registra igual */
    }
  }

  /* ---------- envío al colector (opcional) ---------- */
  function send(payload) {
    if (!endpoint) return;
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
      } else {
        fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true
        }).catch(() => {});
      }
    } catch {}
  }

  /* ---------- registrar ---------- */
  const list = readEvents();
  list.push(event);
  writeEvents(list);
  send(event);
  lookupGeo();

  /* ---------- API pública ---------- */
  window.FLAnalytics = {
    events: readEvents,
    clear() {
      try { localStorage.removeItem(KEY); } catch {}
    },
    track(name, data) {
      const extra = {
        id: uid("e_"),
        ts: new Date().toISOString(),
        path,
        type: "event",
        name,
        source,
        label,
        device,
        vid,
        sid,
        meta: data || {}
      };
      const all = readEvents();
      all.push(extra);
      writeEvents(all);
      send(extra);
    }
  };
})();
