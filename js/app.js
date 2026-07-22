/** Nexus Games Store — Application entry point. */

"use strict";

function initializeStore() {
  const gameIndex = new Map(games.map((game) => [game.id, game]));
  const preferredTheme = NexusStorage.getTheme()
    || (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  document.documentElement.dataset.theme = preferredTheme;

  NexusUI.renderCatalogSections(games);
  NexusUI.renderCategoryOptions(games);

  const modal = document.querySelector("#game-modal");
  const authModal = document.querySelector("#auth-modal");
  const controls = document.querySelector("#catalog-controls");
  const searchInput = document.querySelector("#game-search");
  const themeToggle = document.querySelector("#theme-toggle");
  const menuToggle = document.querySelector("#menu-toggle");
  const primaryMenu = document.querySelector("#primary-menu");
  const scrollTopButton = document.querySelector("#scroll-top");
  const filterState = {
    query: "",
    category: "all",
    sortBy: "default",
    featured: false,
    topRated: false,
    newRelease: false
  };
  const commerceState = {
    cart: NexusStorage.getCart(),
    wishlist: NexusStorage.getWishlist()
  };
  let catalogFrame = null;

  function updateCommerce() {
    NexusUI.updateCommerceUI(commerceState.cart, commerceState.wishlist, gameIndex);
  }

  function updateThemeControl(theme) {
    const isLight = theme === "light";
    themeToggle?.setAttribute("aria-pressed", String(isLight));
    themeToggle?.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} mode`);
  }

  function closeMobileMenu() {
    primaryMenu?.classList.remove("is-open");
    menuToggle?.classList.remove("is-active");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation menu");
  }

  updateThemeControl(preferredTheme);
  themeToggle?.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = NexusStorage.setTheme(nextTheme);
    updateThemeControl(nextTheme);
  });

  menuToggle?.addEventListener("click", () => {
    const isOpen = !primaryMenu?.classList.contains("is-open");
    primaryMenu?.classList.toggle("is-open", isOpen);
    menuToggle.classList.toggle("is-active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", `${isOpen ? "Close" : "Open"} navigation menu`);
  });

  primaryMenu?.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMobileMenu();
  });

  scrollTopButton?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  let scrollTicking = false;
  window.addEventListener("scroll", () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTopButton?.classList.toggle("is-visible", window.scrollY > 600);
      scrollTicking = false;
    });
  }, { passive: true });

  NexusUI.initializeScrollReveal();
  NexusUI.animateCounters();
  NexusUI.startDealsCountdown();

  function updateCatalog() {
    NexusUI.renderCatalogResults(games, filterState);
    updateCommerce();
  }

  function scheduleCatalogUpdate() {
    if (catalogFrame) cancelAnimationFrame(catalogFrame);
    catalogFrame = requestAnimationFrame(() => {
      updateCatalog();
      catalogFrame = null;
    });
  }

  function openGameFromTrigger(trigger) {
    const game = gameIndex.get(Number(trigger.dataset.gameId));
    if (!game) return;
    NexusUI.openGameModal(game, trigger);
    updateCommerce();
  }

  function syncFilters() {
    const formData = new FormData(controls);
    filterState.query = String(formData.get("search") || "");
    filterState.category = String(formData.get("category") || "all");
    filterState.sortBy = String(formData.get("sort") || "default");
    filterState.featured = formData.has("featured");
    filterState.topRated = formData.has("topRated");
    filterState.newRelease = formData.has("newRelease");
    scheduleCatalogUpdate();
  }

  controls?.addEventListener("input", syncFilters);
  controls?.addEventListener("submit", (event) => event.preventDefault());

  document.querySelector("#navbar-search")?.addEventListener("click", () => {
    document.querySelector("#featured")?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => searchInput?.focus(), 450);
  });

  updateCatalog();

  document.addEventListener("click", (event) => {
    if (primaryMenu?.classList.contains("is-open")
      && !event.target.closest("#primary-menu")
      && !event.target.closest("#menu-toggle")) {
      closeMobileMenu();
    }

    const actionButton = event.target.closest("[data-action]");

    if (actionButton?.dataset.action === "open-auth") {
      NexusUI.openAuthModal(actionButton);
      return;
    }

    if (actionButton?.dataset.action === "close-auth") {
      NexusUI.closeAuthModal();
      return;
    }

    if (actionButton?.dataset.action === "close-modal") {
      NexusUI.closeGameModal();
      return;
    }

    if (actionButton?.dataset.action === "add-to-cart" || actionButton?.dataset.action === "buy-now") {
      const gameId = Number(actionButton.dataset.gameId);
      if (!gameIndex.has(gameId)) return;
      commerceState.cart = NexusStorage.addToCart(gameId);
      updateCommerce();
      NexusUI.showToast("Added to Cart");
      return;
    }

    if (actionButton?.dataset.action === "favorite") {
      const gameId = Number(actionButton.dataset.gameId);
      if (!gameIndex.has(gameId)) return;
      const result = NexusStorage.toggleWishlist(gameId);
      commerceState.wishlist = result.items;
      updateCommerce();
      NexusUI.showToast(result.added ? "Added to Wishlist" : "Removed from Wishlist");
      return;
    }

    // Card action buttons remain independent from the card's modal trigger.
    if (actionButton) return;

    const authTab = event.target.closest("[data-auth-view]");
    if (authTab) {
      NexusUI.setAuthView(authTab.dataset.authView);
      return;
    }

    const cardTrigger = event.target.closest("[data-modal-trigger='game']");
    if (cardTrigger) openGameFromTrigger(cardTrigger);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
    const authTab = event.target.closest?.("[data-auth-view]");
    if (authTab && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      const nextView = authTab.dataset.authView === "login" ? "register" : "login";
      NexusUI.setAuthView(nextView);
      document.querySelector(`[data-auth-view='${nextView}']`)?.focus();
    }
    // Native buttons handle Enter and Space without custom keyboard emulation.
  });

  modal?.addEventListener("click", (event) => {
    if (event.target === modal) NexusUI.closeGameModal();
  });

  modal?.addEventListener("cancel", (event) => {
    event.preventDefault();
    NexusUI.closeGameModal();
  });

  authModal?.addEventListener("click", (event) => {
    if (event.target === authModal) NexusUI.closeAuthModal();
  });

  authModal?.addEventListener("cancel", (event) => {
    event.preventDefault();
    NexusUI.closeAuthModal();
  });

  document.querySelectorAll(".validated-form").forEach((form) => {
    form.addEventListener("focusout", (event) => {
      if (event.target.matches("input[required], textarea[required]")) NexusUI.validateField(event.target, form);
    });

    form.addEventListener("input", (event) => {
      if (event.target.getAttribute("aria-invalid") === "true") NexusUI.validateField(event.target, form);
      if (event.target.name === "password") {
        const confirmation = form.elements.confirmPassword;
        if (confirmation?.value) NexusUI.validateField(confirmation, form);
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!NexusUI.validateForm(form)) return;

      const isContactForm = form.id === "contact-form";
      NexusUI.showToast(isContactForm ? "Message sent successfully" : form.id === "login-form" ? "Login successful" : "Account created successfully");
      form.reset();
      NexusUI.clearFormErrors(form);
      if (!isContactForm) NexusUI.closeAuthModal();
    });
  });
}

document.addEventListener("DOMContentLoaded", initializeStore);

function hideLoadingScreen() {
  const loadingScreen = document.querySelector("#loading-screen");
  if (!loadingScreen || loadingScreen.classList.contains("is-hidden")) return;
  loadingScreen.classList.add("is-hidden");
  window.setTimeout(() => loadingScreen.remove(), 500);
}

window.addEventListener("load", () => window.setTimeout(hideLoadingScreen, 250));
window.setTimeout(hideLoadingScreen, 3000);
