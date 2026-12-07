/**
 * Topografía Zenit — Módulo ligero siguiendo Google Modern Web Guidance
 *
 * CONFIGURACIÓN CENTRALIZADA DE WHATSAPP:
 * Cambia WHATSAPP_NUMBER y WHATSAPP_DISPLAY aquí para actualizar toda la página.
 */
const CONFIG = {
  WHATSAPP_NUMBER: "+525644737940",
  WHATSAPP_DISPLAY: "+52 56 4473 7940",
  CONTACT_EMAIL: "zenittopografia905@gmail.com",
  DEFAULT_MESSAGE: "Hola Topografía Zenit, me gustaría solicitar una cotización.",
};

// Polyfill condicional de Popover solo si el navegador no lo soporta nativamente
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

function buildWhatsAppUrl(message) {
  const cleanNumber = String(CONFIG.WHATSAPP_NUMBER).replace(/\D/g, "");
  const text = encodeURIComponent(message || CONFIG.DEFAULT_MESSAGE);
  return `https://wa.me/${cleanNumber}?text=${text}`;
}

/* ==========================================================================
   1. Sincronizar enlaces y número de WhatsApp desde CONFIG
   ========================================================================== */
function initWhatsAppLinks() {
  document.querySelectorAll(".js-wa-link").forEach((link) => {
    const customMsg = link.getAttribute("data-wa-message") || CONFIG.DEFAULT_MESSAGE;
    link.setAttribute("href", buildWhatsAppUrl(customMsg));
  });

  document.querySelectorAll(".js-wa-display").forEach((el) => {
    el.textContent = CONFIG.WHATSAPP_DISPLAY;
  });

  document.querySelectorAll(".js-email-link").forEach((link) => {
    link.setAttribute("href", `mailto:${CONFIG.CONTACT_EMAIL}`);
  });

  document.querySelectorAll(".js-email-display").forEach((el) => {
    el.textContent = CONFIG.CONTACT_EMAIL;
  });
}

/* ==========================================================================
   2. Navegación responsiva (Modern Web Guidance: navbar)
      Cambia entre Popover nativo y menú inline midiendo si la fila cabe.
   ========================================================================== */
function initResponsiveNavbar() {
  const header = document.getElementById("site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  if (!header || !inner || !menu) return;

  let lastCollapsedWidth = 0;

  const syncScrollShadow = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  window.addEventListener("scroll", syncScrollShadow, { passive: true });
  syncScrollShadow();

  const updateLayout = (forceMeasure = false) => {
    const isCurrentlyWide = header.classList.contains("is-wide");
    const currentWidth = header.clientWidth;

    if (!isCurrentlyWide && !forceMeasure && currentWidth <= lastCollapsedWidth) {
      return;
    }

    const wasPopoverOpen =
      menu.hasAttribute("popover") &&
      typeof menu.matches === "function" &&
      menu.matches(":popover-open");

    header.classList.add("is-measuring");
    menu.removeAttribute("popover");
    header.classList.add("is-wide");

    const fitsInline = inner.scrollWidth <= inner.clientWidth + 1;

    if (!fitsInline) {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      lastCollapsedWidth = currentWidth;
      if (wasPopoverOpen && typeof menu.showPopover === "function") {
        try {
          menu.showPopover();
        } catch {
          // Ignorar si el navegador aún no inicializó el popover
        }
      }
    } else {
      lastCollapsedWidth = 0;
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  };

  // Cerrar popover al elegir una sección en móvil
  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (menu.hasAttribute("popover") && typeof menu.hidePopover === "function") {
        try {
          menu.hidePopover();
        } catch {
          // Ya estaba cerrado
        }
      }
    });
  });

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => updateLayout(false));
    ro.observe(header);
    ro.observe(menu);
  } else {
    window.addEventListener("resize", () => updateLayout(true), { passive: true });
  }

  updateLayout(true);
}

/* ==========================================================================
   3. Botón flotante "Cotizar" en esquina inferior derecha:
      Permanece fijo y se oculta con `inert` al llegar a #cotizar o al final.
   ========================================================================== */
