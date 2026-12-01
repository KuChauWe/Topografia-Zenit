/**
 * Topografía Zenit — Lógica ligera de la landing page
 *
 * CONFIGURACIÓN RÁPIDA:
 * Para cambiar el número de WhatsApp en toda la página,
 * modifica únicamente WHATSAPP_NUMBER aquí abajo (código de país + 10 dígitos, sin espacios ni "+").
 */
const CONFIG = {
  WHATSAPP_NUMBER: "+525641194051", // Temporal: +52 56 1301 9354
  WHATSAPP_DISPLAY: "+52 56 4119 4051",
  DEFAULT_MESSAGE: "Hola Topografía Zenit, me gustaría solicitar una cotización.",
};

function buildWhatsAppUrl(message) {
  const cleanNumber = String(CONFIG.WHATSAPP_NUMBER).replace(/\D/g, "");
  const text = encodeURIComponent(message || CONFIG.DEFAULT_MESSAGE);
  return `https://wa.me/${cleanNumber}?text=${text}`;
}

/* ==========================================================================
   1. Sincronizar todos los enlaces de WhatsApp desde CONFIG
   ========================================================================== */
function initWhatsAppLinks() {
  const links = document.querySelectorAll(".js-wa-link");
  links.forEach((link) => {
    const customMsg = link.getAttribute("data-wa-message") || CONFIG.DEFAULT_MESSAGE;
    link.setAttribute("href", buildWhatsAppUrl(customMsg));
  });

  const phoneLabels = document.querySelectorAll(".js-wa-display");
  phoneLabels.forEach((el) => {
    el.textContent = CONFIG.WHATSAPP_DISPLAY;
  });
}

/* ==========================================================================
   2. Header con sombra al hacer scroll + menú móvil
   ========================================================================== */
function initHeader() {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("site-nav");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }
}

/* ==========================================================================
   3. Botón flotante "Cotizar" en esquina inferior derecha:
      Permanece fijo y se elimina/oculta al llegar a la sección #cotizar
      o al hacer scroll por completo hasta el final de la página.
   ========================================================================== */
function initFloatingQuoteButton() {
  const floatingBtn = document.getElementById("floating-quote-btn");
  const quoteSection = document.getElementById("cotizar");
  const footer = document.querySelector(".site-footer");

  if (!floatingBtn || !quoteSection) return;

  let quoteInView = false;
  let footerInView = false;

  const updateVisibility = () => {
    const reachedBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;

    const shouldHide = quoteInView || footerInView || reachedBottom;
    floatingBtn.classList.toggle("is-hidden", shouldHide);
    floatingBtn.setAttribute("aria-hidden", String(shouldHide));
    floatingBtn.tabIndex = shouldHide ? -1 : 0;
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === quoteSection) {
            quoteInView = entry.isIntersecting;
          }
          if (footer && entry.target === footer) {
            footerInView = entry.isIntersecting;
          }
        });
        updateVisibility();
      },
      {
        root: null,
        threshold: 0.15,
      }
    );

    observer.observe(quoteSection);
    if (footer) observer.observe(footer);
  }

  window.addEventListener("scroll", updateVisibility, { passive: true });
  window.addEventListener("resize", updateVisibility, { passive: true });
  updateVisibility();
}

/* ==========================================================================
   4. Carrusel Principal (Hero — 1 diapositiva visible a la vez)
   ========================================================================== */
function initHeroCarousel() {
  const root = document.querySelector('[data-carousel="hero"]');
  if (!root) return;

  const track = root.querySelector(".carousel-track");
  const slides = Array.from(root.querySelectorAll(".carousel-slide"));
  const dotsWrap = root.querySelector(".carousel-dots");
  const counter = root.querySelector(".carousel-counter");
  const prevBtn = root.querySelector('[data-dir="prev"]');
  const nextBtn = root.querySelector('[data-dir="next"]');

  if (!track || slides.length === 0) return;

  let index = 0;

  // Crear indicadores
  dotsWrap.innerHTML = "";
  const dots = slides.map((_, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "carousel-dot";
    btn.setAttribute("aria-label", `Ir a imagen ${i + 1}`);
    btn.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(btn);
    return btn;
  });

  function goTo(newIndex) {
    index = (newIndex + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === index);
      d.setAttribute("aria-selected", String(i === index));
    });
    if (counter) {
      counter.textContent = `${index + 1} / ${slides.length}`;
    }
  }

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));

  // Soporte táctil (swipe)
  attachSwipe(root.querySelector(".carousel-viewport"), () => goTo(index + 1), () => goTo(index - 1));

  goTo(0);
}

