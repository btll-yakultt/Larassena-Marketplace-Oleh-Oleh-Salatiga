
/* =====================================================
   LARASSENA MARKETPLACE
   MAIN JAVASCRIPT
   Navigasi, katalog, keranjang, checkout,
   nota, WhatsApp, dan reset sesi.
===================================================== */

/* =====================================================
   1. KONFIGURASI
===================================================== */

const CONFIG = {
  whatsapp: "6281234567890",
  storeName: "LARASSENA",
  currency: "IDR"
};

const STORAGE = {
  products: "larassena_products",
  cart: "larassena_cart",
  orders: "larassena_orders"
};

const FIRST_VISIT_KEY = "larassena_session_initialized";

/* =====================================================
   2. FUNGSI DASAR
===================================================== */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

function readData(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function money(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value) || 0);
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* =====================================================
   3. RESET LOCAL STORAGE SAAT SESI BARU
===================================================== */

function initializeStorage() {
  try {
    const initialized = sessionStorage.getItem(FIRST_VISIT_KEY);

    if (!initialized) {
      localStorage.removeItem(STORAGE.products);
      localStorage.removeItem(STORAGE.cart);
      localStorage.removeItem(STORAGE.orders);

      saveData(STORAGE.products, DEFAULT_PRODUCTS);
      saveData(STORAGE.cart, []);
      saveData(STORAGE.orders, []);

      sessionStorage.setItem(FIRST_VISIT_KEY, "true");
    }

    if (!localStorage.getItem(STORAGE.products)) {
      saveData(STORAGE.products, DEFAULT_PRODUCTS);
    }

    if (!localStorage.getItem(STORAGE.cart)) {
      saveData(STORAGE.cart, []);
    }

    if (!localStorage.getItem(STORAGE.orders)) {
      saveData(STORAGE.orders, []);
    }

  } catch (error) {
    console.error("Gagal menginisialisasi penyimpanan:", error);
  }
}

/* =====================================================
   4. DATA PRODUK
===================================================== */

// DEFAULT_PRODUCTS harus didefinisikan di products.js
// dan products.js harus dimuat sebelum main.js.

function getProducts() {
  return readData(STORAGE.products, DEFAULT_PRODUCTS);
}

function getCart() {
  return readData(STORAGE.cart, []);
}

function getOrders() {
  return readData(STORAGE.orders, []);
}

function imageOf(item) {
  const product = getProducts().find(
    p => Number(p.id) === Number(item.id)
  );

  return (product && product.image) ||
    item.image ||
    "img/placeholder.svg";
}

/* =====================================================
   5. KERANJANG
===================================================== */

let cart = [];

function saveCart() {
  saveData(STORAGE.cart, cart);
  updateCartCount();
}

function cartTotal() {
  return cart.reduce(
    (total, item) => total + Number(item.price) * Number(item.qty),
    0
  );
}

function cartQuantity() {
  return cart.reduce(
    (total, item) => total + Number(item.qty),
    0
  );
}

function updateCartCount() {
  const count = cartQuantity();

  $$("#cartCount, .cart-count").forEach(element => {
    if (element.textContent !== String(count)) {
      element.classList.remove("bump");
      void element.offsetWidth;
      element.classList.add("bump");
    }

    element.textContent = count;
  });
}

/* =====================================================
   6. KOMPONEN UMUM
===================================================== */

const CATEGORY_ICONS = {
  "Fashion & Batik": "✿",
  "Kerajinan": "◇",
  "Makanan": "♡",
  "Minuman": "☕"
};

const CATEGORY_INFO = [
  ["Fashion & Batik", "Keindahan motif dan karya fashion lokal"],
  ["Kerajinan", "Karya seni dengan sentuhan tradisi"],
  ["Makanan", "Cita rasa khas yang selalu dirindukan"],
  ["Minuman", "Teman santai dengan rasa istimewa"]
];

window.larassenaImgError = function(img) {
  const wrap = img.parentElement;
  img.style.display = "none";

  if (wrap) wrap.classList.add("no-img");
};

function productImage(product) {
  const icon = CATEGORY_ICONS[product.category] || "✦";

  return `
    <img
      src="${escapeHTML(product.image || "img/placeholder.svg")}"
      alt="${escapeHTML(product.name)}"
      loading="lazy"
      onerror="larassenaImgError(this)"
    >

    <div class="fallback" aria-hidden="true">
      <b>${icon}</b>
      <span>${escapeHTML(product.category)}</span>
    </div>
  `;
}

function pageHero(eyebrow, title, text, crumb) {
  return `
    <section class="page-hero">
      <div class="container">
        <span class="eyebrow">${eyebrow}</span>
        <h1>${title}</h1>
        <p>${text}</p>

        <div class="breadcrumb">
          <a href="?page=home" data-page="home">Beranda</a>
          / ${crumb}
        </div>
      </div>
    </section>
  `;
}

