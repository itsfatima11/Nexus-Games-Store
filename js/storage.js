/** Nexus Games Store — Persistent cart and wishlist storage. */

"use strict";

const NexusStorage = (() => {
  const keys = Object.freeze({
    cart: "nexus-games-cart",
    wishlist: "nexus-games-wishlist",
    theme: "nexus-games-theme"
  });

  function readIds(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value)
        ? value.filter((id) => Number.isInteger(id) && id > 0)
        : [];
    } catch (error) {
      console.warn(`Unable to read ${key} from LocalStorage.`, error);
      return [];
    }
  }

  function writeIds(key, ids) {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch (error) {
      console.warn(`Unable to save ${key} to LocalStorage.`, error);
    }
    return ids;
  }

  function getCart() {
    return readIds(keys.cart);
  }

  function getWishlist() {
    return [...new Set(readIds(keys.wishlist))];
  }

  function addToCart(gameId) {
    return writeIds(keys.cart, [...getCart(), gameId]);
  }

  function toggleWishlist(gameId) {
    const wishlist = getWishlist();
    const exists = wishlist.includes(gameId);
    const updatedWishlist = exists
      ? wishlist.filter((id) => id !== gameId)
      : [...wishlist, gameId];

    writeIds(keys.wishlist, updatedWishlist);
    return { items: updatedWishlist, added: !exists };
  }

  function getTheme() {
    try {
      const theme = localStorage.getItem(keys.theme);
      return theme === "light" || theme === "dark" ? theme : null;
    } catch (error) {
      console.warn("Unable to read the theme from LocalStorage.", error);
      return null;
    }
  }

  function setTheme(theme) {
    const safeTheme = theme === "light" ? "light" : "dark";
    try {
      localStorage.setItem(keys.theme, safeTheme);
    } catch (error) {
      console.warn("Unable to save the theme to LocalStorage.", error);
    }
    return safeTheme;
  }

  return Object.freeze({ getCart, getWishlist, addToCart, toggleWishlist, getTheme, setTheme });
})();
