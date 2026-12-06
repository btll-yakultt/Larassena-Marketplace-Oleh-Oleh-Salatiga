
/* =========================================
   LARASSENA - ADMIN JAVASCRIPT
========================================= */

/* Password TIDAK disimpan di sini, hanya hash SHA-256 (salt + password).
   Cara membuat hash baru: buka Console browser lalu jalankan
   hashPassword("password-baru").then(console.log)
   dan tempel hasilnya ke ADMIN_PASSWORD_HASH.
   Catatan: ini hanya penghalang tampilan di sisi browser, bukan keamanan server. */
const PASSWORD_SALT = "larassena-v1:";
const ADMIN_PASSWORD_HASH = "1c636c83abfc172b4907091e724c44ac56e0e557e0bfba1bccbb399bd28e2c1c";

async function hashPassword(text) {
  if (!window.crypto || !crypto.subtle) throw new Error("no-crypto");
  const data = new TextEncoder().encode(PASSWORD_SALT + text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

let failedLogins = 0;
let lockedUntil = 0;

const DB = {
  products: "larassena_products",
  orders: "larassena_orders",
  session: "larassena_admin_session"
};

const $ = selector => document.querySelector(selector);

const money = value =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value || 0);

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function safe(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* Isi produk bawaan jika katalog belum ada (mis. admin dibuka sebelum toko) */
if (typeof DEFAULT_PRODUCTS !== "undefined" && !localStorage.getItem(DB.products)) {
  write(DB.products, DEFAULT_PRODUCTS);
}

function products() {
  return read(DB.products, []);
}

function orders() {
  return read(DB.orders, []);
}

/* =========================================
   LOGIN
========================================= */

function checkSession() {
  const active = sessionStorage.getItem(DB.session) === "active";

  $("#loginScreen").hidden = active;
  $("#adminApp").hidden = !active;

  if (active) {
    refreshDashboard();
    showSection("dashboard");
  }
}

$("#loginForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (Date.now() < lockedUntil) {
    const sec = Math.ceil((lockedUntil - Date.now()) / 1000);
    $("#loginError").textContent = `Terlalu banyak percobaan. Coba lagi dalam ${sec} detik.`;
    return;
  }

  const password = $("#adminPassword").value;
  let hash = "";

  try {
    hash = await hashPassword(password);
  } catch (error) {
    $("#loginError").textContent = "Browser tidak mendukung login aman. Buka lewat https atau localhost.";
    return;
  }

  if (hash === ADMIN_PASSWORD_HASH) {
    failedLogins = 0;
    sessionStorage.setItem(DB.session,"active");
    $("#loginError").textContent = "";
    $("#adminPassword").value = "";
    checkSession();
    toast("Login berhasil!");
  } else {
    failedLogins += 1;
    if (failedLogins >= 5) {
      lockedUntil = Date.now() + 30000;
      failedLogins = 0;
    }
    $("#loginError").textContent = "Password tidak sesuai. Silakan coba lagi.";
  }
});

$("#logoutButton").addEventListener("click", () => {
  sessionStorage.removeItem(DB.session);
  checkSession();
  toast("Kamu sudah keluar dari admin.");
});

/* =========================================
   NAVIGATION
========================================= */

const titles = {
  dashboard: "Dashboard",
  orders: "Pesanan",
  products: "Produk",
  insight: "Insight"
};

function showSection(name) {
  document.querySelectorAll(".admin-section").forEach(section => {
    section.hidden = section.id !== `section-${name}`;
  });

  document.querySelectorAll(".side-link").forEach(button => {
    button.classList.toggle("active",button.dataset.section === name);
  });

  $("#pageTitle").textContent = titles[name] || "Dashboard";

  $("#sidebar").classList.remove("open");

  if (name === "dashboard") refreshDashboard();
  if (name === "orders") renderOrders();
  if (name === "products") renderProducts();
  if (name === "insight") renderInsight();
}