function productCard(product) {
  const variants = Object.entries(product.variants || {});

  return `
    <article class="product-card reveal">

      <div class="product-image">
        ${productImage(product)}
        <span class="product-tag">
          ${escapeHTML(product.tag || "Local Product")}
        </span>
      </div>

      <div class="product-info">
        <small>${escapeHTML(product.category)}</small>
        <h3>${escapeHTML(product.name)}</h3>

        <p class="product-description">
          ${escapeHTML(product.description || "")}
        </p>

        <strong class="product-price">
          ${money(product.price)}
        </strong>

        <div class="product-variants">
          ${variants.map(([name, values]) => `
            <label>
              <span>${escapeHTML(name)}</span>

              <select
                data-product-variant="${product.id}"
                data-variant-name="${escapeHTML(name)}"
              >
                ${(Array.isArray(values) ? values : []).map(value => `
                  <option value="${escapeHTML(value)}">
                    ${escapeHTML(value)}
                  </option>
                `).join("")}
              </select>
            </label>
          `).join("")}
        </div>

        <button
          type="button"
          class="add-cart-btn"
          data-add-cart="${product.id}"
        >
          + Tambah ke Keranjang
        </button>
      </div>
    </article>
  `;
}

/* =====================================================
   7. HALAMAN BERANDA
===================================================== */

function homePage() {
  const products = getProducts();
  const featured = products.slice(0, 4);

  const marquee = [
    "Batik Salatiga",
    "Kerajinan Tangan",
    "Kuliner Khas",
    "Oleh-oleh Pilihan",
    "Karya UMKM Lokal",
    "Cita Rasa Jawa"
  ];

  return `
    <section class="hero">
      <div class="container hero-grid">

        <div class="hero-content">
          <span class="hero-eyebrow">JAVANESE LOCAL TREASURES</span>

          <h1>
            Cerita Lokal,<br>
            <span>Pesona Tak Terlupakan.</span>
          </h1>

          <p>
            Temukan keindahan batik, kerajinan, dan cita rasa khas
            melalui pilihan produk UMKM lokal Salatiga.
          </p>

          <div class="hero-buttons">
            <a href="?page=catalog" class="primary-btn" data-page="catalog">
              Jelajahi Produk →
            </a>

            <a href="?page=about" class="secondary-btn" data-page="about">
              Tentang Kami
            </a>
          </div>

          <div class="hero-stats">
            <div><strong>${products.length}+</strong><span>Produk pilihan</span></div>
            <div><strong>4</strong><span>Kategori</span></div>
            <div><strong>100%</strong><span>Karya lokal</span></div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="hero-image">
            <img
              src="img/hero-salatiga.jpg"
              alt="Suasana kota Salatiga"
              onerror="this.style.display='none'"
            >
            <div class="hero-image-caption">
              LOCAL CULTURE · LOCAL STORY
            </div>
          </div>

          <div class="float-card one">
            <span class="ico">✿</span>
            <div>
              <strong>Batik Khas</strong>
              <small>Motif Plumpungan</small>
            </div>
          </div>

          <div class="float-card two">
            <span class="ico">♡</span>
            <div>
              <strong>Oleh-oleh</strong>
              <small>Rasa yang dirindukan</small>
            </div>
          </div>
        </div>

      </div>
    </section>

    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        ${[...marquee, ...marquee].map(text => `
          <span>${text}</span>
        `).join("")}
      </div>
    </div>

    <section class="section">
      <div class="container">
        <div class="section-heading reveal">
          <span class="eyebrow">DISCOVER OUR COLLECTION</span>
          <h2>Jelajahi Kategori</h2>
          <p>Temukan berbagai produk pilihan dengan karakter yang berbeda.</p>
        </div>

        <div class="category-grid">
          ${CATEGORY_INFO.map(([name, description]) => `
            <button
              class="category-card reveal"
              data-category-link="${escapeHTML(name)}"
            >
              <span class="category-icon">${CATEGORY_ICONS[name]}</span>
              <h3>${escapeHTML(name)}</h3>
              <p>${escapeHTML(description)}</p>
              <span class="category-arrow">Lihat produk →</span>
            </button>
          `).join("")}
        </div>
      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <div class="section-heading reveal">
          <span class="eyebrow">HANDPICKED FOR YOU</span>
          <h2>Produk Pilihan</h2>
          <p>Beberapa pilihan menarik dari koleksi LARASSENA.</p>
        </div>

        <div class="product-grid">
          ${featured.map(productCard).join("")}
        </div>

        <div class="center-button">
          <a href="?page=catalog" class="primary-btn" data-page="catalog">
            Lihat Semua Produk →
          </a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-heading reveal">
          <span class="eyebrow">HOW TO ORDER</span>
          <h2>Cara Memesan</h2>
          <p>Belanja produk lokal semudah empat langkah.</p>
        </div>

        <div class="steps">
          ${[
            ["Pilih Produk", "Jelajahi katalog atau menu dan pilih varian yang kamu suka."],
            ["Masukkan Keranjang", "Atur jumlah pesanan langsung di halaman pemesanan."],
            ["Isi Data", "Lengkapi nama, WhatsApp, alamat, dan metode pembayaran."],
            ["Konfirmasi", "Terima nota dan kirim ke WhatsApp toko untuk diproses."]
          ].map(([title, text], index) => `
            <div class="step reveal">
              <span class="num">${index + 1}</span>
              <h3>${title}</h3>
              <p>${text}</p>
            </div>
          `).join("")}
        </div>
      </div>
    </section>

    <section class="story-banner">
      <div class="container reveal">
        <span class="eyebrow">OUR LITTLE STORY</span>
        <h2>Tradisi yang Tetap Hidup di Setiap Karya.</h2>

        <p>
          LARASSENA hadir untuk memperkenalkan karya UMKM lokal dan
          menghadirkan pengalaman belanja produk daerah dengan cara yang lebih mudah.
        </p>

        <a href="?page=about" class="secondary-btn" data-page="about">
          Kenali LARASSENA →
        </a>
      </div>
    </section>
  `;
}

