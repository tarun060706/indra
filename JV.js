const BACKEND_URL = "https://wellness-market-32.preview.emergentagent.com";
const API = `${BACKEND_URL}/api`;
const app = document.getElementById("app");

const categories = [
  { id: "all", label: "All Products" },
  { id: "supplements", label: "Supplements" },
  { id: "skincare", label: "Skincare" },
  { id: "oils", label: "Oils" },
  { id: "teas", label: "Teas" }
];

const featureData = [
  { icon: "Herb", title: "100% Organic", description: "Pure ingredients sourced from certified organic farms" },
  { icon: "Star", title: "Traditional Recipes", description: "Ancient Ayurvedic formulations passed down through generations" },
//   { icon: "Shield", title: "Lab Tested", description: "Rigorously tested for purity and potency" },
  { icon: "Heart", title: "Holistic Wellness", description: "Supporting mind, body, and spirit naturally" }
];

function money(value) {
  return `$${Number(value).toFixed(2)}`;
}

function safeText(text) {
  return String(text ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function parseRoute() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, query = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean);

  if (parts[0] === "products" && parts[1]) {
    return { page: "detail", id: parts[1], query: new URLSearchParams(query) };
  }
  if (parts[0] === "products") {
    return { page: "products", query: new URLSearchParams(query) };
  }
  if (parts[0] === "login") {
    return { page: "login", query: new URLSearchParams(query) };
  }

  return { page: "home", query: new URLSearchParams(query) };
}

function setNavState() {
  const route = parseRoute();
  const links = document.querySelectorAll("[data-route]");
  links.forEach((link) => {
    const href = link.getAttribute("href") || "";
    const isActive = (route.page === "home" && href === "#/") || (route.page === "products" && href === "#/products");
    link.style.color = isActive ? "#c88d68" : "";
  });
}

function initScrollReveal() {
  const revealEls = document.querySelectorAll(".sr");
  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  revealEls.forEach((el) => observer.observe(el));
}

function heroSection() {
  return `
    <section class="hero">
      <div class="container hero-grid">
        <div class="sr">
          <span class="badge">Ancient Wisdom, Modern Wellness</span>
          <h1>Discover the Power of <span class="accent-line">Ayurveda</span></h1>
          <p class="lead">Premium organic Ayurvedic products crafted with traditional wisdom to bring balance, vitality, and natural wellness to your life.</p>
          <div class="hero-actions">
            <a class="btn btn-dark btn-lg" href="#/products">Explore and Shop Products</a>
          </div>
        </div>
        <div class="hero-media sr">
          <img src="https://images.unsplash.com/photo-1632831561449-914349749765?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1Mjh8MHwxfHNlYXJjaHwyfHxheXVydmVkaWMlMjBoZXJicyUyMHNwaWNlcyUyMGJvdGFuaWNhbHxlbnwwfHx8fDE3NzI1MjYwNjV8MA&ixlib=rb-4.1.0&q=85" alt="Ayurvedic herbs and spices" />
        </div>
      </div>
    </section>
  `;
}

function featuresSection() {
  const cards = featureData.map((f, index) => `
    <article class="feature-card sr" style="transition-delay:${index * 70}ms;">
      <div class="feature-icon">${f.icon}</div>
      <h3 class="feature-title">${f.title}</h3>
      <p class="feature-desc">${f.description}</p>
    </article>
  `).join("");

  return `
    <section class="features">
      <div class="container">
        <div class="section-head sr">
          <h2 class="section-title">Why Choose Our Products</h2>
          <p class="section-sub">Every product is crafted with care, using authentic Ayurvedic principles and premium organic ingredients</p>
        </div>
        <div class="feature-grid1">${cards}</div>
      </div>
    </section>
  `;
}

function ctaSection() {
  return `
    <section class="cta">
      <div class="container sr">
        <h2>Begin Your Wellness Journey Today</h2>
        <p>Experience the transformative power of Ayurveda with our curated collection of supplements, skincare, oils, and wellness teas.</p>
        <a class="btn btn-accent btn-lg" href="#/products">Start Shopping</a>
      </div>
    </section>
  `;
}

function renderHome() {
  app.innerHTML = `<div class="page">${heroSection()}${featuresSection()}${ctaSection()}</div>`;
  initScrollReveal();
}

async function loadProducts(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== "all") query.set("category", params.category);
  if (params.search) query.set("search", params.search);

  const response = await fetch(`${API}/products?${query.toString()}`);
  if (!response.ok) throw new Error("Failed to fetch products");
  return response.json();
}

function productCard(product) {
  return `
    <a class="product-card sr" href="#/products/${product.product_id}">
      <div class="product-img-wrap">
        <img class="product-img" src="${safeText(product.image)}" alt="${safeText(product.name)}" />
      </div>
      <div class="product-content">
        <div class="meta">${safeText(product.category)}</div>
        <h3 class="product-name">${safeText(product.name)}</h3>
        <p class="product-desc">${safeText(product.description)}</p>
        <div class="row-between">
          <span class="price">${money(product.price)}</span>
          <span class="stock">${product.stock > 0 ? "In Stock" : "Out of Stock"}</span>
        </div>
      </div>
    </a>
  `;
}

