/*
 * COSMIC FASHION — WISHLIST
 *
 * Features:
 * - Add product to wishlist
 * - Remove product from wishlist
 * - Save wishlist in localStorage
 * - Restore wishlist after page refresh
 * - Keep duplicate product cards in sync
 * - Support Shopify AJAX filtering/sorting
 */

(() => {
  const STORAGE_KEY = "cosmic-wishlist";

  // Get saved wishlist from browser storage
  function getWishlist() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [];

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return [...new Set(parsed.map(String))];
    } catch (error) {
      console.warn("Unable to read wishlist:", error);
      return [];
    }
  }

  // Save wishlist to browser storage
  function saveWishlist(wishlist) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist));

      return true;
    } catch (error) {
      console.warn("Unable to save wishlist:", error);
      return false;
    }
  }

  // Update all heart icons according to saved products
  function updateWishlistButtons() {
    const wishlist = new Set(getWishlist());

    const buttons = document.querySelectorAll(
      ".cosmic-new-in .cosmic-wishlist-btn",
    );

    buttons.forEach((button) => {
      const productId = button.dataset.productId;

      if (!productId) return;

      const isSaved = wishlist.has(String(productId));

      button.classList.toggle("is-active", isSaved);

      button.setAttribute("aria-pressed", String(isSaved));

      button.setAttribute(
        "aria-label",
        isSaved ? "Remove from wishlist" : "Add to wishlist",
      );

      button.title = isSaved ? "Remove from wishlist" : "Add to wishlist";
    });
  }

  // Add or remove product
  function toggleWishlist(productId) {
    const wishlist = getWishlist();

    const id = String(productId);

    const isAlreadySaved = wishlist.includes(id);

    const updatedWishlist = isAlreadySaved
      ? wishlist.filter((item) => item !== id)
      : [...wishlist, id];

    const saved = saveWishlist(updatedWishlist);

    if (!saved) return;

    updateWishlistButtons();

    document.dispatchEvent(
      new CustomEvent("cosmic:wishlist-updated", {
        detail: {
          productId: id,
          added: !isAlreadySaved,
          wishlist: updatedWishlist,
          count: updatedWishlist.length,
        },
      }),
    );
  }

  // Handle clicks using event delegation
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".cosmic-new-in .cosmic-wishlist-btn");

    if (!button) return;

    event.preventDefault();
    event.stopPropagation();

    const productId = button.dataset.productId;

    if (!productId) return;

    toggleWishlist(productId);
  });

  // Restore wishlist when the page loads
  function initializeWishlist() {
    updateWishlistButtons();

    // Watch for product cards replaced by
    // Shopify filtering or sorting
    const collection = document.querySelector(".cosmic-new-in");

    if (!collection) return;

    const observer = new MutationObserver((mutations) => {
      const hasNewNodes = mutations.some(
        (mutation) => mutation.addedNodes.length > 0,
      );

      if (hasNewNodes) {
        updateWishlistButtons();
      }
    });

    observer.observe(collection, {
      childList: true,
      subtree: true,
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeWishlist);
  } else {
    initializeWishlist();
  }

  // Sync wishlist if another browser tab updates it
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) {
      updateWishlistButtons();
    }
  });
})();