/* =====================================================
   8. HALAMAN KATALOG
===================================================== */

function catalogPage(category = "") {
  const categories = ["Semua", ...CATEGORY_INFO.map(c => c[0])];

  return `
    ${pageHero(
      "THE LOCAL COLLECTION",
      "Katalog Produk",
      "Pilihan karya dan cita rasa lokal untuk menemani keseharianmu.",
      "Katalog Produk"
    )}

    <section class="section">
      <div class="container">

        <div class="catalog-toolbar">
          <input
            type="search"
            id="productSearch"
            placeholder="Cari produk favoritmu..."
            aria-label="Cari produk"
          >

          <select id="catalogSort" aria-label="Urutkan produk">
            <option value="default">Urutan Default</option>
            <option value="low">Harga Terendah</option>
            <option value="high">Harga Tertinggi</option>
            <option value="az">Nama A-Z</option>
          </select>
        </div>

        <div class="category-filter">
          ${categories.map(name => `
            <button
              class="filter-btn ${
                category === name || (!category && name === "Semua")
                  ? "active"
                  : ""
              }"
              data-filter-category="${escapeHTML(name)}"
            >
              ${escapeHTML(name)}
            </button>
          `).join("")}
        </div>

        <p id="catalogResult" class="catalog-result"></p>
        <div class="product-grid" id="catalogProducts"></div>

      </div>
    </section>
  `;
}

let activeCategory = "";
let searchKeyword = "";
let sortType = "default";

function renderCatalog(category = activeCategory) {
  activeCategory = category || "";

  const container = $("#catalogProducts");
  if (!container) return;

  const list = getProducts().filter(product => {
    const matchesCategory =
      !activeCategory ||
      activeCategory === "Semua" ||
      product.category === activeCategory;

    const text = `
      ${product.name}
      ${product.category}
      ${product.description || ""}
    `.toLowerCase();

    return matchesCategory && text.includes(searchKeyword);
  });

  if (sortType === "low") {
    list.sort((a, b) => a.price - b.price);
  } else if (sortType === "high") {
    list.sort((a, b) => b.price - a.price);
  } else if (sortType === "az") {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  container.innerHTML = list.length
    ? list.map(productCard).join("")
    : `
      <div class="empty-state">
        <h3>Produk tidak ditemukan.</h3>
        <p>Coba gunakan kata kunci atau kategori lain.</p>
      </div>
    `;

  const result = $("#catalogResult");

  if (result) {
    result.textContent = `${list.length} produk ditemukan`;
  }

  $$(".filter-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filterCategory === (activeCategory || "Semua")
    );
  });

  observeReveal();
}

/* =====================================================
   9. HALAMAN MENU
===================================================== */

