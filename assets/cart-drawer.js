class CartDrawer extends HTMLElement {
  constructor() {
    super();

    this.addEventListener(
      "keyup",
      (evt) => evt.code === "Escape" && this.close(),
    );

    this.querySelector("#CartDrawer-Overlay")?.addEventListener(
      "click",
      this.close.bind(this),
    );

    this.setHeaderCartIconAccessibility();

    // COSMIC — Initialize auto-hide scrollbar
    this.initAutoHideScrollbar();
  }

  /* ==========================================
     COSMIC — AUTO HIDE SCROLLBAR
  ========================================== */

  initAutoHideScrollbar() {
    const timers = new WeakMap();

    // Detect scrolling inside cart drawer
    this.addEventListener(
      "scroll",
      (event) => {
        const element = event.target;

        if (!(element instanceof HTMLElement)) return;

        // Only handle vertically scrollable elements
        if (element.scrollHeight <= element.clientHeight) return;

        // Show scrollbar while scrolling
        element.classList.add("cosmic-is-scrolling");

        // Reset previous timer
        clearTimeout(timers.get(element));

        // Hide scrollbar after 1 second
        const timer = setTimeout(() => {
          element.classList.remove("cosmic-is-scrolling");
        }, 1000);

        timers.set(element, timer);
      },
      {
        capture: true,
        passive: true,
      },
    );
  }

  /* ==========================================
     HEADER CART ICON ACCESSIBILITY
  ========================================== */

  setHeaderCartIconAccessibility() {
    const cartLink = document.querySelector("#cart-icon-bubble");

    if (!cartLink) return;

    cartLink.setAttribute("role", "button");
    cartLink.setAttribute("aria-haspopup", "dialog");

    cartLink.addEventListener("click", (event) => {
      event.preventDefault();
      this.open(cartLink);
    });

    cartLink.addEventListener("keydown", (event) => {
      if (event.code.toUpperCase() === "SPACE") {
        event.preventDefault();
        this.open(cartLink);
      }
    });
  }

  /* ==========================================
     OPEN CART DRAWER
  ========================================== */

  open(triggeredBy) {
    if (this.classList.contains("active")) return;

    if (triggeredBy) {
      this.setActiveElement(triggeredBy);
    }

    const cartDrawerNote = this.querySelector('[id^="Details-"] summary');

    if (cartDrawerNote && !cartDrawerNote.hasAttribute("role")) {
      this.setSummaryAccessibility(cartDrawerNote);
    }

    // Open drawer with animation
    setTimeout(() => {
      this.classList.add("animate", "active");
    });

    this.addEventListener(
      "transitionend",
      () => {
        const containerToTrapFocusOn = this.classList.contains("is-empty")
          ? this.querySelector(".drawer__inner-empty")
          : document.getElementById("CartDrawer");

        const focusElement =
          this.querySelector(".drawer__inner") ||
          this.querySelector(".drawer__close");

        trapFocus(containerToTrapFocusOn, focusElement);
      },
      { once: true },
    );

    // Disable background scrolling
    document.body.classList.add("overflow-hidden");

    // Shopify cart view event
    this.querySelector("cart-drawer-items")?.dispatchViewEvent();
  }

  /* ==========================================
     CLOSE CART DRAWER
  ========================================== */

  close() {
    this.classList.remove("active");

    removeTrapFocus(this.activeElement);

    document.body.classList.remove("overflow-hidden");

    // Hide scrollbar when drawer closes
    this.querySelectorAll(".cosmic-is-scrolling").forEach((element) => {
      element.classList.remove("cosmic-is-scrolling");
    });
  }

  /* ==========================================
     SUMMARY ACCESSIBILITY
  ========================================== */

  setSummaryAccessibility(cartDrawerNote) {
    cartDrawerNote.setAttribute("role", "button");

    cartDrawerNote.setAttribute("aria-expanded", "false");

    if (cartDrawerNote.nextElementSibling?.getAttribute("id")) {
      cartDrawerNote.setAttribute(
        "aria-controls",
        cartDrawerNote.nextElementSibling.id,
      );
    }

    cartDrawerNote.addEventListener("click", (event) => {
      event.currentTarget.setAttribute(
        "aria-expanded",
        !event.currentTarget.closest("details").hasAttribute("open"),
      );
    });

    cartDrawerNote.parentElement.addEventListener("keyup", onKeyUpEscape);
  }

  /* ==========================================
     UPDATE CART DRAWER CONTENT
  ========================================== */

  renderContents(parsedState) {
    this.querySelector(".drawer__inner")?.classList.remove("is-empty");

    this.productId = parsedState.id;

    this.getSectionsToRender().forEach((section) => {
      const sectionElement = section.selector
        ? document.querySelector(section.selector)
        : document.getElementById(section.id);

      if (!sectionElement) return;

      sectionElement.innerHTML = this.getSectionInnerHTML(
        parsedState.sections[section.id],
        section.selector,
      );
    });

    setTimeout(() => {
      this.querySelector("#CartDrawer-Overlay")?.addEventListener(
        "click",
        this.close.bind(this),
      );

      this.open();
    });
  }

  /* ==========================================
     GET SECTION HTML
  ========================================== */

  getSectionInnerHTML(html, selector = ".shopify-section") {
    return new DOMParser()
      .parseFromString(html, "text/html")
      .querySelector(selector).innerHTML;
  }

  /* ==========================================
     SECTIONS TO UPDATE
  ========================================== */

  getSectionsToRender() {
    return [
      {
        id: "cart-drawer",
        selector: "#CartDrawer",
      },
      {
        id: "cart-icon-bubble",
      },
    ];
  }

  /* ==========================================
     GET SECTION DOM
  ========================================== */

  getSectionDOM(html, selector = ".shopify-section") {
    return new DOMParser()
      .parseFromString(html, "text/html")
      .querySelector(selector);
  }

  /* ==========================================
     SET ACTIVE ELEMENT
  ========================================== */

  setActiveElement(element) {
    this.activeElement = element;
  }
}

customElements.define("cart-drawer", CartDrawer);

/* ==========================================
   CART DRAWER ITEMS
========================================== */

class CartDrawerItems extends CartItems {
  getSectionsToRender() {
    return [
      {
        id: "CartDrawer",
        section: "cart-drawer",
        selector: ".drawer__inner",
      },
      {
        id: "cart-icon-bubble",
        section: "cart-icon-bubble",
        selector: ".shopify-section",
      },
    ];
  }
}

customElements.define("cart-drawer-items", CartDrawerItems);
