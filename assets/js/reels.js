/* =========================================================
   Reels · Free Leash
   Compone el reel en un canvas y lo graba con MediaRecorder
   (MP4 si el navegador lo soporta; si no, WebM).
   ========================================================= */
const COLORS = {
  verde: { name: "Verde lima", hex: "#C6F135", bright: "#C6F135", on: "#0E1116", img: "assets/img/verde.jpg" },
  azul:  { name: "Azul rey",   hex: "#2E6BE6", bright: "#9CBAFF", on: "#FFFFFF", img: "assets/img/azul.jpg" },
  rosa:  { name: "Rosa fucsia", hex: "#E31C79", bright: "#FF8FC4", on: "#FFFFFF", img: "assets/img/rosa.jpg" },
  navy:  { name: "Azul marino", hex: "#1E2A44", bright: "#B7C6FF", on: "#FFFFFF", img: "assets/img/navy.jpg" }
};

/* Tres versiones de copy por plantilla: mismo producto, distintos ganchos */
const VERSIONS = {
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
};

const state = {
  color: "verde",
  ratio: "9:16",
  W: 1080,
  H: 1920,
  template: "oferta",
  version: "v1",
  customHeadline: "",
  duration: 10,
  clip: "assets/video/campana-1.mp4"
};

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

function drawBrand(x, y, u, color = "#FFFFFF") {
  const dot = 14 * u;
  ctx.fillStyle = COLORS[state.color].hex;
  ctx.beginPath();
  ctx.arc(x + dot / 2, y - 10 * u, dot / 2, 0, Math.PI * 2);
  ctx.fill();
  drawLabel("FREE LEASH", x + dot + 12 * u, y, 30 * u, color, 800);
}

function drawPricePill(x, y, u) {
  const theme = COLORS[state.color];
  const h = 104 * u;
  const label = "$20.00";
  const sub = "impuestos incluidos";
  ctx.font = `800 ${56 * u}px Manrope, Segoe UI, sans-serif`;
  const wLabel = ctx.measureText(label).width;
  ctx.font = `600 ${24 * u}px Manrope, Segoe UI, sans-serif`;
  const wSub = ctx.measureText(sub).width;
  const w = 48 * u + wLabel + 22 * u + wSub + 44 * u;

  ctx.fillStyle = theme.hex;
  roundRect(x, y, w, h, h / 2);
  ctx.fill();

  ctx.textBaseline = "middle";
  drawLabel(label, x + 34 * u, y + h / 2 + 2 * u, 56 * u, theme.on, 800);
  ctx.font = `600 ${24 * u}px Manrope, Segoe UI, sans-serif`;
  ctx.fillStyle = hexToRgba(theme.on, 0.8);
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
    const s = Math.max(box / img.naturalWidth, box / img.naturalHeight);
    const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
    ctx.drawImage(img, x + pad + (box - iw) / 2, y + pad + (box - ih) / 2, iw, ih);
    ctx.restore();
  }

  const tx = x + pad + box + 20 * u;
  const maxW = w - (box + pad * 2 + 20 * u);
  let ty = y + pad + 26 * u;

  const titleLines = wrapLines("Free Leash 3 en 1", maxW, `800 ${27 * u}px Manrope, Segoe UI, sans-serif`).slice(0, 2);
  titleLines.forEach((l) => {
    drawLabel(l, tx, ty, 27 * u, "#0E1116", 800);
    ty += 31 * u;
  });
  drawLabel(theme.name, tx, ty + 2 * u, 23 * u, "#6B7079", 600);
  ty += 30 * u;
  drawLabel("Bolso + correa reflectante", tx, ty + 2 * u, 20 * u, "#8B9098", 600);

  if (opts.price !== false) {
    drawLabel("$20.00", x + w - pad, y + h - pad - 14 * u, 34 * u, "#0E1116", 800, "right");
  }
  return { tx };
}

function drawHeadline(text, x, y, maxW, size, u) {
  const lines = wrapLines(text, maxW, `800 ${size}px Manrope, Segoe UI, sans-serif`);
  const lh = size * 1.04;
  lines.forEach((line, i) => {
    const yy = y + i * lh;
    // sombra suave para legibilidad
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.45)";
    ctx.shadowBlur = 24 * u;
    drawLabel(line, x, yy, size, "#FFFFFF", 800);
    ctx.restore();
  });
  return y + (lines.length - 1) * lh;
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
  const v = VERSIONS[state.version] || VERSIONS.v1;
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