function menuPage() {
  const products = getProducts();

  const knownNames = CATEGORY_INFO.map(c => c[0]);

  const extra = [
    ...new Set(products.map(p => p.category))
  ].filter(c => !knownNames.includes(c));

  const groups = [...knownNames, ...extra];

  return `
    ${pageHero(
      "DAFTAR PRODUK & HARGA",
      "Menu LARASSENA",
      "Lihat seluruh produk beserta harganya dalam satu daftar, lalu pesan dengan satu klik.",
      "Menu"
    )}

    <section class="section">
      <div class="container">

        <div class="menu-tabs">
          ${groups.map(name => `
            <a
              href="#menu-${slug(name)}"
              class="filter-btn"
              data-menu-anchor="${slug(name)}"
            >
              ${CATEGORY_ICONS[name] || "✦"}
              ${escapeHTML(name)}
            </a>
          `).join("")}
        </div>

        <div class="menu-layout">
          ${groups.map(name => {
            const items = products.filter(p => p.category === name);

            if (!items.length) return "";

            return `
              <div
                class="menu-group reveal ${items.length > 6 ? "wide" : ""}"
                id="menu-${slug(name)}"
              >
                <div class="menu-group-head">
                  <span class="category-icon">
                    ${CATEGORY_ICONS[name] || "✦"}
                  </span>

                  <div>
                    <h2>${escapeHTML(name)}</h2>
                    <small>${items.length} produk</small>
                  </div>
                </div>

                ${items.map(item => `
                  <div class="menu-item">
                    <h3>
                      ${escapeHTML(item.name)}
                      ${item.tag ? `<em>${escapeHTML(item.tag)}</em>` : ""}
                    </h3>

                    <span class="menu-price">${money(item.price)}</span>
                    <p>${escapeHTML(item.description || "")}</p>

                    <button class="menu-add" data-menu-add="${item.id}">
                      + Pesan
                    </button>
                  </div>
                `).join("")}
              </div>
            `;
          }).join("")}
        </div>

        <p class="catalog-result" style="text-align:center;margin-top:36px">
          Tombol “Pesan” memakai varian pertama. Untuk memilih varian lain,
          buka
          <a
            href="?page=catalog"
            data-page="catalog"
            style="text-decoration:underline;color:var(--brown)"
          >
            Katalog Produk
          </a>.
        </p>

      </div>
    </section>
  `;
}

function slug(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/* =====================================================
   10. HALAMAN TENTANG KAMI
===================================================== */

function aboutPage() {
  return `
    ${pageHero(
      "GET TO KNOW US",
      "Tentang Kami",
      "Merangkai cerita, memperkenalkan karya lokal.",
      "Tentang Kami"
    )}

    <section class="section">
      <div class="container about-content">

        <div class="about-image reveal">
          <img
            src="img/hero-salatiga.jpg"
            alt="Salatiga"
            onerror="this.style.display='none'"
          >
        </div>

        <div class="about-text reveal">
          <span class="eyebrow">OUR STORY</span>
          <h2>Lebih dari Sekadar Belanja.</h2>

          <p>
            LARASSENA merupakan platform marketplace yang menghadirkan berbagai
            produk UMKM lokal, mulai dari batik, kerajinan, hingga makanan dan
            minuman khas daerah.
          </p>

          <p>
            Kami ingin membantu memperkenalkan kekayaan produk lokal melalui
            pengalaman belanja digital yang mudah, menarik, dan nyaman digunakan.
          </p>

          <a href="?page=catalog" class="primary-btn" data-page="catalog">
            Temukan Koleksi Kami →
          </a>
        </div>

      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <div class="section-heading reveal">
          <span class="eyebrow">WHAT WE BELIEVE</span>
          <h2>Nilai-nilai Kami</h2>
        </div>

        <div class="values-grid">
          <div class="value-card reveal">
            <span class="num">01</span>
            <h3>Local Pride</h3>
            <p>Mengangkat potensi dan karya UMKM lokal.</p>
          </div>

          <div class="value-card reveal">
            <span class="num">02</span>
            <h3>Authentic Story</h3>
            <p>Memperkenalkan nilai budaya melalui produk.</p>
          </div>

          <div class="value-card reveal">
            <span class="num">03</span>
            <h3>Easy Shopping</h3>
            <p>Memberikan pengalaman belanja yang praktis.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container vm-grid">

        <div class="vm-card reveal">
          <span class="eyebrow">VISI</span>
          <h3>Ke Mana Kami Melangkah</h3>
          <p>
            Menjadi etalase digital yang membawa produk UMKM Salatiga
            dikenal lebih luas dan dicintai banyak orang.
          </p>
        </div>

        <div class="vm-card light reveal">
          <span class="eyebrow">MISI</span>
          <h3>Yang Kami Lakukan</h3>
          <ul>
            <li>Menghadirkan produk UMKM lokal yang berkualitas.</li>
            <li>Mempermudah proses pemesanan bagi pelanggan.</li>
            <li>Menjaga dan memperkenalkan budaya lewat setiap produk.</li>
          </ul>
        </div>

      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="container">
        <div class="contact-card reveal">
          <div>
            <h2>Ada pertanyaan?</h2>
            <p>Hubungi kami melalui WhatsApp, kami siap membantu.</p>
          </div>

          <a
            class="primary-btn"
            href="${whatsappLink("Halo LARASSENA, saya ingin bertanya.")}"
            target="_blank"
            rel="noopener"
          >
            Chat WhatsApp →
          </a>
        </div>
      </div>
    </section>
  `;
}

/* =====================================================
   11. FUNGSI TAMBAH KE KERANJANG
===================================================== */

function selectedVariants(id, card) {
  const result = {};

  $$(`[data-product-variant="${id}"]`, card).forEach(select => {
    result[select.dataset.variantName] = select.value;
  });

  return result;
}

function addToCart(id, variants = {}) {
  const product = getProducts().find(
    p => Number(p.id) === Number(id)
  );

  if (!product) {
    showToast("Produk tidak ditemukan.");
    return false;
  }

  const key = `${product.id}-${JSON.stringify(variants)}`;

  const existing = cart.find(item => item.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      variants,
      qty: 1
    });
  }

  saveCart();
  showToast(`${product.name} ditambahkan ke keranjang.`);

  return true;
}