function initFloatingQuoteButton() {
  const floatingBtn = document.getElementById("floating-quote-btn");
  const quoteSection = document.getElementById("cotizar");
  const footer = document.querySelector("footer");
  if (!floatingBtn || !quoteSection) return;

  let quoteInView = false;
  let footerInView = false;

  const updateVisibility = () => {
    const quoteTop = quoteSection.getBoundingClientRect().top;
    const reachedQuoteOrBelow = quoteTop < window.innerHeight - 80;
    const reachedBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
    const shouldHide = quoteInView || footerInView || reachedQuoteOrBelow || reachedBottom;

    floatingBtn.classList.toggle("is-hidden", shouldHide);
    floatingBtn.inert = shouldHide;
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === quoteSection) quoteInView = entry.isIntersecting;
          if (footer && entry.target === footer) footerInView = entry.isIntersecting;
        });
        updateVisibility();
      },
      { threshold: 0.01 }
    );
    observer.observe(quoteSection);
    if (footer) observer.observe(footer);
  }

  window.addEventListener("scroll", updateVisibility, { passive: true });
  window.addEventListener("resize", updateVisibility, { passive: true });
  updateVisibility();
}

/* ==========================================================================
   4. Carrusel nativo con CSS Scroll Snap (Móvil) + Barra deslizable y avance
      continuo por píxeles (Escritorio >= 1024px)
   ========================================================================== */