function productsShell(category, search) {
  const categoryButtons = categories.map((cat) => `
    <button class="pill ${cat.id === category ? "active" : ""}" data-category="${cat.id}">${cat.label}</button>
  `).join("");

  return `
    <div class="products page">
      <div class="container">
        <header>
          <h1>Our Products</h1>
          <p class="lead" style="font-size:18px;">Discover our complete range of authentic Ayurvedic wellness products</p>
        </header>

        <div class="filters">
          <div class="search-wrap">
            <input type="text" id="search-input" placeholder="Search products..." value="${safeText(search)}" />
          </div>
          <div class="category-row">${categoryButtons}</div>
        </div>

        <div id="products-area" class="product-grid"></div>
      </div>
    </div>
  `;
}

async function renderProducts(queryParams) {
  const selectedCategory = queryParams.get("category") || "all";
  const searchTerm = queryParams.get("search") || "";

  app.innerHTML = productsShell(selectedCategory, searchTerm);
  const area = document.getElementById("products-area");
  area.innerHTML = `<div class="muted">Loading products...</div>`;

  try {
    const products = await loadProducts({ category: selectedCategory, search: searchTerm });
    if (!products.length) {
      area.innerHTML = `<p class="muted">No products found</p>`;
      return;
    }
    area.innerHTML = products.map(productCard).join("");
    initScrollReveal();
  } catch (err) {
    area.innerHTML = `<p class="muted">Unable to load products right now.</p>`;
  }

  document.getElementById("search-input").addEventListener("input", (e) => {
    const next = new URLSearchParams(location.hash.split("?")[1] || "");
    const value = e.target.value.trim();
    if (value) next.set("search", value);
    else next.delete("search");
    location.hash = `#/products?${next.toString()}`;
  });

  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = new URLSearchParams(location.hash.split("?")[1] || "");
      const cat = button.getAttribute("data-category");
      if (cat === "all") next.delete("category");
      else next.set("category", cat);
      location.hash = `#/products?${next.toString()}`;
    });
  });
}

async function loadProductById(id) {
  const products = await loadProducts();
  return products.find((item) => item.product_id === id) || null;
}

function detailTemplate(product) {
  const benefits = (product.benefits || []).map((b) => `<li><span>+</span><span>${safeText(b)}</span></li>`).join("");
  const ingredients = (product.ingredients || []).map((i) => `<li>${safeText(i)}</li>`).join("");

  return `
    <div class="detail page">
      <div class="container detail-grid">
        <div class="detail-image sr">
          <img src="${safeText(product.image)}" alt="${safeText(product.name)}" />
        </div>
        <div class="detail-side sr" style="transition-delay:90ms;">
          <div>
            <div class="meta">${safeText(product.category)}</div>
            <h1 class="detail-title">${safeText(product.name)}</h1>
            <p class="lead" style="font-size:20px;">${safeText(product.description)}</p>
          </div>

          <div class="row-between" style="justify-content:flex-start; gap:20px;">
            <span class="price">${money(product.price)}</span>
            <span class="${product.stock > 0 ? "status-ok" : "status-bad"}">${product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}</span>
          </div>

          ${benefits ? `<div class="box soft"><h3>Key Benefits</h3><ul class="benefits">${benefits}</ul></div>` : ""}
          ${ingredients ? `<div class="box paper"><h3>Ingredients</h3><ul class="ingredients">${ingredients}</ul></div>` : ""}

          <div class="qty-row">
            <div class="qty-control">
              <button class="qty-btn" id="qty-minus">-</button>
              <span class="qty-number" id="qty-value">1</span>
              <button class="qty-btn" id="qty-plus">+</button>
            </div>
            <button class="btn btn-dark btn-lg" style="flex:1;" id="add-cart-btn">Add to Cart</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function renderDetail(id) {
  app.innerHTML = `<div class="container center muted">Loading...</div>`;
  try {
    const product = await loadProductById(id);
    if (!product) {
      app.innerHTML = `<div class="container center"><p class="muted">Product not found</p><a class="btn btn-dark btn-lg" href="#/products">Back to Products</a></div>`;
      return;
    }

    app.innerHTML = detailTemplate(product);
    initScrollReveal();

    let qty = 1;
    const qtyValue = document.getElementById("qty-value");
    document.getElementById("qty-minus").addEventListener("click", () => {
      qty = Math.max(1, qty - 1);
      qtyValue.textContent = String(qty);
    });
    document.getElementById("qty-plus").addEventListener("click", () => {
      qty += 1;
      qtyValue.textContent = String(qty);
    });

    document.getElementById("add-cart-btn").addEventListener("click", () => {
      alert(`Added ${qty} item(s) of ${product.name} to cart.`);
    });
  } catch (err) {
    app.innerHTML = `<div class="container center"><p class="muted">Unable to load product details.</p></div>`;
  }
}

function renderLogin() {
  const redirectUrl = `${window.location.origin}/#/`;
  const googleAuthUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;

  app.innerHTML = `
    <div class="container center page sr">
      <h1 class="detail-title" style="font-size:52px;">Login</h1>
      <p class="muted" style="font-size:18px; margin-bottom:18px;">Sign in to continue your wellness journey</p>
      <a class="btn btn-dark btn-lg" href="${googleAuthUrl}">Continue with Google</a>
    </div>
  `;
  initScrollReveal();
}

async function render() {
  const route = parseRoute();
  setNavState();

  if (route.page === "products") {
    await renderProducts(route.query);
    return;
  }
  if (route.page === "detail") {
    await renderDetail(route.id);
    return;
  }
  if (route.page === "login") {
    renderLogin();
    return;
  }
  renderHome();
}

window.addEventListener("hashchange", render);
window.addEventListener("DOMContentLoaded", () => {
  if (!location.hash) location.hash = "#/";
  render();
});