function flashButton(button, done, original) {
  button.classList.add("added");
  button.textContent = done;

  setTimeout(() => {
    button.classList.remove("added");
    button.textContent = original;
  }, 1200);
}

/* =====================================================
   12. HALAMAN PEMESANAN
===================================================== */

function cartPage() {
  return `
    ${pageHero(
      "YOUR SHOPPING JOURNEY",
      "Pemesanan",
      "Periksa produk pilihanmu, lalu lengkapi data untuk membuat pesanan.",
      "Pemesanan"
    )}

    <section class="section">
      <div class="container">

        <div class="cart-layout">

          <div class="cart-items-area">
            <div class="cart-list" id="cartItems"></div>

            <a
              href="?page=catalog"
              class="secondary-btn"
              data-page="catalog"
            >
              ← Lanjut Belanja
            </a>
          </div>

          <aside class="checkout-box">
            <span class="eyebrow">ORDER SUMMARY</span>
            <h2>Detail Pesanan</h2>

            <div id="cartSummary"></div>

            <div class="checkout-total">
              <span>Total Pembayaran</span>
              <strong id="cartTotal">${money(0)}</strong>
            </div>

            <h3>Informasi Pelanggan</h3>

            <form id="checkoutForm">

              <label>Nama Lengkap
                <input
                  type="text"
                  name="name"
                  placeholder="Nama pelanggan"
                  required
                  minlength="2"
                  autocomplete="name"
                >
              </label>

              <label>Nomor WhatsApp
                <input
                  type="tel"
                  name="phone"
                  placeholder="Contoh: 081234567890"
                  required
                  autocomplete="tel"
                >
              </label>

              <label>Alamat Pengiriman
                <textarea
                  name="address"
                  placeholder="Masukkan alamat lengkap"
                  rows="3"
                  required
                ></textarea>
              </label>

              <label>Metode Pembayaran
                <select name="payment" required>
                  <option value="">Pilih pembayaran</option>
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="E-Wallet">E-Wallet</option>
                  <option value="COD">COD (Bayar di Tempat)</option>
                </select>
              </label>

              <label>Catatan Pesanan (Opsional)
                <textarea
                  name="note"
                  rows="2"
                  placeholder="Catatan tambahan..."
                ></textarea>
              </label>

              <button
                type="submit"
                class="checkout-button"
                id="checkoutButton"
              >
                Buat Pesanan & Nota →
              </button>

              <small>
                Pesanan akan dicatat dan nota dapat dikirim melalui WhatsApp.
              </small>

            </form>
          </aside>

        </div>

        <div id="receiptContainer"></div>

      </div>
    </section>
  `;
}