function initAccessibleCarousel(name) {
  const root = document.querySelector(`[data-carousel="${name}"]`);
  if (!root) return;

  const track = root.querySelector(".carousel-track");
  const slides = Array.from(root.querySelectorAll(".carousel-slide"));
  const markersNav = root.querySelector("[data-carousel-markers]");
  const scrubber = root.querySelector("[data-carousel-scrubber]");
  const statusEl = root.querySelector("[data-carousel-status]");
  const counterEl = root.querySelector("[data-carousel-counter]");
  const controls = document.querySelector(`[data-carousel-controls="${name}"]`) || root;
  const prevBtn = controls.querySelector('[data-direction="previous"]');
  const nextBtn = controls.querySelector('[data-direction="next"]');

  if (!track || slides.length === 0) return;

  const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let settledIndex = 0;
  let activeMarkerIndex = 0;
  let pendingTarget = null;
  let userInitiated = false;
  let rafId = 0;
  let fallbackTimer = 0;
  let isScrubbing = false;

  // Estado de avance continuo al mantener presionadas las flechas en escritorio
  let holdTimeout = 0;
  let holdRaf = 0;
  let didContinuousHold = false;

  // Crear botones marcadores accesibles desde data-marker-name (móvil/tablet)
  const markers = [];
  if (markersNav) {
    markersNav.innerHTML = "";
    slides.forEach((slide, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "carousel-marker";
      btn.setAttribute("aria-label", slide.dataset.markerName || `Ir a fotografía ${i + 1}`);
      btn.addEventListener("click", () => {
        userInitiated = true;
        scrollToSlide(i);
      });
      markersNav.appendChild(btn);
      markers.push(btn);
    });
  }

  function getMaxScrollLeft() {
    return Math.max(0, track.scrollWidth - track.clientWidth);
  }

  function getDesktopPixelStep() {
    const firstWidth = slides[0]?.getBoundingClientRect().width || 360;
    const gap = parseFloat(getComputedStyle(track).gap) || 6;
    return Math.round(firstWidth + gap);
  }

  function getSlideTargetLeft(index) {
    const clamped = Math.min(Math.max(index, 0), slides.length - 1);
    return Math.min(slides[clamped].offsetLeft, getMaxScrollLeft());
  }

  function getNearestSlideIndex() {
    const maxScroll = getMaxScrollLeft();
    if (maxScroll <= 2) return 0;
    if (track.scrollLeft >= maxScroll - 4) return slides.length - 1;

    let nearest = 0;
    let bestDist = Infinity;
    for (let i = 0; i < slides.length; i++) {
      const target = getSlideTargetLeft(i);
      const dist = Math.abs(track.scrollLeft - target);
      if (dist < bestDist) {
        bestDist = dist;
        nearest = i;
      }
    }
    return nearest;
  }

  function syncScrubber() {
    if (!scrubber) return;
    const maxScroll = getMaxScrollLeft();
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, track.scrollLeft / maxScroll)) : 0;
    if (!isScrubbing) {
      scrubber.value = String(Math.round(ratio * 1000));
    }
    scrubber.style.setProperty("--progress", `${(ratio * 100).toFixed(2)}%`);
    scrubber.disabled = maxScroll <= 2;
  }

  function setActiveMarker(index) {
    if (index === activeMarkerIndex && markers[index]?.getAttribute("aria-current") === "true") {
      return;
    }
    activeMarkerIndex = index;
    markers.forEach((btn, i) => {
      if (i === index) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
    if (counterEl) {
      counterEl.textContent = `${index + 1} / ${slides.length}`;
    }
  }

  function syncButtons() {
    const maxScroll = getMaxScrollLeft();
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft >= maxScroll - 2;

    if (prevBtn) {
      const wasFocused = document.activeElement === prevBtn;
      prevBtn.disabled = atStart;
      if (atStart && wasFocused && nextBtn && !nextBtn.disabled) {
        nextBtn.focus();
      }
    }
    if (nextBtn) {
      const wasFocused = document.activeElement === nextBtn;
      nextBtn.disabled = atEnd;
      if (atEnd && wasFocused && prevBtn && !prevBtn.disabled) {
        prevBtn.focus();
      }
    }
  }

  function scrollToSlide(index) {
    const clamped = Math.min(Math.max(index, 0), slides.length - 1);
    pendingTarget = clamped;
    setActiveMarker(clamped);
    const left = getSlideTargetLeft(clamped);
    track.scrollTo({
      left,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  function stepByPixels(direction) {
    const maxScroll = getMaxScrollLeft();
    const step = getDesktopPixelStep();
    const target = Math.min(maxScroll, Math.max(0, track.scrollLeft + direction * step));
    pendingTarget = null;
    track.scrollTo({
      left: target,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  function stopContinuousHold() {
    clearTimeout(holdTimeout);
    holdTimeout = 0;
    if (holdRaf) {
      cancelAnimationFrame(holdRaf);
      holdRaf = 0;
    }
    track.style.scrollBehavior = "";
  }

  function bindArrowButton(btn, direction) {
    if (!btn) return;

    btn.addEventListener("pointerdown", (e) => {
      if (!isDesktop() || e.button !== 0 || btn.disabled) return;
      didContinuousHold = false;
      holdTimeout = setTimeout(() => {
        didContinuousHold = true;
        userInitiated = true;
        track.style.scrollBehavior = "auto";
        let lastTs = performance.now();
        const speedPxPerSec = 620;

        const tick = (now) => {
          const dt = Math.min(0.05, (now - lastTs) / 1000);
          lastTs = now;
          const maxScroll = getMaxScrollLeft();
          const nextLeft = Math.min(maxScroll, Math.max(0, track.scrollLeft + direction * speedPxPerSec * dt));
          track.scrollLeft = nextLeft;
          syncScrubber();
          syncButtons();

          if ((direction < 0 && nextLeft <= 0) || (direction > 0 && nextLeft >= maxScroll)) {
            stopContinuousHold();
            return;
          }
          holdRaf = requestAnimationFrame(tick);
        };
        holdRaf = requestAnimationFrame(tick);
      }, 220);
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach((evt) => {
      btn.addEventListener(evt, stopContinuousHold);
    });

    btn.addEventListener("click", () => {
      if (didContinuousHold) {
        didContinuousHold = false;
        return;
      }
      userInitiated = true;
      if (isDesktop()) {
        stepByPixels(direction);
      } else {
        const base = pendingTarget ?? getNearestSlideIndex();
        scrollToSlide(base + direction);
      }
    });
  }

  bindArrowButton(prevBtn, -1);
  bindArrowButton(nextBtn, 1);

  // Barra deslizable interactiva en escritorio (arrastre continuo píxel a píxel)
  if (scrubber) {
    scrubber.addEventListener("pointerdown", () => {
      isScrubbing = true;
      userInitiated = true;
      pendingTarget = null;
      track.style.scrollBehavior = "auto";
    });

    scrubber.addEventListener("input", () => {
      const maxScroll = getMaxScrollLeft();
      const ratio = Number(scrubber.value) / 1000;
      track.scrollLeft = ratio * maxScroll;
      scrubber.style.setProperty("--progress", `${(ratio * 100).toFixed(2)}%`);
      syncButtons();
    });

    const endScrub = () => {
      if (!isScrubbing) return;
      isScrubbing = false;
      track.style.scrollBehavior = "";
      syncScrubber();
      syncButtons();
    };

    scrubber.addEventListener("pointerup", endScrub);
    scrubber.addEventListener("change", endScrub);
  }

  function handleSettled() {
    const current = getNearestSlideIndex();
    pendingTarget = null;
    setActiveMarker(current);
    syncScrubber();
    syncButtons();

    if (userInitiated && current !== settledIndex && statusEl) {
      statusEl.textContent = `Fotografía ${current + 1} de ${slides.length}`;
    }
    settledIndex = current;
  }

  // Actualización fluida de marcadores y barra con rAF
  track.addEventListener(
    "scroll",
    () => {
      if (pendingTarget === null && !rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          setActiveMarker(getNearestSlideIndex());
          syncScrubber();
          syncButtons();
        });
      } else if (!isScrubbing) {
        syncScrubber();
      }

      if (!("onscrollend" in window)) {
        clearTimeout(fallbackTimer);
        fallbackTimer = setTimeout(handleSettled, 140);
      }
    },
    { passive: true }
  );

  track.addEventListener("pointerdown", () => {
    userInitiated = true;
    pendingTarget = null;
  }, { passive: true });

  if ("onscrollend" in window) {
    track.addEventListener("scrollend", handleSettled);
  }

  window.addEventListener("resize", () => {
    stopContinuousHold();
    syncScrubber();
    syncButtons();
    setActiveMarker(getNearestSlideIndex());
  }, { passive: true });

  // Sincronización inicial silenciosa
  setActiveMarker(0);
  syncScrubber();
  syncButtons();
}

/* ==========================================================================
   5. Selector rápido en la sección exclusiva #cotizar
   ========================================================================== */
function initQuoteBuilder() {
  const submitBtn = document.getElementById("quote-submit-btn");
  const preview = document.getElementById("quote-preview");
  const serviceGroup = document.querySelector('[data-chip-group="service"]');
  const zoneGroup = document.querySelector('[data-chip-group="zone"]');
  if (!submitBtn || !serviceGroup || !zoneGroup) return;

  let selectedService = "Levantamiento topográfico";
  let selectedZone = "CDMX";

  const activeClasses = ["bg-accent", "border-accent-bright", "text-white"];
  const inactiveClasses = ["bg-transparent", "border-white/20", "text-[#f7f9fb]", "hover:border-white/50"];

  const setGroupSelection = (group, activeChip) => {
    group.querySelectorAll(".chip").forEach((chip) => {
      const isActive = chip === activeChip;
      chip.setAttribute("aria-pressed", String(isActive));
      chip.classList.remove(...(isActive ? inactiveClasses : activeClasses));
      chip.classList.add(...(isActive ? activeClasses : inactiveClasses));
    });
  };

  const updateQuoteLink = () => {
    const msg = `Hola Topografía Zenit, me gustaría cotizar un servicio de ${selectedService} en ${selectedZone}.`;
    submitBtn.setAttribute("href", buildWhatsAppUrl(msg));
    if (preview) preview.textContent = `Mensaje: “${msg}”`;
  };

  serviceGroup.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    setGroupSelection(serviceGroup, chip);
    selectedService = chip.dataset.value || selectedService;
    updateQuoteLink();
  });

  zoneGroup.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    setGroupSelection(zoneGroup, chip);
    selectedZone = chip.dataset.value || selectedZone;
    updateQuoteLink();
  });

  updateQuoteLink();
}

/* ==========================================================================
   Inicialización
   ========================================================================== */
const yearEl = document.getElementById("current-year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

initWhatsAppLinks();
initResponsiveNavbar();
initFloatingQuoteButton();
initAccessibleCarousel("hero");
initAccessibleCarousel("gallery");
initQuoteBuilder();