/* ==========================================================================
   5. Carrusel de Galería (Full-bleed edge-to-edge estilo Meta)
   ========================================================================== */
function initGalleryCarousel() {
  const root = document.querySelector('[data-carousel="gallery"]');
  if (!root) return;

  const viewport = root.querySelector(".gallery-viewport");
  const track = root.querySelector(".gallery-track");
  const cards = Array.from(root.querySelectorAll(".gallery-card"));
  const dotsWrap = root.querySelector(".gallery-dots");
  const controls = document.querySelector('[data-carousel-controls="gallery"]');
  const prevBtn = controls?.querySelector('[data-dir="prev"]');
  const nextBtn = controls?.querySelector('[data-dir="next"]');

  if (!viewport || !track || cards.length === 0) return;

  let index = 0;
  let dots = [];

  function getMetrics() {
    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const step = cardWidth + gap;
    const styles = getComputedStyle(viewport);
    const padLeft = parseFloat(styles.paddingLeft) || 0;
    const padRight = parseFloat(styles.paddingRight) || 0;
    const visibleWidth = viewport.clientWidth - padLeft - padRight;
    const totalTrackWidth = cards.length * cardWidth + Math.max(0, cards.length - 1) * gap;
    const maxOffset = Math.max(0, totalTrackWidth - visibleWidth);
    const maxIndex = Math.min(cards.length - 1, Math.max(0, Math.ceil(maxOffset / step)));
    return { step, maxOffset, maxIndex };
  }

  function buildDots() {
    const { maxIndex } = getMetrics();
    const totalPositions = maxIndex + 1;
    dotsWrap.innerHTML = "";
    dots = [];
    for (let i = 0; i < totalPositions; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carousel-dot";
      btn.setAttribute("aria-label", `Ver grupo de galería ${i + 1}`);
      btn.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(btn);
      dots.push(btn);
    }
  }

  function goTo(newIndex) {
    const { step, maxOffset, maxIndex } = getMetrics();
    index = Math.min(Math.max(newIndex, 0), maxIndex);

    const offset = Math.min(index * step, maxOffset);
    track.style.transform = `translateX(-${offset}px)`;

    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === index);
      d.setAttribute("aria-selected", String(i === index));
    });

    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index >= maxIndex;
  }

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));

  attachSwipe(
    viewport,
    () => goTo(index + 1),
    () => goTo(index - 1)
  );

  window.addEventListener("resize", () => {
    buildDots();
    goTo(index);
  });

  buildDots();
  goTo(0);
}

/* Helper de swipe táctil ligero */
function attachSwipe(element, onSwipeLeft, onSwipeRight) {
  if (!element) return;
  let startX = 0;
  let isDown = false;

  element.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      isDown = true;
    },
    { passive: true }
  );

  element.addEventListener(
    "touchend",
    (e) => {
      if (!isDown) return;
      isDown = false;
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) onSwipeLeft();
        else onSwipeRight();
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   6. Selector rápido en la sección exclusiva #cotizar
   ========================================================================== */
function initQuoteBuilder() {
  const submitBtn = document.getElementById("quote-submit-btn");
  const preview = document.getElementById("quote-preview");
  const serviceGroup = document.querySelector('[data-chip-group="service"]');
  const zoneGroup = document.querySelector('[data-chip-group="zone"]');

  if (!submitBtn || !serviceGroup || !zoneGroup) return;

  let selectedService = "Levantamiento topográfico";
  let selectedZone = "CDMX";

  const updateQuoteLink = () => {
    const msg = `Hola Topografía Zenit, me gustaría cotizar un servicio de ${selectedService} en ${selectedZone}.`;
    submitBtn.setAttribute("href", buildWhatsAppUrl(msg));
    if (preview) {
      preview.textContent = `Mensaje: “${msg}”`;
    }
  };

  serviceGroup.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    serviceGroup.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    selectedService = chip.getAttribute("data-value") || selectedService;
    updateQuoteLink();
  });

  zoneGroup.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    zoneGroup.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    selectedZone = chip.getAttribute("data-value") || selectedZone;
    updateQuoteLink();
  });

  updateQuoteLink();
}

/* ==========================================================================
   Inicialización
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  initWhatsAppLinks();
  initHeader();
  initFloatingQuoteButton();
  initHeroCarousel();
  initGalleryCarousel();
  initQuoteBuilder();
});