function renderCartPage() {
  cart = getCart();

  const container = $("#cartItems");
  const summary = $("#cartSummary");

  if (!container || !summary) return;

  if (!cart.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>Keranjang masih kosong</h2>
        <p>Pilih produk dari katalog untuk mulai memesan.</p>

        <a
          href="?page=catalog"
          class="primary-btn"
          data-page="catalog"
        >
          Mulai Belanja →
        </a>
      </div>
    `;
  } else {
    container.innerHTML = cart.map(item => `
      <article class="cart-item">

        <div class="thumb">
          <span>${CATEGORY_ICONS[item.category] || "✦"}</span>

          <img
            src="${escapeHTML(imageOf(item))}"
            alt="${escapeHTML(item.name)}"
            onerror="this.remove()"
          >
        </div>

        <div class="cart-item-info">
          <small>${escapeHTML(item.category || "")}</small>
          <h3>${escapeHTML(item.name)}</h3>

          <p>
            ${Object.entries(item.variants || {})
              .map(([key, value]) =>
                `${escapeHTML(key)}: ${escapeHTML(value)}`
              )
              .join(" · ") || "Varian standar"}
          </p>

          <strong>${money(item.price)}</strong>

          <div class="cart-quantity">
            <button
              type="button"
              aria-label="Kurangi"
              data-cart-action="minus"
              data-cart-key="${escapeHTML(item.key)}"
            >−</button>

            <span>${item.qty}</span>

            <button
              type="button"
              aria-label="Tambah"
              data-cart-action="plus"
              data-cart-key="${escapeHTML(item.key)}"
            >+</button>

            <button
              type="button"
              class="remove-cart"
              data-cart-action="remove"
              data-cart-key="${escapeHTML(item.key)}"
            >Hapus</button>
          </div>
        </div>

        <strong class="cart-item-total">
          ${money(item.price * item.qty)}
        </strong>

      </article>
    `).join("");
  }

  summary.innerHTML = cart.length
    ? cart.map(item => `
        <div class="summary-line">
          <span>${escapeHTML(item.name)} × ${item.qty}</span>
          <strong>${money(item.price * item.qty)}</strong>
        </div>
      `).join("")
    : `<p class="muted">Belum ada produk dipilih.</p>`;

  $("#cartTotal").textContent = money(cartTotal());

  const button = $("#checkoutButton");

  if (button) {
    button.disabled = !cart.length;
  }

  updateCartCount();
}

function changeCart(key, action) {
  const item = cart.find(product => product.key === key);

  if (!item) return;

  if (action === "plus") {
    item.qty += 1;
  } else if (action === "minus") {
    item.qty -= 1;

    if (item.qty <= 0) {
      cart = cart.filter(product => product.key !== key);
    }
  } else if (action === "remove") {
    cart = cart.filter(product => product.key !== key);
  }

  saveCart();
  renderCartPage();
}

/* =====================================================
   13. CHECKOUT DAN NOTA
===================================================== */

function generateReceiptNumber() {
  const date = new Date();

  const dateCode =
    date.getFullYear() +
    String(date.getMonth() + 1).padStart(2, "0") +
    String(date.getDate()).padStart(2, "0");

  const random = String(
    Math.floor(100000 + Math.random() * 900000)
  );

  return `LRS-${dateCode}-${random}`;
}

function normalizePhone(phone) {
  let number = phone.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = "62" + number.slice(1);
  } else if (number.startsWith("8")) {
    number = "62" + number;
  }

  return number;
}

function submitOrder(form) {
  if (!cart.length) {
    showToast("Keranjang masih kosong.");
    return;
  }

  const formData = new FormData(form);

  const name = String(formData.get("name") || "").trim();
  const phone = normalizePhone(
    String(formData.get("phone") || "")
  );
  const address = String(formData.get("address") || "").trim();
  const payment = String(formData.get("payment") || "");
  const note = String(formData.get("note") || "").trim();

  const problem =
    name.length < 2
      ? "Nama lengkap minimal 2 karakter."
      : phone.length < 9 || phone.length > 15
        ? "Nomor WhatsApp tidak valid. Contoh: 081234567890"
        : !address
          ? "Alamat pengiriman wajib diisi."
          : !payment
            ? "Pilih metode pembayaran terlebih dahulu."
            : "";

  if (problem) {
    showToast(problem);
    return;
  }

  const order = {
    id: generateReceiptNumber(),
    createdAt: new Date().toISOString(),
    name,
    phone,
    address,
    payment,
    note,

    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      variants: { ...item.variants },
      qty: Number(item.qty)
    })),

    total: cartTotal(),
    status: "Pesanan diterima"
  };

  const allOrders = getOrders();
  allOrders.push(order);

  if (!saveData(STORAGE.orders, allOrders)) {
    showToast("Pesanan gagal disimpan: penyimpanan browser penuh.");
    return;
  }

  cart = [];
  saveCart();

  form.reset();
  renderCartPage();

  $("#receiptContainer").innerHTML = renderReceipt(order);

  $("#receiptContainer").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

  showToast("Pesanan berhasil dibuat.");
}

function renderReceipt(order) {
  const date = new Date(order.createdAt).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const rows = order.items.map((item, index) => {
    const variants = Object.entries(item.variants || {})
      .map(([key, value]) =>
        `${escapeHTML(key)}: ${escapeHTML(value)}`
      )
      .join(", ");

    return `
      <tr>
        <td class="c-no">${index + 1}</td>

        <td>
          <strong>${escapeHTML(item.name)}</strong>
          ${variants ? `<small>${variants}</small>` : ""}
        </td>

        <td class="c-num">${item.qty}</td>
        <td class="c-num">${money(item.price)}</td>
        <td class="c-num">${money(item.price * item.qty)}</td>
      </tr>
    `;
  }).join("");

  return `
    <section class="receipt-card" id="receipt">

      <div class="receipt-top">
        <div class="receipt-brand">
          <strong>LARASSENA</strong>
          <span>Produk UMKM Salatiga</span>
        </div>

        <div class="receipt-meta">
          <span class="receipt-title">NOTA PEMESANAN</span>
          <strong>${escapeHTML(order.id)}</strong>
          <span>${date}</span>
        </div>
      </div>

      <div class="receipt-parties">
        <div>
          <span class="r-label">Pemesan</span>
          <strong>${escapeHTML(order.name)}</strong>
          <span>${escapeHTML(order.phone)}</span>
        </div>

        <div>
          <span class="r-label">Alamat Pengiriman</span>
          <span>${escapeHTML(order.address)}</span>
        </div>

        <div>
          <span class="r-label">Pembayaran</span>
          <strong>${escapeHTML(order.payment)}</strong>
          <span>Status: ${escapeHTML(order.status)}</span>
        </div>
      </div>

      <table class="receipt-table">
        <thead>
          <tr>
            <th class="c-no">No</th>
            <th>Produk</th>
            <th class="c-num">Qty</th>
            <th class="c-num">Harga</th>
            <th class="c-num">Subtotal</th>
          </tr>
        </thead>

        <tbody>${rows}</tbody>
      </table>

      <div class="receipt-total">
        <span>Total Pembayaran</span>
        <strong>${money(order.total)}</strong>
      </div>

      ${order.note ? `
        <p class="receipt-note">
          <span class="r-label">Catatan</span>
          ${escapeHTML(order.note)}
        </p>
      ` : ""}

      <p class="receipt-thanks">
        Simpan nota ini sebagai bukti pemesanan.
        Kami akan menghubungi Anda melalui WhatsApp untuk konfirmasi.
      </p>

      <div class="receipt-actions">
        <button
          class="primary-btn"
          data-whatsapp-order="${escapeHTML(order.id)}"
        >
          Kirim Nota ke WhatsApp
        </button>

        <button class="secondary-btn" onclick="window.print()">
          Cetak Nota
        </button>
      </div>

    </section>
  `;
}

/* =====================================================
   14. WHATSAPP
===================================================== */

function orderMessage(order) {
  const details = order.items.map((item, index) => {
    const variants = Object.entries(item.variants || {})
      .map(([key, value]) => `${key}: ${value}`)
      .join(", ");

    return `${index + 1}. ${item.name}
   ${variants}
   ${item.qty} x ${money(item.price)}
   Subtotal: ${money(item.qty * item.price)}`;
  }).join("\n\n");

  return `Halo LARASSENA, saya ingin mengonfirmasi pesanan.

NOTA: ${order.id}

Nama: ${order.name}
WhatsApp: ${order.phone}
Alamat: ${order.address}

PRODUK:
${details}

Metode Pembayaran: ${order.payment}
Catatan: ${order.note || "-"}

TOTAL: ${money(order.total)}

Terima kasih.`;
}

function whatsappLink(message = "") {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
}

function openWhatsAppOrder(order) {
  window.open(
    whatsappLink(orderMessage(order)),
    "_blank",
    "noopener"
  );
}

/* =====================================================
   15. NOTIFIKASI
===================================================== */

let toastTimer;

function showToast(message) {
  let toast = $("#larassenaToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "larassenaToast";
    toast.className = "larassena-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* =====================================================
   16. ANIMASI SCROLL
===================================================== */

let revealObserver;

function observeReveal() {
  const items = $$(".reveal:not(.in)");

  if (!("IntersectionObserver" in window)) {
    items.forEach(el => el.classList.add("in"));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: .12,
      rootMargin: "0px 0px -40px 0px"
    });
  }

  items.forEach(el => revealObserver.observe(el));
}

/* =====================================================
   17. NAVIGASI HALAMAN
===================================================== */

const PAGE_TITLES = {
  home: "LARASSENA | Cerita dalam Setiap Karya",
  catalog: "Katalog Produk | LARASSENA",
  menu: "Menu | LARASSENA",
  about: "Tentang Kami | LARASSENA",
  pemesanan: "Pemesanan | LARASSENA"
};

function renderPage() {
  const params = new URLSearchParams(location.search);

  let page = params.get("page") || "home";

  if (page === "cart") {
    page = "pemesanan";
  }

  const category = params.get("category") || "";
  const app = $("#app");

  if (!app) return;

  if (page !== "catalog") {
    activeCategory = "";
    searchKeyword = "";
    sortType = "default";
  }

  switch (page) {
    case "catalog":
      app.innerHTML = catalogPage(category);
      renderCatalog(category);
      break;

    case "menu":
      app.innerHTML = menuPage();
      break;

    case "about":
      app.innerHTML = aboutPage();
      break;

    case "pemesanan":
      app.innerHTML = cartPage();
      renderCartPage();
      break;

    default:
      page = "home";
      app.innerHTML = homePage();
  }

  document.title = PAGE_TITLES[page];

  app.classList.remove("page-enter");
  void app.offsetWidth;
  app.classList.add("page-enter");

  $$("#navigation [data-page]").forEach(link => {
    link.classList.toggle(
      "active",
      link.dataset.page === page
    );
  });

  closeMobileNav();
  updateCartCount();
  observeReveal();

  window.scrollTo({
    top: 0,
    behavior: "instant" in window ? "instant" : "auto"
  });
}

function goTo(page, category = "") {
  const params = new URLSearchParams();

  params.set("page", page);

  if (category) {
    params.set("category", category);
  }

  history.pushState(
    {},
    "",
    `${location.pathname}?${params.toString()}`
  );

  renderPage();
}

function closeMobileNav() {
  const nav = $("#navigation");
  const toggle = $("#mobileToggle");

  if (nav) {
    nav.classList.remove("open");
  }

  if (toggle) {
    toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
}

/* =====================================================
   18. EVENT LISTENER
===================================================== */

document.addEventListener("click", event => {

  const toggle = event.target.closest("#mobileToggle");

  if (toggle) {
    const nav = $("#navigation");

    if (!nav) return;

    const open = nav.classList.toggle("open");

    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));

    return;
  }

  const pageLink = event.target.closest("[data-page]");

  if (pageLink) {
    event.preventDefault();
    goTo(pageLink.dataset.page);
    return;
  }

  const categoryLink = event.target.closest("[data-category-link]");

  if (categoryLink) {
    event.preventDefault();
    goTo("catalog", categoryLink.dataset.categoryLink);
    return;
  }

  const anchor = event.target.closest("[data-menu-anchor]");

  if (anchor) {
    event.preventDefault();

    const target = document.getElementById(
      `menu-${anchor.dataset.menuAnchor}`
    );

    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }

    return;
  }

  const filter = event.target.closest("[data-filter-category]");

  if (filter) {
    activeCategory =
      filter.dataset.filterCategory === "Semua"
        ? ""
        : filter.dataset.filterCategory;

    renderCatalog(activeCategory);
    return;
  }

  const addButton = event.target.closest("[data-add-cart]");

  if (addButton) {
    const card = addButton.closest(".product-card");

    if (
      addToCart(
        addButton.dataset.addCart,
        selectedVariants(addButton.dataset.addCart, card)
      )
    ) {
      flashButton(
        addButton,
        "Ditambahkan",
        "+ Tambah ke Keranjang"
      );
    }

    return;
  }

  const menuAdd = event.target.closest("[data-menu-add]");

  if (menuAdd) {
    const product = getProducts().find(
      p => Number(p.id) === Number(menuAdd.dataset.menuAdd)
    );

    const variants = {};

    Object.entries(product?.variants || {}).forEach(([name, values]) => {
      if (Array.isArray(values) && values.length) {
        variants[name] = values[0];
      }
    });

    if (addToCart(menuAdd.dataset.menuAdd, variants)) {
      flashButton(menuAdd, "Masuk", "+ Pesan");
    }

    return;
  }

  const cartButton = event.target.closest("[data-cart-action]");

  if (cartButton) {
    changeCart(
      cartButton.dataset.cartKey,
      cartButton.dataset.cartAction
    );

    return;
  }

  const waButton = event.target.closest("[data-whatsapp-order]");

  if (waButton) {
    const order = getOrders().find(
      item => item.id === waButton.dataset.whatsappOrder
    );

    if (order) {
      openWhatsAppOrder(order);
    }
  }
});

/* =====================================================
   19. FORM CHECKOUT
===================================================== */

document.addEventListener("submit", event => {
  if (event.target.id === "checkoutForm") {
    event.preventDefault();
    submitOrder(event.target);
  }
});

/* =====================================================
   20. PENCARIAN PRODUK
===================================================== */

document.addEventListener("input", event => {
  if (event.target.id === "productSearch") {
    searchKeyword = event.target.value.toLowerCase().trim();
    renderCatalog();
  }
});

/* =====================================================
   21. SORTING PRODUK
===================================================== */

document.addEventListener("change", event => {
  if (event.target.id === "catalogSort") {
    sortType = event.target.value;
    renderCatalog();
  }
});

/* =====================================================
   22. EVENT BROWSER
===================================================== */

window.addEventListener("popstate", renderPage);

window.addEventListener("scroll", () => {
  const header = $("#header");

  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
}, {
  passive: true
});

/* =====================================================
   23. INISIALISASI LARASSENA
===================================================== */

function initializeLarassena() {

  // Siapkan data untuk sesi baru.
  initializeStorage();

  // Ambil keranjang setelah penyimpanan siap.
  cart = getCart();

  // Link WhatsApp footer.
  const footerWa = $("#footerWhatsApp");

  if (footerWa) {
    footerWa.href = whatsappLink(
      "Halo LARASSENA, saya ingin bertanya."
    );
  }

  // Atur halaman awal.
  if (!location.search) {
    history.replaceState(
      {},
      "",
      `${location.pathname}?page=home`
    );
  }

  // Tampilkan halaman.
  renderPage();

  // Perbarui jumlah keranjang.
  updateCartCount();

  console.log("LARASSENA berhasil diinisialisasi.");
}

/* Jalankan satu kali setelah HTML siap. */
if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initializeLarassena,
    { once: true }
  );

} else {

  initializeLarassena();

}
