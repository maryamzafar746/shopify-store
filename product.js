/**
 * Product JavaScript — Shopify OS 2.0
 * Handles variant selection, image switching, and product form submission.
 */

(function () {
  "use strict";

  var Product = {
    form: null,
    variantSelect: null,
    priceElement: null,
    imageElement: null,
    images: [],

    init: function () {
      this.form = document.querySelector(".product-form");
      if (!this.form) return;

      this.variantSelect = this.form.querySelector('[name="id"]');
      this.priceElement = this.form.querySelector(".product-price");
      this.imageElement = this.form.closest(".product-template")
        ? this.form.closest(".product-template").querySelector(".product-gallery__image")
        : null;

      this.images = this.getProductImages();

      this.bindEvents();
    },

    getProductImages: function () {
      var imageEl = this.form.querySelector("[data-product-images]");
      if (!imageEl) return [];

      try {
        return JSON.parse(imageEl.dataset.productImages);
      } catch (e) {
        return [];
      }
    },

    bindEvents: function () {
      var self = this;

      if (this.variantSelect) {
        this.variantSelect.addEventListener("change", function () {
          self.updateVariant(this.value);
        });
      }

      // Image thumbnail clicks
      var thumbnails = this.form.querySelectorAll(".product-gallery__thumbnail");
      thumbnails.forEach(function (thumb) {
        thumb.addEventListener("click", function () {
          var src = this.dataset.imageSrc;
          if (self.imageElement && src) {
            self.imageElement.src = src;
            self.imageElement.alt = self.imageElement.alt || "Product image";
          }
        });
      });
    },

    updateVariant: function (variantId) {
      var self = this;

      fetch("/products/" + window.productHandle + ".js")
        .then(function (response) {
          return response.json();
        })
        .then(function (product) {
          var variant = product.variants.find(function (v) {
            return v.id == variantId;
          });

          if (!variant) return;

          // Update price
          if (self.priceElement) {
            self.priceElement.innerHTML = self.formatPrice(variant);
          }

          // Update image
          if (self.imageElement && variant.featured_image) {
            self.imageElement.src = variant.featured_image.src;
            self.imageElement.alt = variant.featured_image.alt || product.title;
          }

          // Update form action with variant ID
          if (self.form) {
            var idInput = self.form.querySelector('[name="id"]');
            if (idInput) {
              idInput.value = variant.id;
            }
          }
        })
        .catch(function () {
          console.error("Failed to load product data.");
        });
    },

    formatPrice: function (variant) {
      if (variant.compare_at_price > variant.price) {
        return (
          '<span class="product-price__regular">' +
          variant.compare_at_price | money +
          '</span> ' +
          '<span class="product-price__sale">' +
          variant.price | money +
          "</span>"
        );
      }

      return (
        '<span class="product-price__current">' +
        variant.price | money +
        "</span>"
      );
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    Product.init();
  });
})();