document.addEventListener("click", event => {
  const section = event.target.closest("[data-section]");

  if (section) {
    showSection(section.dataset.section);
  }

  const close = event.target.closest("[data-admin-close]");

  if (close) {
    document.querySelectorAll(".admin-modal").forEach(modal =>
      modal.classList.remove("show")
    );
  }

  const detail = event.target.closest("[data-order-detail]");

  if (detail) {
    showOrderDetail(detail.dataset.orderDetail);
  }

  const wa = event.target.closest("[data-order-wa]");

  if (wa) {
    const order = orders().find(x => x.id === wa.dataset.orderWa);

    if (order) {
      const message = encodeURIComponent(
        `Halo ${order.name}, ini dari LARASSENA.\n` +
        `Pesanan dengan nomor nota ${order.id} sedang kami proses.`
      );

      window.open(`https://wa.me/${order.phone}?text=${message}`,"_blank");
    }
  }

  const edit = event.target.closest("[data-edit-product]");

  if (edit) {
    editProduct(Number(edit.dataset.editProduct));
  }

  const remove = event.target.closest("[data-delete-product]");

  if (remove) {
    deleteProduct(Number(remove.dataset.deleteProduct));
  }
});

$("#sidebarToggle").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

/* =========================================
   DASHBOARD
========================================= */

function refreshDashboard() {
  const allOrders = orders();
  const allProducts = products();

  const validOrders = allOrders.filter(o => o.status !== "Dibatalkan");

  const totalRevenue = validOrders.reduce((sum,o) => sum + Number(o.total),0);

  const totalSold = validOrders.reduce((sum,o) =>
    sum + o.items.reduce((n,item) => n + Number(item.qty),0),0);

  $("#statOrders").textContent = allOrders.length;
  $("#statRevenue").textContent = money(totalRevenue);
  $("#statSold").textContent = totalSold;
  $("#statProducts").textContent = allProducts.length;

  const recent = allOrders.slice().reverse().slice(0,5);

  $("#recentOrders").innerHTML = recent.length
    ? recent.map(o => `
      <tr>
        <td>
          <strong>${safe(o.id)}</strong><br>
          <small>${new Date(o.createdAt).toLocaleDateString("id-ID")}</small>
        </td>
        <td>${safe(o.name)}</td>
        <td>${money(o.total)}</td>
        <td>${statusLabel(o.status)}</td>
      </tr>
    `).join("")
    : `<tr><td colspan="4">Belum ada transaksi.</td></tr>`;
}

/* =========================================
   STATUS
========================================= */

const statusOptions = [
  "Pesanan diterima",
  "Diproses",
  "Dikemas",
  "Dikirim",
  "Selesai",
  "Dibatalkan"
];

function statusLabel(status) {
  const color = status === "Selesai" ? "#dcebd8" :
    status === "Dibatalkan" ? "#f5ded9" : "#f2e7d6";

  return `
    <span style="
      display:inline-block;
      background:${color};
      padding:5px 9px;
      border-radius:20px;
      font-size:10px;
    ">${safe(status)}</span>
  `;
}

/* =========================================
   ORDER MANAGEMENT
========================================= */

function renderOrders() {
  const query = ($("#orderSearch").value || "").toLowerCase();

  const list = orders().slice().reverse().filter(order =>
    `${order.id} ${order.name} ${order.phone}`
      .toLowerCase().includes(query)
  );

  $("#ordersTable").innerHTML = list.length
    ? list.map(order => `
      <tr>

        <td>
          <strong>${safe(order.id)}</strong><br>
          <small>${new Date(order.createdAt).toLocaleString("id-ID")}</small>
        </td>

        <td>
          <strong>${safe(order.name)}</strong><br>
          ${safe(order.phone)}<br>
          <small>${safe(order.address)}</small>
        </td>

        <td>
          ${order.items.map(item => `
            <div style="margin-bottom:9px">
              <strong>${safe(item.name)}</strong> × ${item.qty}<br>
              <small>
                ${Object.entries(item.variants || {})
                  .map(([key,value]) => `${safe(key)}: ${safe(value)}`)
                  .join(" • ") || "-"}
              </small><br>
              ${money(item.price*item.qty)}
            </div>
          `).join("")}
        </td>

        <td><strong>${money(order.total)}</strong></td>

        <td>
          <select class="status-select" data-status="${safe(order.id)}">
            ${statusOptions.map(status => `
              <option value="${safe(status)}"
                ${status === order.status ? "selected" : ""}>
                ${safe(status)}
              </option>
            `).join("")}
          </select>
        </td>

        <td>
          <button class="table-action"
            data-order-detail="${safe(order.id)}">
            Detail
          </button>

          <button class="table-action"
            data-order-wa="${safe(order.id)}">
            WhatsApp
          </button>
        </td>

      </tr>
    `).join("")
    : `<tr><td colspan="6">Belum ada pesanan.</td></tr>`;
}

