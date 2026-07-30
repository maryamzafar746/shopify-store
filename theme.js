/**
 * Theme JavaScript — Shopify OS 2.0
 * Handles global interactions and utilities.
 */

(function () {
  "use strict";

  // --- Mobile Menu Toggle ---
  function initMobileMenu() {
    var menuToggle = document.querySelector(".header__menu-toggle");
    var nav = document.querySelector(".header__nav");

    if (!menuToggle || !nav) return;

    menuToggle.addEventListener("click", function () {
      var expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", !expanded);
      nav.classList.toggle("header__nav--open");
    });
  }

  // --- Cart Drawer Toggle ---
  function initCartDrawer() {
    var cartToggle = document.querySelector(".header__cart-toggle");
    var cartDrawer = document.getElementById("cartDrawer");
    var cartOverlay = document.getElementById("cartDrawerOverlay");
    var cartClose = document.getElementById("cartDrawerClose");

    if (!cartToggle || !cartDrawer) return;

    function openDrawer() {
      cartDrawer.classList.add("is-open");
      if (cartOverlay) cartOverlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
      cartDrawer.classList.remove("is-open");
      if (cartOverlay) cartOverlay.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    cartToggle.addEventListener("click", function (e) {
      e.preventDefault();
      openDrawer();
    });

    if (cartClose) {
      cartClose.addEventListener("click", closeDrawer);
    }

    if (cartOverlay) {
      cartOverlay.addEventListener("click", closeDrawer);
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeDrawer();
      }
    });
  }

  // --- Product Form ---
  function initProductForm() {
    var forms = document.querySelectorAll(".product-form");

    forms.forEach(function (form) {
      form.addEventListener("submit", function (e) {
        var submitBtn = form.querySelector('[type="submit"]');
        if (!submitBtn) return;

        submitBtn.disabled = true;
        submitBtn.textContent = "Adding...";

        var formData = new FormData(form);
        fetch(form.action, {
          method: "POST",
          body: formData,
          headers: {
            "X-Requested-With": "XMLHttpRequest"
          }
        })
          .then(function (response) {
            return response.json();
          })
          .then(function (data) {
            if (data.status) {
              submitBtn.textContent = "Added!";
              if (typeof cartDrawer !== "undefined") {
                cartDrawer.refresh();
              }
            } else {
              submitBtn.textContent = "Error";
            }

            setTimeout(function () {
              submitBtn.disabled = false;
              submitBtn.textContent = "Add to Cart";
            }, 1500);
          })
          .catch(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = "Add to Cart";
          });
      });
    });
  }

  // --- Smooth Scroll ---
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        var target = document.querySelector(anchor.getAttribute("href"));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      });
    });
  }

  // --- Initialize ---
  function init() {
    initMobileMenu();
    initCartDrawer();
    initProductForm();
    initSmoothScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
