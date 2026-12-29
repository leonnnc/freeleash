/* =========================================================
   Free Leash · Tienda demo
   Configura aquí precios, colores y envío.
   ========================================================= */
const CONFIG = {
  currency: "USD",
  price: 19.95,
  compareAt: 29.95,
  shippingFlat: 4.95,      // Envío para pedidos de 1 unidad
  freeShippingFrom: 2,     // Unidades a partir de las cuales el envío es gratis
  storageKey: "freeleash_cart_v1",
  colors: {
    verde: { name: "Verde lima", hex: "#C6F135", img: "assets/img/verde.jpg" },
    azul:  { name: "Azul rey",   hex: "#2E6BE6", img: "assets/img/azul.jpg" },
    rosa:  { name: "Rosa fucsia", hex: "#E31C79", img: "assets/img/rosa.jpg" },
    navy:  { name: "Azul marino", hex: "#1E2A44", img: "assets/img/navy.jpg" }
  }
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: CONFIG.currency });
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------------- Estado del carrito ---------------- */
let cart = [];
try {
  const raw = localStorage.getItem(CONFIG.storageKey);
  if (raw) cart = JSON.parse(raw).filter(it => it && CONFIG.colors[it.color] && it.qty > 0);
} catch { cart = []; }

const saveCart = () => {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(cart)); } catch {}
};

const cartCount = () => cart.reduce((n, it) => n + it.qty, 0);
const cartSubtotal = () => cart.reduce((n, it) => n + it.qty * CONFIG.price, 0);
const shippingCost = () => (cart.length === 0 ? 0 : (cartCount() >= CONFIG.freeShippingFrom ? 0 : CONFIG.shippingFlat));

function addItem(color, qty) {
  const existing = cart.find(it => it.color === color);
  if (existing) existing.qty = Math.min(20, existing.qty + qty);
  else cart.push({ color, qty });
  saveCart();
  renderCart();
  toast(`${CONFIG.colors[color].name} · añadido al carrito`);
}

function setQty(color, qty) {
  const item = cart.find(it => it.color === color);
  if (!item) return;
  item.qty = Math.max(0, Math.min(20, qty));
  if (item.qty === 0) cart = cart.filter(it => it.color !== color);
  saveCart();
  renderCart();
}

function removeItem(color) {
  cart = cart.filter(it => it.color !== color);
  saveCart();
  renderCart();
}

/* ---------------- Render del carrito ---------------- */
const cartBody = $("#cartBody");
const cartFoot = $("#cartFoot");
const cartCountEl = $("#cartCount");