function drawFrame() {
  const { W, H, template } = state;
  const u = Math.min(W, H) / 1080;
  const pad = (W > H ? 80 : 72) * u;
  const theme = COLORS[state.color];
  const copy = copyFor(template);

  ctx.clearRect(0, 0, W, H);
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

    drawLabel(theme.name, pad, H - 190 * u, 38 * u, theme.bright, 800);
    drawLabel("$20.00", pad, H - 120 * u, 76 * u, "#FFFFFF", 800);
    drawLabel("impuestos incluidos · envío gratis", pad + ctx.measureText("$20.00").width + 16 * u, H - 122 * u, 26 * u, "rgba(255,255,255,.78)", 600);
    drawLabel("@freeleash · freeleash.shop", W / 2, H - 56 * u, 26 * u, "rgba(255,255,255,.7)", 600, "center");
    return;
  }

  if (W > H) {
    /* ---------- horizontal 16:9 ---------- */
    const colW = W * 0.56;
    drawBrand(pad, 110 * u, u);
    drawVersionBadge(copy.badge, W - pad, 110 * u, u);
    const headSize = 92 * u;
    const yEnd = drawHeadline(copy.headline, pad, 210 * u + headSize, colW - pad, headSize, u);
    drawLabel(copy.sub, pad, yEnd + 96 * u, 34 * u, "#E8EAED", 600);
    if (template === "oferta") drawPricePill(pad, yEnd + 150 * u, u);

    const cardW = W * 0.36, cardH = 300 * u;
    drawProductCard(W - pad - cardW, H - pad - 40 * u - cardH, cardW, cardH, u, { price: template !== "manos" });
    drawLabel("@freeleash · freeleash.shop", pad, H - 56 * u, 26 * u, "rgba(255,255,255,.72)", 600);
    return;
  }

  /* ---------- vertical 9:16 / 4:5 / 1:1 ---------- */
  const headSize = H / W > 1.6 ? 96 * u : 84 * u;
  const headTop = H > W * 1.5 ? H * 0.26 : H * 0.16;

  drawBrand(pad, 110 * u, u);
  drawVersionBadge(copy.badge, W - pad, 110 * u, u);
  const yEnd = drawHeadline(copy.headline, pad, headTop, W - pad * 2, headSize, u);
  drawLabel(copy.sub, pad, yEnd + 84 * u, 32 * u, "#E8EAED", 600);

  let cursor = yEnd + 140 * u;
  if (template === "oferta") {
    const pill = drawPricePill(pad, cursor, u);
    cursor += pill.h + 30 * u;
  }

  const cardW = W - pad * 2;
  const cardH = 210 * u;
  drawProductCard(pad, H - 200 * u - cardH, cardW, cardH, u, { price: template === "oferta" });

  drawLabel("@freeleash · freeleash.shop", W / 2, H - 70 * u, 26 * u, "rgba(255,255,255,.72)", 600, "center");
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
  const kind = pickMime();
  const ext = kind.includes("mp4") ? "MP4 (H.264)" : "WebM";
  $("#formatNote").innerHTML = `Se descargará en <strong>${ext}</strong>. ${kind.includes("mp4")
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
    toast("Este navegador no permite grabar el canvas. Prueba con Chrome o Edge.");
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
    download(blob, `freeleash-${state.ratio.replace(":", "x")}-${state.color}-${state.template}-${state.version}.${ext}`);
    const size = blob.size >= 1048576 ? `${(blob.size / 1048576).toFixed(1)} MB` : `${Math.round(blob.size / 1024)} KB`;
    if (!opts.quiet) toast(`Reel ${state.version.toUpperCase()} listo: ${size} (${ext.toUpperCase()})`);
    return blob;
  } catch (err) {
    toast("No se pudo grabar " + state.version.toUpperCase() + ": " + err.message);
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
  const keys = Object.keys(VERSIONS);
  const hint = $("#recordHint");
  for (let i = 0; i < keys.length; i++) {
    state.version = keys[i];
    syncVersionUI();
    drawFrame();
    if (hint) hint.textContent = `Grabando ${VERSIONS[keys[i]].label} (${i + 1}/${keys.length})…`;
    const blob = await record({ quiet: true, fromQueue: true });
    if (!blob) { if (hint) hint.textContent = "Grabación interrumpida"; return; }
    await sleep(500);
  }
  if (hint) hint.textContent = `3 versiones descargadas (${state.duration} s cada una)`;
  toast("Versiones V1, V2 y V3 descargadas");
}

/* ---------- portada PNG ---------- */
function downloadPoster() {
  drawFrame();
  canvas.toBlob((blob) => {
    if (!blob) return toast("No se pudo generar la portada");
    download(blob, `freeleash-portada-${state.ratio.replace(":", "x")}-${state.color}-${state.version}.png`);
    toast("Portada descargada");
  }, "image/png");
}

/* ---------- texto del post ---------- */
function copyCaption() {
  const c = COLORS[state.color];
  const v = VERSIONS[state.version] || VERSIONS.v1;
  const text = `${v.caption} Free Leash 3 en 1 en ${c.name}.
Bolso con 3 compartimentos, correa elástica antishock y costuras reflectantes.
$20.00 con impuestos incluidos · Envío gratis.
#perros #dogwalk #paseo #petlover #freeleash`;
  navigator.clipboard?.writeText(text).then(
    () => toast("Texto del post copiado"),
    () => toast("No se pudo copiar el texto")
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
  if (hint) hint.textContent = `${VERSIONS[state.version].label}: ${VERSIONS[state.version].caption}`;
}

window.FLReels = { state, record, recordAllVersions, drawFrame, pickMime, applySize };

(async function init() {
  preloadProducts();
  bindUI();
  syncVersionUI();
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
