/* =========================================================
   Reels · Free Leash
   Compone el reel en un canvas y lo graba con MediaRecorder
   (MP4 si el navegador lo soporta; si no, WebM).
   ========================================================= */
const COLORS = {
  verde: { name: "Verde lima", nameEn: "Lime green", hex: "#C6F135", bright: "#C6F135", on: "#0E1116", img: "assets/img/verde.jpg" },
  azul:  { name: "Azul rey", nameEn: "Royal blue", hex: "#2E6BE6", bright: "#9CBAFF", on: "#FFFFFF", img: "assets/img/azul.jpg" },
  rosa:  { name: "Rosa fucsia", nameEn: "Fuchsia pink", hex: "#E31C79", bright: "#FF8FC4", on: "#FFFFFF", img: "assets/img/rosa.jpg" },
  navy:  { name: "Azul marino", nameEn: "Navy", hex: "#1E2A44", bright: "#B7C6FF", on: "#FFFFFF", img: "assets/img/navy.jpg" },
  negro: { name: "Negro", nameEn: "Black", hex: "#141518", bright: "#C9CDD4", on: "#FFFFFF", img: "assets/img/negro.jpg" }
};

/* Tres versiones de copy por idioma: mismo producto, distintos ganchos */
const VERSIONS = {
  es: {
    v1: {
      label: "V1 · Directo",
      headline: "Suelta las manos.\nNo el control.",
      short: "Manos libres,\nde verdad",
      sub: "Cinturón + bolso + correa elástica",
      badge: "3 en 1",
      caption: "Pasea con las manos libres."
    },
    v2: {
      label: "V2 · Problema",
      headline: "Tu perro tira\ny tú vas de un brazo",
      short: "Se acabó\nel tirón",
      sub: "La correa de cintura cambia el paseo",
      badge: "Antishock",
      caption: "Si tu perro tira, esto es para ti."
    },
    v3: {
      label: "V3 · Beneficio",
      headline: "Camina, escribe\no empuja el coche",
      short: "Libre para\ntodo lo demás",
      sub: "Manos libres con tu perro seguro",
      badge: "Envío gratis",
      caption: "Café en una mano, perro seguro en la cadera."
    }
  },
  en: {
    v1: {
      label: "V1 · Direct",
      headline: "Hands free.\nStill in control.",
      short: "Hands free,\nfor real",
      sub: "Belt + pouch + bungee leash",
      badge: "3 in 1",
      caption: "Walk your dog hands-free."
    },
    v2: {
      label: "V2 · Problem",
      headline: "Your dog pulls,\nyou hold on with one arm",
      short: "No more\npulling",
      sub: "A waist leash changes the walk",
      badge: "Shock absorbing",
      caption: "If your dog pulls, this is for you."
    },
    v3: {
      label: "V3 · Benefit",
      headline: "Walk, text\nor push the stroller",
      short: "Free for\nthe rest",
      sub: "Hands-free with your dog safe",
      badge: "Free shipping",
      caption: "Coffee in one hand, dog secure at your hip."
    }
  }
};

const CHIPS = {
  es: ["Manos libres reales", "Antishock 57–110 cm", "Reflectante de noche"],
  en: ["Truly hands-free", "Shock absorbing 57–110 cm", "Reflective at night"]
};

