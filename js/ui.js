/** Nexus Games Store — Reusable catalog UI rendering. */

"use strict";

const NexusUI = (() => {
  let modalTrigger = null;
  let authTrigger = null;
  let closeTimer = null;
  let toastTimer = null;

  const sectionSelectors = Object.freeze({
    deals: "#deals-grid",
    featured: "#featured-grid",
    newReleases: "#new-releases-grid",
    topRated: "#top-rated-grid"
  });
  const priceFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  });
  const htmlEntities = Object.freeze({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" });
  const searchTextCache = new WeakMap();

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => htmlEntities[character]);
  }

  function formatPrice(price) {
    return priceFormatter.format(price);
  }

  function createGameCard(game) {
    const title = escapeHTML(game.title);
    const genre = escapeHTML(game.genre);
    const image = escapeHTML(game.image);
    const discountBadge = game.discount > 0
      ? `<span class="game-card__discount">-${game.discount}%</span>`
      : "";

    return `
      <article class="game-card" data-game-id="${game.id}">
        <button class="game-card__open" type="button" data-modal-trigger="game" data-game-id="${game.id}" aria-label="View details for ${title}"></button>
        <div class="game-card__media">
          <img src="${image}" alt="${title} cover artwork" loading="lazy" decoding="async" width="450" height="600">
          ${discountBadge}
          <button class="game-card__favorite" type="button" data-action="favorite" data-game-id="${game.id}" aria-label="Add ${title} to favorites" aria-pressed="false">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path></svg>
          </button>
        </div>
        <div class="game-card__body">
          <p class="game-card__genre">${genre}</p>
          <h3>${title}</h3>
          <p class="game-card__rating" aria-label="Rated ${game.rating} out of 5"><span aria-hidden="true">★</span> ${game.rating.toFixed(1)}</p>
          <div class="game-card__footer">
            <strong class="game-card__price">${formatPrice(game.price)}</strong>
            <button class="game-card__cart" type="button" data-action="add-to-cart" data-game-id="${game.id}" aria-label="Add ${title} to cart">
              <span>Add to cart</span>
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path></svg>
            </button>
          </div>
        </div>
      </article>`;
  }

  function renderGameCards(selector, gameList) {
    const container = document.querySelector(selector);
    if (!container) return;
    container.innerHTML = gameList.map(createGameCard).join("");
  }

  function renderCatalogSections(catalog) {
    renderGameCards(sectionSelectors.deals, catalog.filter((game) => game.discount > 0));
    renderGameCards(sectionSelectors.featured, catalog);
    renderGameCards(sectionSelectors.newReleases, catalog.filter((game) => game.newRelease));
    renderGameCards(sectionSelectors.topRated, catalog.filter((game) => game.topRated));
  }

  function renderCategoryOptions(catalog) {
    const select = document.querySelector("#category-filter");
    if (!select) return;

    select.length = 1;
    const genres = [...new Set(catalog.map((game) => game.genre))]
      .sort((first, second) => first.localeCompare(second));
    select.insertAdjacentHTML("beforeend", genres.map((genre) => (
      `<option value="${escapeHTML(genre)}">${escapeHTML(genre)}</option>`
    )).join(""));
  }

  function filterGames(catalog, filters) {
    const query = filters.query.trim().toLowerCase();

    return catalog.filter((game) => {
      if (!searchTextCache.has(game)) {
        searchTextCache.set(game, [game.title, game.description, game.genre, game.category, ...game.platform].join(" ").toLowerCase());
      }
      const searchableText = searchTextCache.get(game);

      return (!query || searchableText.includes(query))
        && (filters.category === "all" || game.genre === filters.category)
        && (!filters.featured || game.featured)
        && (!filters.topRated || game.topRated)
        && (!filters.newRelease || game.newRelease);
    });
  }

  function sortGames(gameList, sortBy) {
    const sortedGames = [...gameList];
    if (sortBy === "price-low") sortedGames.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") sortedGames.sort((a, b) => b.price - a.price);
    return sortedGames;
  }

  function renderCatalogResults(catalog, filters) {
    const results = sortGames(filterGames(catalog, filters), filters.sortBy);
    const count = document.querySelector("#catalog-count");
    const emptyState = document.querySelector("#catalog-empty");

    renderGameCards(sectionSelectors.featured, results);
    if (count) count.textContent = `${results.length} ${results.length === 1 ? "game" : "games"}`;
    if (emptyState) emptyState.hidden = results.length !== 0;
  }

  function createGameModal(game) {
    const title = escapeHTML(game.title);
    const description = escapeHTML(game.description);
    const genre = escapeHTML(game.genre);
    const image = escapeHTML(game.image);
    const platforms = game.platform.map(escapeHTML).join(" · ");

    return `
      <button class="game-modal__close" type="button" data-action="close-modal" aria-label="Close game details">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"></path></svg>
      </button>
      <div class="game-modal__media">
        <img src="${image}" alt="${title} cover artwork" width="800" height="900">
        ${game.discount > 0 ? `<span class="game-modal__discount">Save ${game.discount}%</span>` : ""}
      </div>
      <div class="game-modal__content">
        <p class="eyebrow">${genre}</p>
        <h2 id="modal-game-title">${title}</h2>
        <p class="game-modal__description">${description}</p>
        <dl class="game-modal__details">
          <div><dt>Genre</dt><dd>${genre}</dd></div>
          <div><dt>Platform</dt><dd>${platforms}</dd></div>
          <div><dt>Rating</dt><dd><span aria-hidden="true">★</span> ${game.rating.toFixed(1)} / 5</dd></div>
        </dl>
        <div class="game-modal__purchase">
          <div><span>Price</span><strong>${formatPrice(game.price)}</strong></div>
          <button class="button button--primary" type="button" data-action="buy-now" data-game-id="${game.id}">Buy now</button>
        </div>
        <div class="game-modal__actions">
          <button class="button button--secondary" type="button" data-action="add-to-cart" data-game-id="${game.id}">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6L5 8Z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path></svg>
            Add to cart
          </button>
          <button class="button button--secondary" type="button" data-action="favorite" data-game-id="${game.id}" aria-pressed="false">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"></path></svg>
            Favorite
          </button>
        </div>
      </div>`;
  }

  function openGameModal(game, trigger) {
    const modal = document.querySelector("#game-modal");
    const content = document.querySelector("#game-modal-content");
    if (!modal || !content) return;

    clearTimeout(closeTimer);
    modalTrigger = trigger;
    content.innerHTML = createGameModal(game);
    modal.classList.remove("is-closing");
    modal.showModal();
    document.body.classList.add("modal-open");
    content.querySelector("[data-action='close-modal']").focus();
  }

  function syncModalLock() {
    document.body.classList.toggle("modal-open", Boolean(document.querySelector("dialog[open]")));
  }

  function closeGameModal() {
    const modal = document.querySelector("#game-modal");
    if (!modal?.open || modal.classList.contains("is-closing")) return;

    modal.classList.add("is-closing");
    closeTimer = setTimeout(() => {
      modal.close();
      modal.classList.remove("is-closing");
      syncModalLock();
      modalTrigger?.focus();
      modalTrigger = null;
    }, 180);
  }

  function updateCommerceUI(cart, wishlist, gameIndex) {
    const cartCount = document.querySelector("#cart-count");
    const wishlistCount = document.querySelector("#wishlist-count");
    const wishlistIds = new Set(wishlist);

    if (cartCount) {
      cartCount.textContent = cart.length;
      cartCount.parentElement.setAttribute("aria-label", `Shopping cart, ${cart.length} ${cart.length === 1 ? "item" : "items"}`);
    }

    if (wishlistCount) {
      wishlistCount.textContent = wishlist.length;
      wishlistCount.parentElement.setAttribute("aria-label", `Wishlist, ${wishlist.length} ${wishlist.length === 1 ? "item" : "items"}`);
    }

    document.querySelectorAll("[data-action='favorite'][data-game-id]").forEach((button) => {
      const gameId = Number(button.dataset.gameId);
      const isFavorite = wishlistIds.has(gameId);
      button.setAttribute("aria-pressed", String(isFavorite));

      const game = gameIndex.get(gameId);
      if (game) button.setAttribute("aria-label", `${isFavorite ? "Remove" : "Add"} ${game.title} ${isFavorite ? "from" : "to"} wishlist`);
    });
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;

    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  function initializeScrollReveal() {
    const elements = document.querySelectorAll(".content-section, .about, .contact, .site-footer");
    elements.forEach((element) => element.classList.add("reveal"));

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px" });

    elements.forEach((element) => observer.observe(element));
  }

  function animateCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function animate(counter) {
      const target = Number(counter.dataset.counter);
      const decimals = Number(counter.dataset.decimals || 0);
      const suffix = counter.dataset.suffix || "";
      const duration = reduceMotion ? 0 : 1200;
      const start = performance.now();

      function update(now) {
        const progress = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        counter.textContent = `${(target * easedProgress).toFixed(decimals)}${suffix}`;
        if (progress < 1) requestAnimationFrame(update);
      }

      requestAnimationFrame(update);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animate);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.7 });

    counters.forEach((counter) => observer.observe(counter));
  }

  function startDealsCountdown() {
    const countdown = document.querySelector("#deal-countdown");
    if (!countdown) return null;
    const fields = Object.freeze({
      hours: countdown.querySelector("[data-countdown='hours']"),
      minutes: countdown.querySelector("[data-countdown='minutes']"),
      seconds: countdown.querySelector("[data-countdown='seconds']")
    });

    function update() {
      const now = new Date();
      const deadline = new Date(now);
      deadline.setHours(23, 59, 59, 999);
      const remaining = Math.max(0, deadline - now);
      const hours = Math.floor(remaining / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);

      fields.hours.textContent = String(hours).padStart(2, "0");
      fields.minutes.textContent = String(minutes).padStart(2, "0");
      fields.seconds.textContent = String(seconds).padStart(2, "0");
    }

    update();
    return window.setInterval(update, 1000);
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

  function getValidationMessage(input, form) {
    const value = input.value.trim();
    if (!value) return `${input.labels?.[0]?.textContent || "This field"} is required.`;
    if (input.name === "name" && value.length < 2) return "Name must contain at least 2 characters.";
    if (input.name === "email" && !emailPattern.test(value)) return "Enter a valid email address.";
    if (input.name === "password" && value.length < 8) return "Password must contain at least 8 characters.";
    if (input.name === "confirmPassword" && value !== form.elements.password.value) return "Passwords do not match.";
    if (input.name === "message" && value.length < 10) return "Message must contain at least 10 characters.";
    return "";
  }

  function validateField(input, form = input.form) {
    const error = document.querySelector(`#${input.getAttribute("aria-describedby")}`);
    const message = getValidationMessage(input, form);
    input.setAttribute("aria-invalid", String(Boolean(message)));
    input.closest(".form-field")?.classList.toggle("has-error", Boolean(message));
    if (error) error.textContent = message;
    return !message;
  }

  function validateForm(form) {
    const fields = [...form.querySelectorAll("input[required], textarea[required]")];
    const isValid = fields.map((field) => validateField(field, form)).every(Boolean);
    if (!isValid) fields.find((field) => field.getAttribute("aria-invalid") === "true")?.focus();
    return isValid;
  }

  function clearFormErrors(form) {
    form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
    form.querySelectorAll(".form-field").forEach((field) => field.classList.remove("has-error"));
    form.querySelectorAll(".form-error").forEach((error) => { error.textContent = ""; });
  }

  function setAuthView(view) {
    const modal = document.querySelector("#auth-modal");
    if (!modal) return;
    const isLogin = view === "login";
    const loginForm = modal.querySelector("#login-form");
    const registerForm = modal.querySelector("#register-form");

    loginForm.hidden = !isLogin;
    registerForm.hidden = isLogin;
    modal.setAttribute("aria-labelledby", isLogin ? "auth-title" : "register-title");
    modal.querySelectorAll("[data-auth-view]").forEach((tab) => {
      const isActive = tab.dataset.authView === view;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.setAttribute("tabindex", isActive ? "0" : "-1");
    });
    clearFormErrors(isLogin ? loginForm : registerForm);
    window.setTimeout(() => (isLogin ? loginForm : registerForm).querySelector("input")?.focus(), 0);
  }

  function openAuthModal(trigger, view = "login") {
    const modal = document.querySelector("#auth-modal");
    if (!modal) return;
    authTrigger = trigger;
    setAuthView(view);
    modal.showModal();
    document.body.classList.add("modal-open");
  }

  function closeAuthModal() {
    const modal = document.querySelector("#auth-modal");
    if (!modal?.open) return;
    modal.close();
    syncModalLock();
    authTrigger?.focus();
    authTrigger = null;
  }

  return Object.freeze({
    createGameCard,
    createGameModal,
    renderGameCards,
    renderCatalogSections,
    renderCategoryOptions,
    filterGames,
    sortGames,
    renderCatalogResults,
    openGameModal,
    closeGameModal,
    updateCommerceUI,
    showToast,
    initializeScrollReveal,
    animateCounters,
    startDealsCountdown,
    validateField,
    validateForm,
    clearFormErrors,
    setAuthView,
    openAuthModal,
    closeAuthModal
  });
})();
