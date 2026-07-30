/**
 * Cart JavaScript — Shopify OS 2.0
 * Handles cart drawer updates and cart interactions.
 */

(function () {
  "use strict";

  var CartDrawer = {
    drawer: null,
    overlay: null,
    itemsContainer: null,
    countElement: null,
    totalElement: null,

    init: function () {
      this.drawer = document.getElementById("cartDrawer");
      this.overlay = document.getElementById("cartDrawerOverlay");
      this.itemsContainer = document.getElementById("cartDrawerItems");
      this.countElement = document.querySelector(".cart-count");
      this.totalElement = document.querySelector(".cart-drawer__total");

      this.bindEvents();
      this.refresh();
    },

    bindEvents: function () {
      var self = this;

      var closeBtn = document.getElementById("cartDrawerClose");
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          self.close();
        });
      }

      if (this.overlay) {
        this.overlay.addEventListener("click", function () {
          self.close();
        });
      }

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          self.close();
        }
      });

      if (this.itemsContainer) {
        this.itemsContainer.addEventListener("click", function (e) {
          var removeBtn = e.target.closest(".cart-drawer__item-remove");

          if (removeBtn) {
            var key = removeBtn.dataset.key;
            self.updateItem(key, 0);
          }
        });
      }
    },

    open: function () {
      if (this.drawer) this.drawer.classList.add("is-open");
      if (this.overlay) this.overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    },

    close: function () {
      if (this.drawer) this.drawer.classList.remove("is-open");
      if (this.overlay) this.overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    },

    refresh: function () {
      var self = this;

      fetch("/cart.js")
        .then(function (response) {
          return response.json();
        })
        .then(function (cart) {
          self.render(cart);
        })
        .catch(function (error) {
          console.error("Failed to load cart:", error);
        });
    },

    formatMoney: function (cents) {
      return "$" + (cents / 100).toFixed(2);
    },

    render: function (cart) {
      if (!this.itemsContainer) return;

      if (cart.item_count === 0) {
        this.itemsContainer.innerHTML =
          '<p class="cart-drawer__empty">' +
          ((window.cartStrings && window.cartStrings.empty) ||
            "Your cart is empty.") +
          "</p>";
      } else {
        var html = "";

        var self = this;

        cart.items.forEach(function (item) {
          html += `
            <div class="cart-drawer__item">
              <div class="cart-drawer__item-image">
                ${
                  item.image
                    ? `<img src="${item.image}" alt="${item.title}" loading="lazy">`
                    : ""
                }
              </div>

              <div class="cart-drawer__item-details">
                <p class="cart-drawer__item-title">${item.title}</p>
                <p class="cart-drawer__item-price">${self.formatMoney(
                  item.final_line_price
                )}</p>
              </div>

              <button
                class="cart-drawer__item-remove"
                data-key="${item.key}"
                aria-label="Remove item">
                &times;
              </button>
            </div>
          `;
        });

        this.itemsContainer.innerHTML = html;
      }

      if (this.countElement) {
        this.countElement.textContent = cart.item_count;
      }

      if (this.totalElement) {
        this.totalElement.textContent = this.formatMoney(cart.total_price);
      }
    },

    updateItem: function (key, quantity) {
      var data = {
        updates: {}
      };

      data.updates[key] = quantity;

      fetch("/cart/update.js", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      })
        .then(function (response) {
          return response.json();
        })
        .then(function () {
          CartDrawer.refresh();
        })
        .catch(function (error) {
          console.error("Failed to update cart:", error);
        });
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    CartDrawer.init();
  });
})();