const I18N = {
  es: {
    "docTitle": "Reels por color y formato · Free Leash",
    "nav.panel": "Panel", "nav.shop": "Ver tienda",
    "ui.title": "Reels por color",
    "ui.subtitle": "Genera el video en el formato que necesites con el color del producto elegido.",
    "ui.color": "Color del producto",
    "color.verde": "Verde lima", "color.azul": "Azul rey", "color.rosa": "Rosa fucsia", "color.navy": "Azul marino", "color.negro": "Negro",
    "ui.source": "Fuente visual", "src.video": "Video de campaña", "src.fotos": "Fotos del producto",
      "ui.format": "Formato",
    "format.reels": "Reels / TikTok / Stories", "format.feed": "Feed Instagram",
    "format.square": "Feed cuadrado", "format.wide": "YouTube / Web",
    "ui.version": "Versión del copy",
    "ui.headline": "Titular propio (opcional)",
    "ui.headlinePlaceholder": "Escribe otro gancho. Enter para partir la línea.",
    "ui.template": "Plantilla", "ui.duration": "Duración", "ui.clip": "Clip de fondo",
    "tpl.oferta": "Oferta con precio", "tpl.manos": "Manos libres", "tpl.producto": "Solo producto",
    "dur.6": "6 segundos", "dur.10": "10 segundos", "dur.15": "15 segundos",
    "clip.1": "Campaña 1 · paseo", "clip.2": "Campaña 2 · producto",
    "btn.preview": "Reproducir vista previa",
    "btn.record": "Grabar y descargar reel",
    "btn.recordAll": "Grabar las 3 versiones",
    "btn.poster": "Descargar portada PNG",
    "btn.copy": "Copiar texto del post",
    "ui.help": "Cómo usarlo",
    "ver1": "Directo", "ver2": "Problema", "ver3": "Beneficio",
    "taxLabel": "impuestos incluidos",
    "cardDesc": "Bolso + correa reflectante",
    "cardTitle": "Free Leash 3 en 1",
    "helpList": [
      "Elige el color del producto: cambia el acento, el degradado y la tarjeta.",
      "Elige la fuente visual: video de campaña o fotos de producto (rotan los cuatro colores).",
      "Selecciona la versión y el idioma: V1 directa, V2 con panel de color, V3 con píldoras de beneficios.",
      "Selecciona el formato (9:16, 4:5, 1:1 o 16:9) y la plantilla.",
      "Pulsa Grabar y descargar reel. La grabación dura lo mismo que el video elegido.",
      "Para Instagram o TikTok usa el archivo MP4 si tu navegador lo genera; si descarga WebM, conviértelo."
    ]
  },
  en: {
    "docTitle": "Reels by color and format · Free Leash",
    "nav.panel": "Panel", "nav.shop": "Shop",
    "ui.title": "Reels by color",
    "ui.subtitle": "Generate the video in the format you need with the chosen product color.",
    "ui.color": "Product color",
    "color.verde": "Lime green", "color.azul": "Royal blue", "color.rosa": "Fuchsia pink", "color.navy": "Navy", "color.negro": "Black",
    "ui.source": "Visual source", "src.video": "Campaign video", "src.fotos": "Product photos",
      "ui.format": "Format",
    "format.reels": "Reels / TikTok / Stories", "format.feed": "Instagram feed",
    "format.square": "Square feed", "format.wide": "YouTube / Web",
    "ui.version": "Copy version",
    "ui.headline": "Custom headline (optional)",
    "ui.headlinePlaceholder": "Write another hook. Press Enter to break the line.",
    "ui.template": "Template", "ui.duration": "Duration", "ui.clip": "Background clip",
    "tpl.oferta": "Price offer", "tpl.manos": "Hands free", "tpl.producto": "Product only",
    "dur.6": "6 seconds", "dur.10": "10 seconds", "dur.15": "15 seconds",
    "clip.1": "Campaign 1 · walk", "clip.2": "Campaign 2 · product",
    "btn.preview": "Play preview",
    "btn.record": "Record and download reel",
    "btn.recordAll": "Record all 3 versions",
    "btn.poster": "Download PNG cover",
    "btn.copy": "Copy post text",
    "ui.help": "How to use",
    "ver1": "Direct", "ver2": "Problem", "ver3": "Benefit",
    "taxLabel": "taxes included",
    "cardDesc": "Pouch + reflective leash",
    "cardTitle": "Free Leash 3-in-1",
    "helpList": [
      "Pick the product color: it changes the accent, gradient and product card.",
      "Pick the visual source: campaign video or product photos (cycles through the four colors).",
      "Pick a version and language: V1 direct, V2 color panel, V3 benefit chips.",
      "Pick the format (9:16, 4:5, 1:1 or 16:9) and the template.",
      "Press Record and download reel. Recording takes as long as the chosen duration.",
      "For Instagram or TikTok use the MP4 file if your browser records it; otherwise convert the WebM."
    ]
  }
};

const state = {
  lang: "es",
  color: "verde",
  ratio: "9:16",
  W: 1080,
  H: 1920,
  template: "oferta",
  version: "v1",
  customHeadline: "",
  duration: 10,
  clip: "assets/video/campana-1.mp4",
  source: "video"
};

const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.es[key] || "";
const colorName = (key = state.color) => (state.lang === "en" ? COLORS[key].nameEn : COLORS[key].name);
const currentVersions = () => VERSIONS[state.lang] || VERSIONS.es;

const $ = (s) => document.querySelector(s);
const canvas = $("#canvas");
const ctx = canvas.getContext("2d");
const video = $("#sourceVideo");
const productImgs = {};

