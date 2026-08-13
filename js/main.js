/* ============================================================
   SCVK Showroom — shared behaviour
   ============================================================ */

(function () {
  "use strict";

  /* ---------------- Mobile nav toggle ---------------- */

  var toggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (toggle && navLinks) {
    toggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------- Product catalogue ---------------- */

  var PRODUCTS = [
    { id: 1,  name: "Aurelia Anklet",        category: "anklets",  price: 4200, img: "assets/products/anklet-1.svg",
      desc: "A delicate gold anklet with hand-woven links and a single charm, made for everyday grace." },
    { id: 2,  name: "Marigold Chain",        category: "anklets",  price: 5600, img: "assets/products/anklet-2.svg",
      desc: "Twin strands of polished gold that catch the light with every step, finished with a dainty drop charm." },
    { id: 3,  name: "Solitaire Band",        category: "rings",     price: 12500, img: "assets/products/ring-1.svg",
      desc: "A timeless 18k gold band crowned with a softly rounded stone, cut for maximum brilliance." },
    { id: 4,  name: "Eternity Ring",         category: "rings",     price: 18900, img: "assets/products/ring-2.svg",
      desc: "A full circle of channel-set stones symbolising love without end, in warm yellow gold." },
    { id: 5,  name: "Celestia Bangles",      category: "bangles",   price: 9800, img: "assets/products/bangle-1.svg",
      desc: "A pair of weighty gold bangles with a smooth, mirror-polished finish and classic silhouette." },
    { id: 6,  name: "Heritage Duet",         category: "bangles",   price: 14500, img: "assets/products/bangle-2.svg",
      desc: "Traditional bangles in contrasting textures, stacked for an heirloom-worthy statement." },
    { id: 7,  name: "Nocturne Studs",        category: "earrings",  price: 7300, img: "assets/products/earring-1.svg",
      desc: "Understated gold hoop studs that frame the face with a quiet, refined glow." },
    { id: 8,  name: "Mira Drop Earrings",    category: "earrings",  price: 11200, img: "assets/products/earring-2.svg",
      desc: "Graceful drop earrings with a gentle sway, perfect for evenings and celebrations alike." }
  ];

  var CATEGORY_LABELS = {
    anklets: "Anklets",
    rings: "Rings",
    bangles: "Bangles",
    earrings: "Earrings"
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var state = { category: "all", query: "" };

  function priceOf(p) {
    return "₹" + Number(p.price).toLocaleString("en-IN");
  }

  function renderGrid() {
    var grid = document.querySelector(".product-grid");
    if (!grid) return;

    var q = state.query.trim().toLowerCase();
    var items = PRODUCTS.filter(function (p) {
      var inCat = state.category === "all" || p.category === state.category;
      var inQuery = !q || p.name.toLowerCase().indexOf(q) !== -1;
      return inCat && inQuery;
    });

    if (!items.length) {
      grid.innerHTML =
        '<div class="empty-state">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.5" stroke-linecap="round">' +
        '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>' +
        "<p>No pieces match your search. Try a different name or category.</p></div>";
      return;
    }

    grid.innerHTML = items.map(function (p) {
      return (
        '<article class="product-card" data-id="' + p.id + '" role="button" tabindex="0" aria-label="View ' + escapeHtml(p.name) + '">' +
        '<div class="img-wrap">' +
        '<img src="' + p.img + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
        '<span class="cat-tag">' + CATEGORY_LABELS[p.category] + "</span>" +
        "</div>" +
        '<div class="card-body"><h3>' + escapeHtml(p.name) + "</h3>" +
        '<span class="price">' + priceOf(p) + "</span></div>" +
        "</article>"
      );
    }).join("");

    grid.querySelectorAll(".product-card").forEach(function (card) {
      function open() { openModal(Number(card.dataset.id)); }
      card.addEventListener("click", open);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
      });
    });

    var resultCount = document.querySelector(".result-count");
    if (resultCount) {
      resultCount.textContent = items.length + (items.length === 1 ? " piece" : " pieces");
    }
  }

  /* ---------------- Category filters ---------------- */

  document.querySelectorAll(".category-list button, .store-drawer .category-list button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.category = btn.dataset.category || "all";
      document.querySelectorAll(".category-list button").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      document.querySelectorAll(".store-drawer .category-list button").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      renderGrid();
    });
  });

  /* ---------------- Search ---------------- */

  var search = document.querySelector(".search-box input");
  if (search) {
    search.addEventListener("input", function () {
      state.query = search.value;
      renderGrid();
    });
  }

  /* ---------------- Initial render + URL preselect ---------------- */

  if (document.querySelector(".product-grid")) {
    var params = new URLSearchParams(window.location.search);
    var preset = params.get("cat");
    if (preset && CATEGORY_LABELS[preset]) {
      state.category = preset;
      document.querySelectorAll(".category-list button").forEach(function (b) {
        b.classList.toggle("active", b.dataset.category === preset);
      });
      document.querySelectorAll(".store-drawer .category-list button").forEach(function (b) {
        b.classList.toggle("active", b.dataset.category === preset);
      });
    }
    renderGrid();
  }

  /* ---------------- Product detail modal ---------------- */

  var modal = document.querySelector(".modal");
  if (modal) {
    var closeBtn = modal.querySelector(".modal-close");
    function closeModal() {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    }
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    });
  }

  function openModal(id) {
    var p = PRODUCTS.find(function (x) { return x.id === id; });
    if (!p || !modal) return;
    modal.querySelector(".modal-panel").innerHTML =
      '<button class="modal-close" aria-label="Close">&#10005;</button>' +
      '<img src="' + p.img + '" alt="' + escapeHtml(p.name) + '">' +
      '<div class="modal-body">' +
      '<span class="cat-tag-static">' + CATEGORY_LABELS[p.category] + "</span>" +
      "<h2>" + escapeHtml(p.name) + "</h2>" +
      '<div class="price">' + priceOf(p) + "</div>" +
      "<p class=\"desc\">" + escapeHtml(p.desc) + "</p>" +
      '<button class="btn btn--gold" type="button">Add to Enquiry</button>' +
      "</div>";
    modal.querySelector(".modal-close").addEventListener("click", closeModal);
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  /* ---------------- Mobile store drawer ---------------- */

  var filterToggle = document.querySelector(".filter-toggle");
  var drawer = document.querySelector(".store-drawer");
  var backdrop = document.querySelector(".drawer-backdrop");
  if (filterToggle && drawer) {
    function openDrawer() {
      drawer.classList.add("open");
      if (backdrop) backdrop.classList.add("open");
    }
    function closeDrawer() {
      drawer.classList.remove("open");
      if (backdrop) backdrop.classList.remove("open");
    }
    filterToggle.addEventListener("click", openDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);
    drawer.querySelector(".drawer-close").addEventListener("click", closeDrawer);
  }

  /* ---------------- Contact form ---------------- */

  var form = document.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.querySelector(".form-status");
      var name = (form.querySelector("#name").value || "").trim();
      var email = (form.querySelector("#email").value || "").trim();
      var message = (form.querySelector("#message").value || "").trim();
      var valid = name && email && message && /\S+@\S+\.\S+/.test(email);

      if (!valid) {
        status.textContent = "Please fill in all fields with a valid email address.";
        status.className = "form-status show err";
        return;
      }
      status.textContent = "Thank you, " + name + ". Your message has been received — we will be in touch soon.";
      status.className = "form-status show ok";
      form.reset();
    });
  }

  /* ---------------- Footer year ---------------- */

  document.querySelectorAll(".js-year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