$("#orderSearch").addEventListener("input",renderOrders);

$("#ordersTable").addEventListener("change",event => {
  if (!event.target.matches("[data-status]")) return;

  const id = event.target.dataset.status;
  const newStatus = event.target.value;

  const all = orders();
  const order = all.find(o => o.id === id);

  if (!order) return;

  order.status = newStatus;

  write(DB.orders,all);

  renderOrders();
  refreshDashboard();
  toast("Status pesanan berhasil diperbarui.");
});

/* =========================================
   ORDER DETAIL
========================================= */

function showOrderDetail(id) {
  const order = orders().find(o => o.id === id);
  if (!order) return;

  $("#orderDetailContent").innerHTML = `
    <span class="eyebrow">ORDER INFORMATION</span>
    <h2>Detail Pesanan</h2>

    <div class="order-detail-line">
      <span>Nomor Nota</span>
      <strong>${safe(order.id)}</strong>
    </div>

    <div class="order-detail-line">
      <span>Tanggal</span>
      <strong>${new Date(order.createdAt).toLocaleString("id-ID")}</strong>
    </div>

    <div class="order-detail-line">
      <span>Nama Pelanggan</span>
      <strong>${safe(order.name)}</strong>
    </div>

    <div class="order-detail-line">
      <span>Nomor WhatsApp</span>
      <strong>${safe(order.phone)}</strong>
    </div>

    <div class="order-detail-line">
      <span>Alamat</span>
      <strong>${safe(order.address)}</strong>
    </div>

    <div class="order-detail-line">
      <span>Pembayaran</span>
      <strong>${safe(order.payment)}</strong>
    </div>

    <h3 style="margin:22px 0 12px">Produk yang Dibeli</h3>

    ${order.items.map(item => `
      <div class="order-detail-line">
        <span>
          <strong>${safe(item.name)} × ${item.qty}</strong><br>
          <small>${Object.entries(item.variants || {})
            .map(([k,v]) => `${safe(k)}: ${safe(v)}`).join(" • ")}</small>
        </span>
        <strong>${money(item.price*item.qty)}</strong>
      </div>
    `).join("")}

    <div class="order-detail-line">
      <span>Catatan</span>
      <strong>${safe(order.note || "-")}</strong>
    </div>

    <div class="order-detail-line">
      <strong>Total Pembelian</strong>
      <strong style="color:#704b35">${money(order.total)}</strong>
    </div>

    <p style="margin-top:15px;font-size:11px">
      Status: ${statusLabel(order.status)}
    </p>
  `;

  $("#orderDetailModal").classList.add("show");
}

/* =========================================
   PRODUCT MANAGEMENT
========================================= */

function renderProducts() {
  const list = products();

  $("#adminProductGrid").innerHTML = list.map(product => `
    <div class="admin-product-card">

      <img src="${safe(product.image)}"
        alt="${safe(product.name)}"
        onerror="this.onerror=null;this.src='img/placeholder.svg'">

      <div class="admin-product-info">
        <h4>${safe(product.name)}</h4>
        <p>${money(product.price)}</p>
        <small>${safe(product.category)}</small>

        <div class="admin-product-actions">
          <button data-edit-product="${product.id}">Edit</button>
          <button data-delete-product="${product.id}">Hapus</button>
        </div>
      </div>
    </div>
  `).join("");
}

function openProductForm(product = null) {
  $("#productForm").reset();
  pendingImage = "";
  $("#editProductPreview").hidden = !product?.image;
  $("#editProductPreview").src = product?.image || "";

  $("#editProductId").value = product?.id || "";
  $("#editProductName").value = product?.name || "";
  $("#editProductCategory").value = product?.category || "Makanan";
  $("#editProductPrice").value = product?.price || "";
  $("#editProductImage").value = product?.image || "";
  $("#editProductDescription").value = product?.description || "";
  $("#editProductTag").value = product?.tag || "";

  $("#editProductVariants").value = Object.entries(product?.variants || {})
    .map(([key,values]) => `${key}: ${values.join(", ")}`)
    .join("\n");

  $("#productFormTitle").textContent =
    product ? "Edit Produk" : "Tambah Produk";

  $("#productEditModal").classList.add("show");
}