/* ---------- utilidades ---------- */
const hexToRgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(text, maxWidth, font) {
  ctx.font = font;
  const lines = [];
  String(text).split("\n").forEach((paragraph) => {
    const words = paragraph.split(" ").filter(Boolean);
    let line = "";
    words.forEach((w) => {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
  });
  return lines.length ? lines : [""];
}

function drawLabel(text, x, y, size, color, weight = 800, align = "left", family = "Manrope, Segoe UI, sans-serif") {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

/* ---------- composición ---------- */
function drawCoverFrame() {
  const { W, H } = state;
  if (video.readyState >= 2 && video.videoWidth) {
    const vw = video.videoWidth, vh = video.videoHeight;
    const scale = Math.max(W / vw, H / vh);
    const w = vw * scale, h = vh * scale;
    ctx.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);
  } else {
    ctx.fillStyle = "#11151C";
    ctx.fillRect(0, 0, W, H);
  }
}

function drawScrims() {
  const { W, H } = state;
  const theme = COLORS[state.color];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(8,10,14,.66)");
  g.addColorStop(0.38, "rgba(8,10,14,.14)");
  g.addColorStop(0.62, "rgba(8,10,14,.52)");
  g.addColorStop(0.80, "rgba(8,10,14,.88)");
  g.addColorStop(1, "rgba(8,10,14,.97)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.15, H * 0.26, 10, W * 0.15, H * 0.26, Math.max(W, H) * 0.6);
  glow.addColorStop(0, hexToRgba(theme.hex, 0.35));
  glow.addColorStop(0.55, hexToRgba(theme.hex, 0.05));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

function drawBrand(x, y, u, color = "#FFFFFF", dotColor) {
  const dot = 14 * u;
  ctx.fillStyle = dotColor || COLORS[state.color].hex;
  ctx.beginPath();
  ctx.arc(x + dot / 2, y - 10 * u, dot / 2, 0, Math.PI * 2);
  ctx.fill();
  drawLabel("FREE LEASH", x + dot + 12 * u, y, 30 * u, color, 800);
}

function drawPricePill(x, y, u, opts = {}) {
  const theme = COLORS[state.color];
  const bg = opts.bg || theme.hex;
  const fg = opts.fg || theme.on;
  const h = 104 * u;
  const label = "$20.00";
  const sub = t("taxLabel");
  ctx.font = `800 ${56 * u}px Manrope, Segoe UI, sans-serif`;
  const wLabel = ctx.measureText(label).width;
  ctx.font = `600 ${24 * u}px Manrope, Segoe UI, sans-serif`;
  const wSub = ctx.measureText(sub).width;
  const w = 48 * u + wLabel + 22 * u + wSub + 44 * u;

  ctx.fillStyle = bg;
  roundRect(x, y, w, h, h / 2);
  ctx.fill();

  ctx.textBaseline = "middle";
  drawLabel(label, x + 34 * u, y + h / 2 + 2 * u, 56 * u, fg, 800);
  ctx.font = `600 ${24 * u}px Manrope, Segoe UI, sans-serif`;
  ctx.fillStyle = hexToRgba(fg, 0.8);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(sub, x + 34 * u + wLabel + 18 * u, y + h / 2 + 2 * u);
  ctx.textBaseline = "alphabetic";
  return { w, h };
}

function drawProductCard(x, y, w, h, u, opts = {}) {
  const theme = COLORS[state.color];
  const img = productImgs[state.color];
  const pad = 16 * u;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.35)";
  ctx.shadowBlur = 30 * u;
  ctx.shadowOffsetY = 12 * u;
  ctx.fillStyle = "rgba(255,255,255,.96)";
  roundRect(x, y, w, h, 26 * u);
  ctx.fill();
  ctx.restore();

  const box = h - pad * 2;
  if (img && img.complete && img.naturalWidth) {
    ctx.save();
    roundRect(x + pad, y + pad, box, box, 18 * u);
    ctx.clip();
    ctx.fillStyle = "#F1F0EA";
    ctx.fillRect(x + pad, y + pad, box, box);
    const s = Math.min(box / img.naturalWidth, box / img.naturalHeight);
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    ctx.drawImage(img, x + pad + (box - iw) / 2, y + pad + (box - ih) / 2, iw, ih);
    ctx.restore();
  }

  const tx = x + pad + box + 20 * u;
  const maxW = w - (box + pad * 2 + 20 * u);
  let ty = y + pad + 26 * u;

  const titleLines = wrapLines(t("cardTitle"), maxW, `800 ${27 * u}px Manrope, Segoe UI, sans-serif`).slice(0, 2);
  titleLines.forEach((l) => {
    drawLabel(l, tx, ty, 27 * u, "#0E1116", 800);
    ty += 31 * u;
  });
  drawLabel(colorName(), tx, ty + 2 * u, 23 * u, "#6B7079", 600);
  ty += 30 * u;
  drawLabel(t("cardDesc"), tx, ty + 2 * u, 20 * u, "#8B9098", 600);

  if (opts.price !== false) {
    drawLabel("$20.00", x + w - pad, y + h - pad - 14 * u, 34 * u, "#0E1116", 800, "right");
  }
  return { tx };
}

function drawHeadline(text, x, y, maxW, size, u, color = "#FFFFFF") {
  const lines = wrapLines(text, maxW, `800 ${size}px Manrope, Segoe UI, sans-serif`);
  const lh = size * 1.04;
  lines.forEach((line, i) => {
    const yy = y + i * lh;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 22 * u;
    drawLabel(line, x, yy, size, color, 800);
    ctx.restore();
  });
  return y + (lines.length - 1) * lh;
}

/* Tira de colores: miniatura real de cada color del producto */
function drawColorStrip(x, y, u, opts = {}) {
  const size = (opts.size || 84) * u;
  const gap = 12 * u;
  const keys = Object.keys(COLORS);

  if (opts.shelf !== false) {
    const totalW = keys.length * size + (keys.length - 1) * gap;
    ctx.fillStyle = "rgba(8,10,14,.45)";
    roundRect(x - 14 * u, y - 14 * u, totalW + 28 * u, size + 28 * u, 26 * u);
    ctx.fill();
  }

  keys.forEach((k, i) => {
    const cx = x + i * (size + gap);
    const img = productImgs[k];
    const active = k === state.color;

    ctx.save();
    roundRect(cx, y, size, size, 20 * u);
    ctx.clip();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(cx, y, size, size);
    if (img && img.complete && img.naturalWidth) {
      // Ajuste completo: se ve el producto entero con su color
      const pad2 = 6 * u;
      const box = size - pad2 * 2;
      const s = Math.min(box / img.naturalWidth, box / img.naturalHeight);
      const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      ctx.globalAlpha = active ? 1 : 0.85;
      ctx.drawImage(img, cx + (size - iw) / 2, y + (size - ih) / 2, iw, ih);
    }
    ctx.restore();

    ctx.lineWidth = (active ? 4 : 2) * u;
    ctx.strokeStyle = active ? "#FFFFFF" : "rgba(255,255,255,.5)";
    roundRect(cx, y, size, size, 20 * u);
    ctx.stroke();

    if (active) {
      ctx.fillStyle = COLORS[k].hex;
      ctx.beginPath();
      ctx.arc(cx + size - 13 * u, y + 13 * u, 9 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return { width: keys.length * (size + gap) - gap, height: size };
}

/* Píldoras de beneficios (versión V3) */
function drawChips(items, x, y, maxW, u, theme) {
  const h = 58 * u;
  let cy = y;
  items.forEach((txt) => {
    ctx.font = `700 ${25 * u}px Manrope, Segoe UI, sans-serif`;
    const w = Math.min(maxW, ctx.measureText(txt).width + 74 * u);
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.18)";
    ctx.shadowBlur = 16 * u;
    ctx.fillStyle = "rgba(255,255,255,.95)";
    roundRect(x, cy, w, h, h / 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = theme.hex;
    ctx.beginPath();
    ctx.arc(x + 27 * u, cy + h / 2, 7 * u, 0, Math.PI * 2);
    ctx.fill();
    drawLabel(txt, x + 46 * u, cy + h / 2 + 9 * u, 25 * u, "#0E1116", 700);
    cy += h + 12 * u;
  });
  return cy - y;
}

function drawProductoHero(u) {
  const { W, H, color } = state;
  const img = productImgs[color];
  const top = H * 0.44;
  if (img && img.complete && img.naturalWidth) {
    ctx.fillStyle = "#F4F3ED";
    ctx.fillRect(0, top, W, H - top);
    const boxW = W, boxH = H - top;
    const s = Math.max(boxW / img.naturalWidth, boxH / img.naturalHeight);
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    ctx.save();
    ctx.globalAlpha = 0.98;
    ctx.drawImage(img, (W - iw) / 2, top + (boxH - ih) / 2, iw, ih);
    ctx.restore();

    const fade = ctx.createLinearGradient(0, top, 0, top + 120 * u);
    fade.addColorStop(0, "rgba(244,243,237,.95)");
    fade.addColorStop(1, "rgba(244,243,237,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, top, W, 120 * u);
  }
}

function copyFor(template) {
  const v = currentVersions()[state.version] || currentVersions().v1;
  const custom = state.customHeadline.trim();
  return {
    headline: custom || (template === "producto" ? v.short : v.headline),
    sub: v.sub,
    badge: v.badge
  };
}

function drawVersionBadge(text, rightX, y, u) {
  if (!text) return;
  ctx.font = `800 ${22 * u}px Manrope, Segoe UI, sans-serif`;
  const w = ctx.measureText(text).width + 36 * u;
  const h = 44 * u;
  ctx.fillStyle = "rgba(255,255,255,.94)";
  roundRect(rightX - w, y - h + 6 * u, w, h, h / 2);
  ctx.fill();
  drawLabel(text, rightX - w / 2, y - 9 * u, 22 * u, "#0E1116", 800, "center");
}

/* Reel hecho con las fotos de producto: fondo de color, foto grande
   y rotación por los cuatro colores. */
function drawPhotoFrame(u, pad, copy) {
  const { W, H } = state;
  const portrait = W <= H;
  const story = H / W > 1.6;
  const keys = Object.keys(COLORS);
  const start = keys.indexOf(state.color);
  const idx = (start + Math.floor(performance.now() / 2600)) % keys.length;
  const key = keys[idx];
  const cTheme = COLORS[key];
  const img = productImgs[key];

  const bg = ctx.createLinearGradient(0, 0, portrait ? 0 : W, H);
  bg.addColorStop(0, cTheme.hex);
  bg.addColorStop(0.55, "#14171E");
  bg.addColorStop(1, "#0B0D12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const halo = ctx.createRadialGradient(W * 0.5, H * 0.4, 0, W * 0.5, H * 0.4, Math.max(W, H) * 0.7);
  halo.addColorStop(0, hexToRgba(cTheme.hex, 0.55));
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  let px, py, pw, ph;
  if (portrait) {
    px = pad;
    pw = W - pad * 2;
    py = H * 0.29;
    ph = H * 0.40;
  } else {
    pw = W * 0.4;
    ph = H * 0.6;
    px = W - pad - pw;
    py = H * 0.2;
  }

  const zoom = 1 + 0.02 * Math.sin(performance.now() / 1400);
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.4)";
  ctx.shadowBlur = 44 * u;
  ctx.shadowOffsetY = 18 * u;
  ctx.fillStyle = "#FFFFFF";
  roundRect(px, py, pw, ph, 40 * u);
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(px, py, pw, ph, 40 * u);
  ctx.clip();
  if (img && img.complete && img.naturalWidth) {
    const inner = 24 * u;
    const boxW = pw - inner * 2, boxH = ph - inner * 2;
    const s = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight) * zoom;
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    ctx.drawImage(img, px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih);
  }
  ctx.restore();

  drawBrand(pad, 110 * u, u, "#FFFFFF", cTheme.bright);
  drawVersionBadge(copy.badge, W - pad, 110 * u, u);

  if (portrait) {
    drawHeadline(copy.headline, pad, H * 0.155, W - pad * 2, 82 * u, u);
    const baseY = py + ph;
    drawLabel(colorName(key), pad, baseY + 62 * u, 34 * u, cTheme.bright, 800);
    if (state.template !== "manos") drawPricePill(pad, baseY + 96 * u, u, { bg: cTheme.hex, fg: cTheme.on });
    drawPhotoDots(W / 2, baseY + 236 * u, u, keys, idx);
  } else {
    drawHeadline(copy.headline, pad, H * 0.24, W - pw - pad * 2, 78 * u, u, "#FFFFFF");
    drawLabel(colorName(key), pad, H * 0.24 + 210 * u, 30 * u, cTheme.bright, 800);
    if (state.template !== "manos") drawPricePill(pad, H * 0.24 + 250 * u, u, { bg: cTheme.hex, fg: cTheme.on });
    drawPhotoDots(pad + 120 * u, H - 150 * u, u, keys, idx);
  }

  if (!story) drawLabel("@freeleash · freeleash.shop", W / 2, H - 46 * u, 26 * u, "rgba(255,255,255,.7)", 600, "center");
}

function drawPhotoDots(cx, y, u, keys, idx) {
  const r = 9 * u, gap = 30 * u;
  const totalW = keys.length * gap;
  keys.forEach((k, i) => {
    const x = cx - totalW / 2 + gap / 2 + i * gap;
    ctx.beginPath();
    ctx.arc(x, y, i === idx ? r * 1.25 : r * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = i === idx ? "#FFFFFF" : "rgba(255,255,255,.35)";
    ctx.fill();
  });
}

function drawFrame() {
  const { W, H, template } = state;
  const u = Math.min(W, H) / 1080;
  const pad = (W > H ? 80 : 72) * u;
  const theme = COLORS[state.color];
  const copy = copyFor(template);
  // Zona segura: la UI de Instagram/TikTok tapa la parte inferior
  const story = H / W > 1.6;
  const bottomSafe = H * (story ? 0.15 : 0.09);

  ctx.clearRect(0, 0, W, H);

  if (state.source === "fotos") {
    drawPhotoFrame(u, pad, copy);
    return;
  }

  drawCoverFrame();
  drawScrims();

  if (template === "producto" && W <= H) {
    drawProductoHero(u);
    drawBrand(pad, 110 * u, u);
    drawVersionBadge(copy.badge, W - pad, 110 * u, u);
    drawHeadline(copy.headline, pad, 200 * u, W - pad * 2, 74 * u, u);

    const fade = ctx.createLinearGradient(0, H * 0.60, 0, H);
    fade.addColorStop(0, "rgba(8,10,14,0)");
    fade.addColorStop(1, "rgba(8,10,14,.88)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, H * 0.60, W, H * 0.40);

    drawColorStrip(pad, H - bottomSafe - 250 * u, u, { size: 84 });
    drawLabel(colorName(), pad, H - bottomSafe - 110 * u, 38 * u, theme.bright, 800);
    drawLabel("$20.00", pad, H - bottomSafe - 8 * u, 76 * u, "#FFFFFF", 800);
    if (!story) drawLabel(`${t("taxLabel")} · ${state.lang === "en" ? "free shipping" : "envío gratis"}`, pad + ctx.measureText("$20.00").width + 16 * u, H - bottomSafe - 10 * u, 26 * u, "rgba(255,255,255,.78)", 600);
    return;
  }

  /* ---------- V2: panel de color (ángulo "problema") ---------- */
  if (state.version === "v2" && W > H) {
    const pw = W * 0.42;
    ctx.fillStyle = theme.hex;
    ctx.fillRect(W - pw, 0, pw, H);
    const pg = ctx.createLinearGradient(W - pw, 0, W, H);
    pg.addColorStop(0, "rgba(255,255,255,.12)");
    pg.addColorStop(1, "rgba(0,0,0,.18)");
    ctx.fillStyle = pg;
    ctx.fillRect(W - pw, 0, pw, H);

    drawBrand(pad, 110 * u, u);
    drawVersionBadge(copy.badge, W - 40 * u, 110 * u, u);

    const px = W - pw + 46 * u;
    const colW = pw - 92 * u;
    const headSize = 70 * u;
    const yEnd = drawHeadline(copy.headline, px, 210 * u + headSize, colW, headSize, u, theme.on);
    drawLabel(copy.sub, px, yEnd + 58 * u, 28 * u, hexToRgba(theme.on, 0.85), 600);
    if (template === "oferta") drawPricePill(px, yEnd + 90 * u, u, { bg: "#FFFFFF", fg: "#0E1116" });

    const cardW = colW, cardH = 230 * u;
    const cardY = H - 40 * u - cardH;
    const hasCard = cardY > yEnd + 240 * u;
    if (hasCard) drawProductCard(px, cardY, cardW, cardH, u, { price: template !== "manos" });
    const stripSize = 64 * u;
    const stripY = hasCard ? cardY - stripSize - 26 * u : H - 40 * u - stripSize;
    drawColorStrip(px, stripY, u, { size: 76 });
    drawLabel("@freeleash · freeleash.shop", pad, H - 22 * u, 22 * u, "rgba(255,255,255,.72)", 600);
    return;
  }

  if (W > H) {
    /* ---------- horizontal 16:9 ---------- */
    const colW = W * 0.56;
    drawBrand(pad, 110 * u, u);
    drawVersionBadge(copy.badge, W - pad, 110 * u, u);
    const headSize = 92 * u;
    const yEnd = drawHeadline(copy.headline, pad, 210 * u + headSize, colW - pad, headSize, u);
    let cursor = yEnd + 96 * u;
    if (state.version === "v3") {
      drawChips(CHIPS[state.lang], pad, yEnd + 46 * u, colW - pad, u, theme);
    } else {
      drawLabel(copy.sub, pad, cursor, 34 * u, "#E8EAED", 600);
      if (template === "oferta") drawPricePill(pad, yEnd + 150 * u, u);
    }

    const cardW = W * 0.36, cardH = 300 * u;
    drawProductCard(W - pad - cardW, H - pad - 40 * u - cardH, cardW, cardH, u, { price: template !== "manos" });
    drawColorStrip(pad, H - 206 * u, u, { size: 96 });
    drawLabel("@freeleash · freeleash.shop", pad, H - 56 * u, 26 * u, "rgba(255,255,255,.72)", 600);
    return;
  }

  /* ---------- V2: panel de color (vertical) ---------- */
  if (state.version === "v2") {
    const py = H * 0.55;
    ctx.fillStyle = theme.hex;
    ctx.fillRect(0, py, W, H - py);
    const pg = ctx.createLinearGradient(0, py, 0, H);
    pg.addColorStop(0, "rgba(255,255,255,.14)");
    pg.addColorStop(1, "rgba(0,0,0,.18)");
    ctx.fillStyle = pg;
    ctx.fillRect(0, py, W, H - py);

    drawBrand(pad, 110 * u, u);
    drawVersionBadge(copy.badge, W - pad, 110 * u, u);

    const headSize = 84 * u;
    const yEnd = drawHeadline(copy.headline, pad, py + headSize + 46 * u, W - pad * 2, headSize, u, theme.on);
    drawLabel(copy.sub, pad, yEnd + 56 * u, 30 * u, hexToRgba(theme.on, 0.85), 600);

    let pillBottom = yEnd + 56 * u;
    if (template === "oferta") {
      const pill = drawPricePill(pad, yEnd + 84 * u, u, { bg: "#FFFFFF", fg: "#0E1116" });
      pillBottom = yEnd + 84 * u + pill.h;
    }

    const cardH = 200 * u;
    const cardY = H - bottomSafe - cardH;
    const hasCard = cardY > pillBottom + 26 * u;
    if (hasCard) {
      drawProductCard(pad, cardY, W - pad * 2, cardH, u, { price: template !== "manos" });
    }
    const stripSize = 88 * u;
    const stripY = hasCard ? cardY - stripSize - 34 * u : pillBottom + 24 * u;
    if (stripY + stripSize + 30 * u < H - 76 * u) drawColorStrip(pad, stripY, u, { size: 88 });
    if (!story) drawLabel("@freeleash · freeleash.shop", W / 2, H - 56 * u, 26 * u, hexToRgba(theme.on, 0.72), 600, "center");
    return;
  }

  /* ---------- vertical 9:16 / 4:5 / 1:1 ---------- */
  const headSize = H / W > 1.6 ? 96 * u : 84 * u;
  const headTop = H > W * 1.5 ? H * 0.26 : H * 0.16;

  drawBrand(pad, 110 * u, u);
  drawVersionBadge(copy.badge, W - pad, 110 * u, u);
  const yEnd = drawHeadline(copy.headline, pad, headTop, W - pad * 2, headSize, u);
  let cursor = yEnd + 140 * u;
  if (state.version === "v3") {
    const chipsH = drawChips(CHIPS[state.lang], pad, yEnd + 44 * u, W - pad * 2, u, theme);
    cursor = yEnd + 44 * u + chipsH + 26 * u;
  } else {
    drawLabel(copy.sub, pad, yEnd + 84 * u, 32 * u, "#E8EAED", 600);
  }

  // La versión V3 ya lleva el precio en la tarjeta: sin píldora para dejar sitio a los colores
  if (template === "oferta" && state.version !== "v3") {
    const pill = drawPricePill(pad, cursor, u);
    cursor += pill.h + 30 * u;
  }

  const cardW = W - pad * 2;
  const cardH = 210 * u;
  const cardTop = H - bottomSafe - cardH;

  // Tira de colores por encima de la tarjeta, adaptada al espacio libre
  const gap = 26 * u, shelf = 28 * u;
  const avail = cardTop - gap - cursor;
  const stripSize = avail >= (104 + 28 + 12) * u ? 104 : avail >= (84 + 28 + 8) * u ? 84 : avail >= (62 + 28 + 8) * u ? 62 : 0;
  if (stripSize) drawColorStrip(pad, cardTop - gap - stripSize * u - 14 * u, u, { size: stripSize });

  drawProductCard(pad, cardTop, cardW, cardH, u, { price: template === "oferta" });

  if (!story) drawLabel("@freeleash · freeleash.shop", W / 2, H - 70 * u, 26 * u, "rgba(255,255,255,.72)", 600, "center");
}

/* ---------- bucle de dibujo ---------- */
let rafId = null;
function loop() {
  drawFrame();
  rafId = requestAnimationFrame(loop);
}
function startLoop() {
  if (!rafId) loop();
}
function stopLoop() {
  cancelAnimationFrame(rafId);
  rafId = null;
}

/* ---------- formato / controles ---------- */
function applySize() {
  canvas.width = state.W;
  canvas.height = state.H;
  $("#sizeBadge").textContent = `${state.ratio} · ${state.W}×${state.H}`;
  drawFrame();
  updateFormatNote();
}

function updateFormatNote() {
  const el = $("#formatNote");
  if (!el) return;
  const kind = pickMime();
  const ext = kind.includes("mp4") ? "MP4 (H.264)" : "WebM";
  el.innerHTML = state.lang === "en"
    ? `Will download as <strong>${ext}</strong>. ${kind.includes("mp4")
        ? "Compatible with Instagram, TikTok and YouTube."
        : "Instagram and TikTok require MP4: record from an updated Chrome or convert the file."} Recording lasts ${state.duration} s and this tab must stay visible.`
    : `Se descargará en <strong>${ext}</strong>. ${kind.includes("mp4")
        ? "Compatible con Instagram, TikTok y YouTube."
        : "Instagram y TikTok piden MP4: graba desde Chrome actualizado o convierte el archivo."} La grabación dura ${state.duration} s y debes mantener esta pestaña visible.`;
}

function pickMime() {
  const candidates = [
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];
  if (typeof MediaRecorder === "undefined") return "video/webm";
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) || "video/webm";
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("is-show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("is-show"), 2800);
}

function download(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- grabación ---------- */
let recording = false;

async function record(opts = {}) {
  if (recording && !opts.fromQueue) return;
  if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
    toast(state.lang === "en" ? "This browser cannot record the canvas. Try Chrome or Edge." : "Este navegador no permite grabar el canvas. Prueba con Chrome o Edge.");
    return;
  }
  recording = true;
  const btn = $("#recordBtn");
  const btnAll = $("#recordAllBtn");
  btn.disabled = true;
  if (btnAll) btnAll.disabled = true;
  const bar = $("#progress");
  const fill = bar.querySelector("span");
  bar.hidden = false;
  fill.style.width = "0%";

  try {
    const mime = pickMime();
    const stream = canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 9_000_000 });
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise((res) => { rec.onstop = res; });

    video.currentTime = 0;
    video.loop = true;
    video.play().catch(() => {});   // no bloquea la grabación si el navegador no reproduce
    startLoop();
    rec.start(120);

    const total = state.duration * 1000;
    const t0 = Date.now();
    await new Promise((res) => {
      const iv = setInterval(() => {
        fill.style.width = `${clamp((Date.now() - t0) / total, 0, 1) * 100}%`;
      }, 100);
      setTimeout(() => { clearInterval(iv); fill.style.width = "100%"; res(); }, total);
    });

    rec.stop();
    await Promise.race([stopped, sleep(4000)]);
    video.pause();

    const ext = mime.includes("mp4") ? "mp4" : "webm";
    const blob = new Blob(chunks, { type: mime.split(";")[0] });
    if (!blob.size) throw new Error("la grabación quedó vacía");
    download(blob, `freeleash-${state.ratio.replace(":", "x")}-${state.color}-${state.template}-${state.version}-${state.lang}.${ext}`);
    const size = blob.size >= 1048576 ? `${(blob.size / 1048576).toFixed(1)} MB` : `${Math.round(blob.size / 1024)} KB`;
    if (!opts.quiet) toast(state.lang === "en" ? `Reel ${state.version.toUpperCase()} ready: ${size} (${ext.toUpperCase()})` : `Reel ${state.version.toUpperCase()} listo: ${size} (${ext.toUpperCase()})`);
    return blob;
  } catch (err) {
    toast((state.lang === "en" ? "Could not record " : "No se pudo grabar ") + state.version.toUpperCase() + ": " + err.message);
    return null;
  } finally {
    recording = false;
    btn.disabled = false;
    if (btnAll) btnAll.disabled = false;
    bar.hidden = true;
    fill.style.width = "0%";
  }
}

/* Graba las tres versiones seguidas con el color, formato y plantilla actuales */
async function recordAllVersions() {
  if (recording) return;
  const keys = Object.keys(currentVersions());
  const hint = $("#recordHint");
  for (let i = 0; i < keys.length; i++) {
    state.version = keys[i];
    syncVersionUI();
    drawFrame();
    if (hint) hint.textContent = `${state.lang === "en" ? "Recording" : "Grabando"} ${currentVersions()[keys[i]].label} (${i + 1}/${keys.length})…`;
    const blob = await record({ quiet: true, fromQueue: true });
    if (!blob) { if (hint) hint.textContent = state.lang === "en" ? "Recording interrupted" : "Grabación interrumpida"; return; }
    await sleep(500);
  }
  if (hint) hint.textContent = state.lang === "en" ? `3 versions downloaded (${state.duration} s each)` : `3 versiones descargadas (${state.duration} s cada una)`;
  toast(state.lang === "en" ? "Versions V1, V2 and V3 downloaded" : "Versiones V1, V2 y V3 descargadas");
}

/* ---------- portada PNG ---------- */
function downloadPoster() {
  drawFrame();
  canvas.toBlob((blob) => {
    if (!blob) return toast(state.lang === "en" ? "Could not generate the cover" : "No se pudo generar la portada");
    download(blob, `freeleash-cover-${state.ratio.replace(":", "x")}-${state.color}-${state.version}-${state.lang}.png`);
    toast(state.lang === "en" ? "Cover downloaded" : "Portada descargada");
  }, "image/png");
}

/* ---------- texto del post ---------- */
function copyCaption() {
  const v = currentVersions()[state.version] || currentVersions().v1;
  const text = state.lang === "en"
    ? `${v.caption} Free Leash 3-in-1 in ${colorName()}.
3-compartment pouch, shock-absorbing bungee leash and reflective stitching.
$20.00 taxes included · Free shipping.
#dogs #dogwalk #petlover #handsFreeLeash #freeleash`
    : `${v.caption} Free Leash 3 en 1 en ${colorName()}.
Bolso con 3 compartimentos, correa elástica antishock y costuras reflectantes.
$20.00 con impuestos incluidos · Envío gratis.
#perros #dogwalk #paseo #petlover #freeleash`;
  navigator.clipboard?.writeText(text).then(
    () => toast(state.lang === "en" ? "Post text copied" : "Texto del post copiado"),
    () => toast(state.lang === "en" ? "Could not copy the text" : "No se pudo copiar el texto")
  );
}

/* ---------- init ---------- */
function preloadProducts() {
  Object.entries(COLORS).forEach(([k, v]) => {
    const img = new Image();
    img.src = v.img;
    productImgs[k] = img;
  });
}

function bindUI() {
  $("#swatches").addEventListener("click", (e) => {
    const b = e.target.closest("[data-color]");
    if (!b) return;
    state.color = b.dataset.color;
    [...$("#swatches").querySelectorAll(".sw")].forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
    drawFrame();
  });

  $("#ratios").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ratio]");
    if (!b) return;
    state.ratio = b.dataset.ratio;
    state.W = Number(b.dataset.w);
    state.H = Number(b.dataset.h);
    [...$("#ratios").querySelectorAll(".chip")].forEach((el) => el.classList.toggle("is-active", el === b));
    applySize();
  });

  $("#langSwitch").addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (b) setLang(b.dataset.lang);
  });

  $("#sources").addEventListener("click", (e) => {
    const b = e.target.closest("[data-source]");
    if (!b) return;
    state.source = b.dataset.source;
    document.querySelectorAll("[data-source]").forEach((el) => {
      const on = el.dataset.source === state.source;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-pressed", String(on));
    });
    const clipGroup = $("#clipGroup");
    if (clipGroup) clipGroup.hidden = state.source === "fotos";
    drawFrame();
    updateFormatNote();
  });

  $("#versions").addEventListener("click", (e) => {
    const b = e.target.closest("[data-version]");
    if (!b) return;
    state.version = b.dataset.version;
    state.customHeadline = "";
    $("#headlineInput").value = "";
    syncVersionUI();
    drawFrame();
  });

  $("#headlineInput").addEventListener("input", (e) => {
    state.customHeadline = e.target.value;
    drawFrame();
  });

  $("#template").addEventListener("change", (e) => { state.template = e.target.value; drawFrame(); });
  $("#duration").addEventListener("change", (e) => { state.duration = Number(e.target.value); updateFormatNote(); });
  $("#clip").addEventListener("change", (e) => {
    state.clip = e.target.value;
    video.src = state.clip;
    video.load();
    video.play().then(() => video.pause()).catch(() => {});
  });

  $("#recordBtn").addEventListener("click", () => record());
  $("#recordAllBtn")?.addEventListener("click", recordAllVersions);
  $("#posterBtn").addEventListener("click", downloadPoster);
  $("#copyBtn").addEventListener("click", copyCaption);
  $("#previewBtn").addEventListener("click", async () => {
    if (video.paused) {
      video.currentTime = 0;
      video.loop = true;
      await video.play().catch(() => {});
      startLoop();
    } else {
      video.pause();
      stopLoop();
      drawFrame();
    }
  });
}

function syncVersionUI() {
  document.querySelectorAll("[data-version]").forEach((el) => {
    const on = el.dataset.version === state.version;
    el.classList.toggle("is-active", on);
    el.setAttribute("aria-pressed", String(on));
  });
  const hint = $("#versionHint");
  const v = currentVersions()[state.version];
  if (hint) hint.textContent = `${v.label}: ${v.caption}`;
}

/* Aplica el idioma a toda la interfaz */
function applyI18n() {
  document.documentElement.lang = state.lang;
  document.title = t("docTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const value = t(key);
    if (value) el.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const value = t(el.dataset.i18nPlaceholder);
    if (value) el.placeholder = value;
  });

  const help = $("#helpList");
  if (help) help.innerHTML = (I18N[state.lang].helpList || []).map((x) => `<li>${x}</li>`).join("");

  ["1", "2", "3"].forEach((n) => {
    const el = $(`#verLabel${n}`);
    if (el) el.textContent = t(`ver${n}`);
  });

  document.querySelectorAll("#langSwitch [data-lang]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang));
  });

  updateFormatNote();
  syncVersionUI();
}

function setLang(lang) {
  state.lang = lang === "en" ? "en" : "es";
  try { localStorage.setItem("fl_reels_lang", state.lang); } catch {}
  applyI18n();
  drawFrame();
}

window.FLReels = { state, record, recordAllVersions, drawFrame, pickMime, applySize, setLang };

(async function init() {
  try {
    const saved = localStorage.getItem("fl_reels_lang");
    if (saved === "en" || saved === "es") state.lang = saved;
  } catch {}

  preloadProducts();
  bindUI();
  applyI18n();
  if (document.fonts?.ready) await document.fonts.ready;
  video.src = state.clip;
  await new Promise((res) => {
    if (video.readyState >= 2) return res();
    video.addEventListener("loadeddata", res, { once: true });
    setTimeout(res, 2500);
  });
  applySize();
  startLoop();
})();
