/* Cara clothing store: catalogue rendering, cart, checkout and small page forms. */
(function () {
  "use strict";

  var CART_KEY = "cara_cart_v1";
  var ORDER_KEY = "cara_orders_v1";
  var STARS = '<i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>';

  function money(n) {
    return "$" + Number(n).toFixed(2);
  }

  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }

  function getCart() {
    var raw;
    try {
      raw = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch (e) {
      raw = [];
    }
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (line) {
      return byId(line.id) && line.qty > 0;
    });
  }

  function setCart(lines) {
    localStorage.setItem(CART_KEY, JSON.stringify(lines));
    paint();
  }

  function count() {
    return getCart().reduce(function (s, l) {
      return s + l.qty;
    }, 0);
  }

  function subtotal() {
    return getCart().reduce(function (s, l) {
      return s + byId(l.id).price * l.qty;
    }, 0);
  }

  function add(id, size, qty) {
    var product = byId(id);
    if (!product) return false;
    var lines = getCart();
    var chosen = size || product.sizes[1] || product.sizes[0];
    var line = null;
    lines.forEach(function (l) {
      if (l.id === id && l.size === chosen) line = l;
    });
    if (line) line.qty += qty || 1;
    else lines.push({ id: id, size: chosen, qty: qty || 1 });
    setCart(lines);
    return true;
  }

  function step(id, size, delta) {
    var lines = getCart();
    lines.forEach(function (l) {
      if (l.id === id && l.size === size) l.qty += delta;
    });
    setCart(
      lines.filter(function (l) {
        return l.qty > 0;
      })
    );
  }

  function remove(id, size) {
    setCart(
      getCart().filter(function (l) {
        return !(l.id === id && l.size === size);
      })
    );
  }

  /* ---------- catalogue ---------- */

  function card(product) {
    return (
      '<div class="pro">' +
      '<a class="proImg" href="product.html?id=' + product.id + '"><img src="' + product.img + '" alt="' + product.name + '"></a>' +
      '<div class="des">' +
      "<span>cara</span>" +
      "<h5>" + product.name + "</h5>" +
      '<div class="stars">' + STARS + "</div>" +
      '<div class="proRow"><h4>' + money(product.price) + "</h4>" +
      '<button type="button" class="cart addBtn" data-add="' + product.id + '" aria-label="Add ' + product.name + ' to cart"><i class="fa-solid fa-cart-shopping"></i></button></div>' +
      "</div></div>"
    );
  }

  function paintGrids() {
    var grids = document.querySelectorAll("[data-products]");
    Array.prototype.forEach.call(grids, function (grid) {
      var filter = grid.getAttribute("data-products");
      var list = PRODUCTS.filter(function (p) {
        if (filter === "featured") return ["f1", "f2", "f3", "f6", "f7", "f8", "f5", "f4"].indexOf(p.id) !== -1;
        if (filter === "new") return ["n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8"].indexOf(p.id) !== -1;
        if (filter === "sale") return Boolean(p.oldPrice);
        if (!filter || filter === "all") return true;
        return p.category === filter;
      });
      grid.innerHTML = list.map(card).join("");
    });

    var counter = document.querySelector("[data-count]");
    if (counter) counter.textContent = String(document.querySelectorAll("[data-products] .pro").length);
  }

  /* ---------- cart badge + cart page ---------- */

  function paintBadge() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-cart-count]"), function (el) {
      el.textContent = String(count());
    });
  }

  function paintCartPage() {
    var holder = document.querySelector("[data-cart-list]");
    if (!holder) return;
    var lines = getCart();
    var empty = document.querySelector("[data-cart-empty]");
    var summary = document.querySelector("[data-cart-summary]");
    if (!lines.length) {
      holder.innerHTML = "";
      if (empty) empty.style.display = "block";
      if (summary) summary.style.display = "none";
      return;
    }
    if (empty) empty.style.display = "none";
    if (summary) summary.style.display = "block";
    holder.innerHTML = lines
      .map(function (line) {
        var p = byId(line.id);
        return (
          '<div class="cartLine" data-line="' + p.id + '" data-size="' + line.size + '">' +
          '<img src="' + p.img + '" alt="' + p.name + '">' +
          '<div class="cartLineInfo"><h5>' + p.name + "</h5><span>Size " + line.size + " &middot; " + money(p.price) + "</span></div>" +
          '<div class="qtyBox"><button type="button" data-step="-1" aria-label="Decrease quantity">-</button><span>' + line.qty + "</span><button type=\"button\" data-step=\"1\" aria-label=\"Increase quantity\">+</button></div>" +
          '<strong class="lineTotal">' + money(p.price * line.qty) + "</strong>" +
          '<button type="button" class="removeLine" aria-label="Remove item"><i class="fa-solid fa-trash"></i></button>' +
          "</div>"
        );
      })
      .join("");
    var sub = document.querySelector("[data-cart-subtotal]");
    var total = document.querySelector("[data-cart-total]");
    if (sub) sub.textContent = money(subtotal());
    if (total) total.textContent = money(subtotal());
    var items = document.querySelector("[data-cart-items]");
    if (items) items.textContent = String(count());
  }

  /* ---------- product page ---------- */

  function paintProduct() {
    var holder = document.querySelector("[data-product]");
    if (!holder) return;
    var id = new URLSearchParams(location.search).get("id");
    var product = byId(id) || PRODUCTS[0];
    var sizes = product.sizes
      .map(function (s, i) {
        return '<option value="' + s + '"' + (i === 1 ? " selected" : "") + ">" + s + "</option>";
      })
      .join("");
    holder.innerHTML =
      '<div class="singleImg"><img src="' + product.img + '" alt="' + product.name + '"></div>' +
      '<div class="singleInfo">' +
      "<h2>" + product.name + "</h2>" +
      '<div class="stars">' + STARS + "</div>" +
      "<h3>" + money(product.price) + (product.oldPrice ? " <s>" + money(product.oldPrice) + "</s>" : "") + "</h3>" +
      "<p>" + product.desc + "</p>" +
      '<div class="singleRow"><label for="sizePick">Size</label><select id="sizePick">' + sizes + "</select>" +
      '<label for="qtyPick">Quantity</label><input id="qtyPick" type="number" min="1" max="10" value="1"></div>' +
      '<button type="button" class="normal addToCart" data-add="' + product.id + '">Add to cart</button>' +
      '<a class="normal outline" href="shop.html">Back to shop</a>' +
      '<p class="singleNote">Category: ' + product.category + ". Free delivery on orders over $75.</p>" +
      "</div>";
    document.title = product.name + " | Cara";
  }

  /* ---------- checkout ---------- */

  function paintCheckout() {
    var holder = document.querySelector("[data-checkout-items]");
    if (!holder) return;
    var lines = getCart();
    if (!lines.length) {
      holder.innerHTML = '<p class="muted">Your cart is empty. <a href="shop.html">Go to the shop</a>.</p>';
      return;
    }
    holder.innerHTML = lines
      .map(function (line) {
        var p = byId(line.id);
        return '<div class="sumRow"><span>' + p.name + " &times; " + line.qty + " (size " + line.size + ")</span><span>" + money(p.price * line.qty) + "</span></div>";
      })
      .join("");
    var sub = document.querySelector("[data-checkout-subtotal]");
    var total = document.querySelector("[data-checkout-total]");
    if (sub) sub.textContent = money(subtotal());
    if (total) total.textContent = money(subtotal());
  }

  function orderNumber() {
    var d = new Date();
    return "CARA-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + String(Math.floor(Math.random() * 9000) + 1000);
  }

  function bindCheckout() {
    var form = document.querySelector("[data-checkout-form]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var get = function (name) {
        var el = form.querySelector('[name="' + name + '"]');
        return el ? el.value.trim() : "";
      };
      var checks = [
        ["fullname", get("fullname").length >= 2],
        ["email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email"))],
        ["phone", /^[0-9+\-\s()]{7,20}$/.test(get("phone"))],
        ["address", get("address").length >= 5],
        ["city", get("city").length >= 2],
        ["zip", /^[0-9A-Za-z\- ]{3,10}$/.test(get("zip"))]
      ];
      var bad = 0;
      checks.forEach(function (pair) {
        var el = form.querySelector('[name="' + pair[0] + '"]');
        if (!el) return;
        el.classList.toggle("invalid", !pair[1]);
        if (!pair[1]) bad++;
      });
      var error = document.querySelector("[data-checkout-error]");
      var lines = getCart();
      if (!lines.length) {
        if (error) {
          error.textContent = "Your cart is empty, so there is nothing to order yet.";
          error.style.display = "block";
        }
        return;
      }
      if (bad) {
        if (error) {
          error.textContent = "Please fill in the highlighted fields before placing the order.";
          error.style.display = "block";
        }
        return;
      }
      if (error) error.style.display = "none";

      var payment = form.querySelector('[name="payment"]:checked');
      var order = {
        number: orderNumber(),
        placedAt: new Date().toISOString(),
        customer: { name: get("fullname"), email: get("email"), phone: get("phone"), address: get("address"), city: get("city"), zip: get("zip") },
        payment: payment ? payment.value : "cod",
        items: lines.map(function (l) {
          var p = byId(l.id);
          return { name: p.name, size: l.size, qty: l.qty, price: p.price };
        }),
        total: subtotal()
      };
      var orders = [];
      try {
        orders = JSON.parse(localStorage.getItem(ORDER_KEY) || "[]");
      } catch (e) {
        orders = [];
      }
      if (!Array.isArray(orders)) orders = [];
      orders.push(order);
      localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
      localStorage.setItem(CART_KEY, JSON.stringify([]));

      var panel = document.querySelector("[data-order-confirmation]");
      if (panel) {
        panel.querySelector("[data-order-number]").textContent = order.number;
        panel.querySelector("[data-order-name]").textContent = order.customer.name;
        panel.querySelector("[data-order-email]").textContent = order.customer.email;
        panel.querySelector("[data-order-address]").textContent = order.customer.address + ", " + order.customer.city + " " + order.customer.zip;
        panel.querySelector("[data-order-payment]").textContent = order.payment === "cod" ? "Cash on delivery" : "Bank transfer";
        panel.querySelector("[data-order-total]").textContent = money(order.total);
        panel.querySelector("[data-order-items]").innerHTML = order.items
          .map(function (item) {
            return '<div class="sumRow"><span>' + item.name + " &times; " + item.qty + " (size " + item.size + ")</span><span>" + money(item.price * item.qty) + "</span></div>";
          })
          .join("");
        form.style.display = "none";
        panel.style.display = "block";
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      paint();
    });
  }

  /* ---------- contact + newsletter ---------- */

  function bindContact() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = form.querySelector('[name="cname"]');
      var email = form.querySelector('[name="cemail"]');
      var message = form.querySelector('[name="cmessage"]');
      [name, email, message].forEach(function (el) {
        el.classList.remove("invalid");
      });
      var ok = true;
      if (name.value.trim().length < 2) {
        name.classList.add("invalid");
        ok = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.classList.add("invalid");
        ok = false;
      }
      if (message.value.trim().length < 10) {
        message.classList.add("invalid");
        ok = false;
      }
      var error = document.querySelector("[data-contact-error]");
      if (!ok) {
        error.textContent = "Please add your name, a valid email and a message of at least 10 characters.";
        error.style.display = "block";
        return;
      }
      error.style.display = "none";
      var panel = document.querySelector("[data-contact-result]");
      panel.querySelector("[data-contact-summary]").textContent = "From " + name.value.trim() + " (" + email.value.trim() + ")\n\n" + message.value.trim();
      panel.querySelector("[data-contact-mail]").href =
        "mailto:hello@cara.example?subject=" + encodeURIComponent("Cara enquiry from " + name.value.trim()) + "&body=" + encodeURIComponent(message.value.trim() + "\n\n" + name.value.trim() + "\n" + email.value.trim());
      panel.style.display = "block";
    });
  }

  function bindNewsletter() {
    var form = document.querySelector("[data-newsletter]");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var input = form.querySelector("input");
      var note = document.querySelector("[data-newsletter-note]");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
        input.classList.add("invalid");
        if (note) {
          note.textContent = "Please enter a valid email address.";
          note.style.display = "block";
        }
        return;
      }
      input.classList.remove("invalid");
      localStorage.setItem("cara_newsletter", input.value.trim());
      if (note) {
        note.textContent = "Thanks - " + input.value.trim() + " is on the list.";
        note.style.display = "block";
      }
      input.value = "";
    });
  }

  /* ---------- wiring ---------- */

  function paint() {
    paintBadge();
    paintCartPage();
    paintCheckout();
  }

  function bind() {
    document.addEventListener("click", function (event) {
      var target = event.target;
      var addBtn = target.closest ? target.closest("[data-add]") : null;
      if (addBtn) {
        event.preventDefault();
        var id = addBtn.getAttribute("data-add");
        var sizePick = document.getElementById("sizePick");
        var qtyPick = document.getElementById("qtyPick");
        var qty = qtyPick ? Math.max(1, parseInt(qtyPick.value, 10) || 1) : 1;
        if (add(id, sizePick ? sizePick.value : null, qty)) {
          var note = document.querySelector("[data-added]");
          if (note) {
            note.textContent = byId(id).name + " added to your cart.";
            note.style.display = "block";
          }
        }
        return;
      }
      var filterBtn = target.closest ? target.closest(".filterBtn") : null;
      if (filterBtn) {
        Array.prototype.forEach.call(document.querySelectorAll(".filterBtn"), function (b) {
          b.classList.remove("active");
        });
        filterBtn.classList.add("active");
        var grid = document.querySelector("[data-products]");
        if (grid) {
          grid.setAttribute("data-products", filterBtn.getAttribute("data-filter"));
          paintGrids();
        }
        return;
      }
      var stepBtn = target.closest ? target.closest("[data-step]") : null;
      if (stepBtn) {
        var line = stepBtn.closest(".cartLine");
        if (line) step(line.getAttribute("data-line"), line.getAttribute("data-size"), Number(stepBtn.getAttribute("data-step")));
        return;
      }
      var removeBtn = target.closest ? target.closest(".removeLine") : null;
      if (removeBtn) {
        var row = removeBtn.closest(".cartLine");
        if (row) remove(row.getAttribute("data-line"), row.getAttribute("data-size"));
      }
    });

    bindCheckout();
    bindContact();
    bindNewsletter();
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintGrids();
    paintProduct();
    bind();
    paint();
  });
})();