/* Unggah gambar: diperkecil lalu disimpan sebagai data URL */
let pendingImage = "";

$("#editProductFile").addEventListener("change",event => {
  const file = event.target.files[0];
  pendingImage = "";
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(1,800 / Math.max(img.width,img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
      pendingImage = canvas.toDataURL("image/jpeg",0.8);
      $("#editProductPreview").src = pendingImage;
      $("#editProductPreview").hidden = false;
    };

    img.src = reader.result;
  };

  reader.readAsDataURL(file);
});

function editProduct(id) {
  const product = products().find(p => Number(p.id) === id);
  if (product) openProductForm(product);
}

$("#addProductButton").addEventListener("click",() => {
  openProductForm();
});

function parseVariants(text) {
  const result = {};

  text.split("\n").forEach(line => {
    const separator = line.indexOf(":");
    if (separator < 1) return;

    const name = line.slice(0,separator).trim();
    const values = line.slice(separator+1)
      .split(",")
      .map(value => value.trim())
      .filter(Boolean);

    if (name && values.length) result[name] = values;
  });

  return result;
}

$("#productForm").addEventListener("submit",event => {
  event.preventDefault();

  const list = products();
  const editing = $("#editProductId").value !== "";
  const id = editing
    ? Number($("#editProductId").value)
    : list.reduce((max,p) => Math.max(max,Number(p.id) || 0),0) + 1;

  const old = editing ? list.find(p => Number(p.id) === id) : null;

  const name = $("#editProductName").value.trim();
  const price = Number($("#editProductPrice").value);

  if (!name || !(price >= 0)) {
    toast("Nama dan harga produk wajib diisi.");
    return;
  }

  const product = {
    id,
    name,
    category: $("#editProductCategory").value,
    price,
    image: pendingImage || $("#editProductImage").value.trim() || "img/placeholder.svg",
    description: $("#editProductDescription").value.trim(),
    tag: $("#editProductTag").value.trim() || "Pilihan",
    variants: parseVariants($("#editProductVariants").value)
  };

  if (old) {
    Object.assign(old,product);
  } else {
    list.push(product);
  }

  try {
    write(DB.products,list);
  } catch {
    toast("Gagal menyimpan: penyimpanan browser penuh. Gunakan gambar lebih kecil.");
    if (!old) list.pop();
    return;
  }

  $("#productEditModal").classList.remove("show");

  renderProducts();
  refreshDashboard();
  toast("Produk berhasil disimpan.");
});

function deleteProduct(id) {
  if (!confirm("Yakin ingin menghapus produk ini?")) return;

  write(DB.products,products().filter(p => Number(p.id) !== id));

  renderProducts();
  refreshDashboard();
  toast("Produk berhasil dihapus.");
}

/* =========================================
   INSIGHT
========================================= */

function renderInsight() {
  const completed = orders().filter(o => o.status === "Selesai");

  const revenue = completed.reduce((sum,o) => sum+Number(o.total),0);

  $("#insightRevenue").textContent = money(revenue);
  $("#insightOrders").textContent = completed.length;
  $("#insightAverage").textContent =
    money(completed.length ? revenue/completed.length : 0);

  const ranking = {};

  completed.forEach(order => {
    order.items.forEach(item => {
      ranking[item.name] = (ranking[item.name] || 0) + Number(item.qty);
    });
  });

  const sorted = Object.entries(ranking)
    .sort((a,b) => b[1]-a[1]);

  $("#bestProducts").innerHTML = sorted.length
    ? sorted.map(([name,qty],index) => `
      <div class="best-row">
        <span>${index+1}. ${safe(name)}</span>
        <strong>${qty} terjual</strong>
      </div>
    `).join("")
    : `<p style="color:#958174;font-size:11px">Belum ada transaksi selesai.</p>`;
}

/* =========================================
   TOAST
========================================= */

let toastTimeout;

function toast(message) {
  const element = $("#adminToast");

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    element.classList.remove("show");
  },2500);
}

/* =========================================
   INITIALIZE
========================================= */

checkSession();