function renderCart() {
  const count = cartCount();
  cartCountEl.textContent = count;
  cartCountEl.dataset.empty = count === 0 ? "true" : "false";

  if (!cart.length) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l-1.2 12.1a2 2 0 0 1-2 1.9H9.2a2 2 0 0 1-2-1.9L6 7Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 7a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        <h3>Tu carrito está vacío</h3>
        <p>Elige tu color favorito y empieza a pasear con las manos libres.</p>
        <button class="btn btn--dark" type="button" data-go-shop>Ver Free Leash</button>
      </div>`;
    cartFoot.hidden = true;
    return;
  }

  cartBody.innerHTML = cart.map(it => {
    const c = CONFIG.colors[it.color];
    return `
      <article class="citem" data-color="${it.color}">
        <img class="citem__img" src="${c.img}" alt="Free Leash ${c.name}" width="78" height="78" />
        <div>
          <div class="citem__top">
            <div>
              <h4>Free Leash 3 en 1</h4>
              <p class="citem__color">${c.name}</p>
            </div>
            <span class="citem__price">${money.format(CONFIG.price * it.qty)}</span>
          </div>
          <div class="citem__bottom">
            <span class="miniqty">
              <button type="button" data-dec aria-label="Quitar una unidad de ${c.name}">−</button>
              <span>${it.qty}</span>
              <button type="button" data-inc aria-label="Añadir una unidad de ${c.name}">+</button>
            </span>
            <button class="citem__remove" type="button" data-remove>Eliminar</button>
          </div>
        </div>
      </article>`;
  }).join("");

  cartFoot.hidden = false;
  $("#cartSubtotal").textContent = money.format(cartSubtotal());
  const ship = shippingCost();
  $("#cartShipping").textContent = ship === 0 ? "Gratis" : money.format(ship);
}

cartBody.addEventListener("click", e => {
  const row = e.target.closest(".citem");
  if (e.target.closest("[data-go-shop]")) { closeCart(); scrollToSection("#producto"); return; }
  if (!row) return;
  const color = row.dataset.color;
  const item = cart.find(it => it.color === color);
  if (e.target.closest("[data-inc]")) setQty(color, item.qty + 1);
  if (e.target.closest("[data-dec]")) setQty(color, item.qty - 1);
  if (e.target.closest("[data-remove]")) removeItem(color);
});

/* ---------------- Galería + color ---------------- */
const galleryMain = $("#galleryMain");
const galleryBadge = $("#galleryBadge");
const colorNameEl = $("#colorName");
let selectedColor = "verde";

function selectColor(color, { syncGallery = true } = {}) {
  const c = CONFIG.colors[color];
  if (!c) return;
  selectedColor = color;

  $$(".swatch").forEach(btn => {
    const on = btn.dataset.color === color;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });
  $$(".thumb").forEach(btn => {
    const on = btn.dataset.color === color;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-selected", String(on));
  });
  if (colorNameEl) colorNameEl.textContent = c.name;
  if (syncGallery && galleryMain) {
    galleryMain.src = c.img;
    galleryMain.alt = `Free Leash ${c.name}`;
    galleryBadge.textContent = c.name;
  }
}

$$(".swatch").forEach(btn => btn.addEventListener("click", () => selectColor(btn.dataset.color)));
$$(".thumb").forEach(btn => btn.addEventListener("click", () => {
  if (galleryMain) {
    galleryMain.src = btn.dataset.img;
    galleryMain.alt = btn.dataset.alt || "Free Leash";
  }
  if (galleryBadge) galleryBadge.textContent = btn.dataset.label;
  selectColor(btn.dataset.color, { syncGallery: false });
}));

/* ---------------- Cantidad ---------------- */
const qtyInput = $("#qty");
const getQty = () => Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
$$(".qty__btn").forEach(btn => btn.addEventListener("click", () => {
  qtyInput.value = Math.max(1, Math.min(20, getQty() + Number(btn.dataset.step)));
}));
qtyInput.addEventListener("change", () => { qtyInput.value = getQty(); });

/* ---------------- Carrito: acciones ---------------- */
$("#addToCart").addEventListener("click", () => { addItem(selectedColor, getQty()); openCart(); });

// Añadido rápido desde las tarjetas de color
document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-add-color]");
  if (!trigger) return;
  addItem(trigger.dataset.addColor, 1);
  selectColor(trigger.dataset.addColor);
  openCart();
});
$("#buyNow").addEventListener("click", () => { addItem(selectedColor, getQty()); openCheckout(); });

/* ---------------- Drawer ---------------- */
const drawer = $("#drawer");
function openCart() {
  renderCart();
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  $(".drawer__panel").focus?.();
}
function closeCart() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  if (!$("#checkout").classList.contains("is-open")) document.body.classList.remove("is-locked");
}
$("#cartOpen").addEventListener("click", openCart);
$$("[data-close-cart]").forEach(el => el.addEventListener("click", closeCart));

/* ---------------- Checkout ---------------- */
const checkout = $("#checkout");
const checkoutForm = $("#checkoutForm");
const successBox = $("#success");

function openCheckout() {
  if (!cart.length) { toast("Añade un producto antes de finalizar la compra"); return; }
  closeCart();
  renderSummary();
  checkout.classList.add("is-open");
  checkout.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  checkoutForm.hidden = false;
  successBox.hidden = true;
  $$("input, select", checkoutForm).forEach(f => f.removeAttribute("aria-invalid"));
  setTimeout(() => $("input[name=name]", checkoutForm)?.focus(), 260);
}
function closeCheckout() {
  checkout.classList.remove("is-open");
  checkout.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-locked");
}
$("#checkoutBtn").addEventListener("click", openCheckout);
$$("[data-close-checkout]").forEach(el => el.addEventListener("click", closeCheckout));

function renderSummary() {
  const ship = shippingCost();
  const total = cartSubtotal() + ship;
  $("#checkoutSummary").innerHTML = `
    ${cart.map(it => `<div class="row row--muted"><span>${CONFIG.colors[it.color].name} × ${it.qty}</span><span>${money.format(CONFIG.price * it.qty)}</span></div>`).join("")}
    <div class="row row--muted"><span>Envío</span><span>${ship === 0 ? "Gratis" : money.format(ship)}</span></div>
    <div class="row"><span>Total</span><strong>${money.format(total)}</strong></div>`;
  $("#checkoutTotal").textContent = money.format(total);
  return total;
}

checkoutForm.addEventListener("submit", e => {
  e.preventDefault();
  const fields = $$("input, select", checkoutForm);
  let ok = true;
  fields.forEach(f => {
    const valid = f.checkValidity();
    f.setAttribute("aria-invalid", String(!valid));
    if (!valid) ok = false;
  });
  if (!ok) {
    const first = fields.find(f => f.getAttribute("aria-invalid") === "true");
    first?.focus();
    toast("Revisa los campos marcados");
    return;
  }
  const id = "FL-" + Math.floor(10000 + Math.random() * 89999);
  $("#orderId").textContent = id;
  checkoutForm.hidden = true;
  successBox.hidden = false;
  cart = [];
  saveCart();
  renderCart();
});

/* ---------------- Toast ---------------- */
let toastTimer;
const toastEl = $("#toast");
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
}

/* ---------------- Header / navegación ---------------- */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const burger = $("#burger");
const nav = $("#nav");
const mobileNav = document.createElement("div");
mobileNav.className = "mobile-nav";
mobileNav.hidden = true;
mobileNav.innerHTML = `${nav.innerHTML}<button class="btn btn--dark" type="button" data-scroll="#producto">Comprar · ${money.format(CONFIG.price)}</button>`;
header.appendChild(mobileNav);

burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  mobileNav.hidden = open;
});
mobileNav.addEventListener("click", e => {
  if (e.target.closest("a, [data-scroll]")) {
    burger.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  }
});

function scrollToSection(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  const offset = header.offsetHeight + 12;
  const y = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: y, behavior: "smooth" });
}
document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-scroll]");
  if (trigger) { e.preventDefault(); scrollToSection(trigger.dataset.scroll); }
  const anchor = e.target.closest('a[href^="#"]:not([href="#"])');
  if (anchor) { e.preventDefault(); scrollToSection(anchor.getAttribute("href")); }
});

/* ---------------- Video del hero ---------------- */
const heroVideo = $("#heroVideo");
const heroToggle = $("#heroToggle");
const heroSound = $("#heroSound");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroVideo && reduceMotion) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.pause?.();
}

heroToggle?.addEventListener("click", () => {
  if (heroVideo.paused) {
    heroVideo.play();
    heroToggle.setAttribute("aria-label", "Pausar video de fondo");
    heroToggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  } else {
    heroVideo.pause();
    heroToggle.setAttribute("aria-label", "Reproducir video de fondo");
    heroToggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor"/></svg>`;
  }
});
heroSound?.addEventListener("click", () => {
  const on = heroVideo.muted;
  heroVideo.muted = !on;
  heroSound.setAttribute("aria-pressed", String(on));
  heroSound.setAttribute("aria-label", on ? "Silenciar video de fondo" : "Activar sonido del video");
  if (on) heroVideo.play?.();
});

/* ---------------- Reveal on scroll ---------------- */
const revealTargets = [
  ".trust__item", ".gallery", ".buybox", ".sec-head", ".vcard", ".bento__card",
  ".steps__list li", ".review", ".acc", ".cta__inner", ".footer__grid > *"
];
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  revealTargets.forEach(sel => $$(sel).forEach(el => {
    el.classList.add("reveal");
    io.observe(el);
  }));

  // Failsafe: nada queda oculto si el observer no se dispara (anclas, impresión, etc.)
  setTimeout(() => $$(".reveal:not(.is-in)").forEach(el => el.classList.add("is-in")), 1500);
}

/* ---------------- Accesibilidad: ESC ---------------- */
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (checkout.classList.contains("is-open")) closeCheckout();
  else if (drawer.classList.contains("is-open")) closeCart();
  else if (burger.getAttribute("aria-expanded") === "true") {
    burger.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  }
});

/* ---------------- Init ---------------- */
selectColor("verde");
renderCart();
$("#year").textContent = new Date().getFullYear();
