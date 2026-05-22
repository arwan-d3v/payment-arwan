// =============================================================================
//  ARWANPAY — admin.js (ES6 Module)
//  Hash-based routing: #cust-onboarding | #cust-products | #cust-receipt |
//  #cust-payment | #admin-login | #admin (default)
// =============================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// ------------------------------------------------------------------
//  FIREBASE CONFIG
// ------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyDoHMdROn-5bUhhDCQ0VHgO-phHwe59z0s",
  authDomain: "qr-payment-fdba4.firebaseapp.com",
  projectId: "qr-payment-fdba4",
  storageBucket: "qr-payment-fdba4.firebasestorage.app",
  messagingSenderId: "774299511877",
  appId: "1:774299511877:web:c6093c193ba4ed8df1472c",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ==================================================================
//  GLOBAL STATE
// ==================================================================
const STATE = {
  custName: "",
  custWA: "",
  cart: [],            // { id, nama, harga, stok, gambar, is_active, qty }
  productsCache: [],   // latest snapshot of Products
  productsUnsubscribe: null,
  ordersUnsubscribe: null,
  terminalOpen: true,
};

// ------------------------------------------------------------------
//  ADMIN AUTHENTICATION
// ------------------------------------------------------------------
const ADMIN_DEFAULT_PIN = "123456";

function isAdminLoggedIn() {
  return sessionStorage.getItem("arwanpay_admin_auth") === "true";
}

function adminLogin(pin) {
  const stored = localStorage.getItem("arwanpay_admin_pin") || ADMIN_DEFAULT_PIN;
  if (pin === stored) {
    sessionStorage.setItem("arwanpay_admin_auth", "true");
    return true;
  }
  return false;
}

function adminLogout() {
  sessionStorage.removeItem("arwanpay_admin_auth");
}

// ==================================================================
//  UTILS
// ==================================================================
function formatRupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

function waLink(phone) {
  if (!phone) return "";
  const num = String(phone).replace(/\D/g, "");
  return `https://wa.me/${num.startsWith("62") ? num : "62" + num.replace(/^0+/, "")}`;
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  const colors = {
    info: "bg-[#0f1a1f] border-[#00e5ff44] text-neon-cyan",
    success: "bg-[#0f1f12] border-[#00e67644] text-neon-green",
    error: "bg-[#1f0f12] border-[#ff174444] text-neon-pink",
  };
  toast.className = `px-4 py-2.5 rounded-md border text-xs font-mono animate-fade-in ${colors[type] || colors.info}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function log(message, type = "info") {
  const terminalLog = document.getElementById("admin-terminal-log");
  if (!terminalLog) return;
  const time = new Date().toLocaleTimeString("id-ID", { hour12: false });
  const div = document.createElement("div");
  div.className = `log-entry log-${type}`;
  const timeSpan = document.createElement("span");
  timeSpan.className = "log-time";
  timeSpan.textContent = `[${time}]`;
  div.appendChild(timeSpan);
  div.appendChild(document.createTextNode(message));
  terminalLog.prepend(div);
  while (terminalLog.children.length > 300) {
    terminalLog.removeChild(terminalLog.lastChild);
  }
}

// ==================================================================
//  ROUTING
// ==================================================================
function getRouteFromHash() {
  const h = window.location.hash.replace("#", "");
  const validRoutes = ["cust-onboarding", "cust-products", "cust-receipt", "cust-payment", "admin", "admin-login"];
  return validRoutes.includes(h) ? h : "cust-onboarding";
}

window.goToRoute = (route) => {
  window.location.hash = "#" + route;
};

function renderRoute(route) {
  // Hide all pages
  document.querySelectorAll(".page-route").forEach((p) => p.classList.remove("active-page"));

  const pageId = "page-" + route;
  const pageEl = document.getElementById(pageId);
  if (pageEl) pageEl.classList.add("active-page");

  // ----- Admin login route -----
  if (route === "admin-login") {
    // If already logged in, skip login page
    if (isAdminLoggedIn()) {
      goToRoute("admin");
      return;
    }
  }

  // ----- Admin route: protect with login -----
  if (route === "admin") {
    if (!isAdminLoggedIn()) {
      goToRoute("admin-login");
      return;
    }
    startAdminClock();
    renderAdminOrdersTab();
    // Inject logout button into sidebar (if not already there)
    injectAdminLogoutBtn();
  }

  if (route === "cust-onboarding") {
    // load saved name if any
    const saved = sessionStorage.getItem("arwanpay_cust");
    if (saved) {
      try {
        const d = JSON.parse(saved);
        document.getElementById("cust-nama").value = d.nama || "";
        document.getElementById("cust-wa").value = d.wa || "";
      } catch (e) {}
    }
  }

  if (route === "cust-products") {
    renderCustomerProducts();
  }

  if (route === "cust-receipt") {
    renderReceipt();
  }

  if (route === "cust-payment") {
    renderPayment();
  }
}

window.addEventListener("hashchange", () => {
  renderRoute(getRouteFromHash());
});

// ==================================================================
//  ADMIN LOGIN HANDLER
// ==================================================================
window.handleAdminLogin = (e) => {
  e.preventDefault();
  const pinEl = document.getElementById("admin-pin");
  const pin = pinEl ? pinEl.value.trim() : "";
  const errEl = document.getElementById("admin-login-error");
  if (pin.length !== 6) return;
  if (adminLogin(pin)) {
    log("🔐 Admin authenticated — PIN verified", "good");
    showToast("Login berhasil! Selamat datang, Super Admin.", "success");
    goToRoute("admin");
  } else {
    if (errEl) {
      errEl.classList.remove("hidden");
      setTimeout(() => errEl.classList.add("hidden"), 2500);
    }
    log("⚠️ Percobaan login admin gagal", "warn");
    showToast("PIN salah. Coba lagi.", "error");
    if (pinEl) {
      pinEl.value = "";
      pinEl.focus();
    }
  }
};

// ==================================================================
//  ADMIN LOGOUT HANDLER
// ==================================================================
window.handleAdminLogout = () => {
  adminLogout();
  // Stop listeners
  if (STATE.ordersUnsubscribe) {
    STATE.ordersUnsubscribe();
    STATE.ordersUnsubscribe = null;
  }
  if (STATE.productsUnsubscribe) {
    STATE.productsUnsubscribe();
    STATE.productsUnsubscribe = null;
  }
  // Clear interval
  if (adminClockInterval) {
    clearInterval(adminClockInterval);
    adminClockInterval = null;
  }
  log("👋 Admin logged out", "warn");
  showToast("Logout berhasil", "info");
  goToRoute("admin-login");
};

// Inject logout button into sidebar footer dynamically
function injectAdminLogoutBtn() {
  const sidebarFooter = document.querySelector("#page-admin aside .px-5.py-4.border-t");
  if (!sidebarFooter) return;
  if (sidebarFooter.querySelector(".admin-logout-btn")) return; // already injected
  const btn = document.createElement("button");
  btn.className = "admin-logout-btn w-full mt-2 text-left text-[10px] text-neon-pink hover:text-red-400 transition font-mono uppercase tracking-wider";
  btn.textContent = "⏻ Logout";
  btn.addEventListener("click", window.handleAdminLogout);
  sidebarFooter.appendChild(btn);
}

// ==================================================================
//  CUSTOMER FLOW
// ==================================================================

// --- Onboarding ---
window.handleCustOnboard = (e) => {
  e.preventDefault();
  const nama = document.getElementById("cust-nama").value.trim();
  const wa = document.getElementById("cust-wa").value.trim();
  if (!nama || !wa) return;
  STATE.custName = nama;
  STATE.custWA = wa;
  sessionStorage.setItem("arwanpay_cust", JSON.stringify({ nama, wa }));
  goToRoute("cust-products");
};

// --- Product Selection ---
function ensureProductsListener() {
  if (STATE.productsUnsubscribe) return;
  const productsCol = collection(db, "Products");
  STATE.productsUnsubscribe = onSnapshot(productsCol, (snapshot) => {
    const docs = [];
    snapshot.forEach((d) => docs.push({ id: d.id, ...d.data() }));
    STATE.productsCache = docs;
    // Re-render if on customer products page
    if (getRouteFromHash() === "cust-products") {
      renderCustomerProducts();
    }
    // Auto-refresh admin products grid if admin is on products tab
    if (getRouteFromHash() === "admin") {
      const grid = document.getElementById("admin-products-grid");
      if (grid) {
        grid.innerHTML = "";
        const emptyEl = document.getElementById("admin-products-empty");
        STATE.productsCache.forEach((p) => {
          grid.appendChild(createAdminProductCard(p));
        });
        if (emptyEl) emptyEl.classList.toggle("hidden", STATE.productsCache.length > 0);
      }
    }
  });
}

function renderCustomerProducts() {
  ensureProductsListener();
  const name = STATE.custName || JSON.parse(sessionStorage.getItem("arwanpay_cust") || "{}").nama || "";
  const el = document.getElementById("cust-welcome-msg");
  if (el) el.textContent = `Halo, ${name || "Pembeli"}!`;

  const listEl = document.getElementById("cust-product-list");
  if (!listEl) return;

  const products = STATE.productsCache.filter((p) => p.is_active !== false);
  listEl.innerHTML = "";

  if (products.length === 0) {
    listEl.innerHTML = `<div class="text-center py-12 text-gray-600 font-mono text-xs uppercase tracking-wider">📭 Belum ada produk tersedia</div>`;
    updateCartBar();
    return;
  }

  products.forEach((p) => {
    const inCart = STATE.cart.find((ci) => ci.id === p.id);
    const cartQty = inCart ? inCart.qty : 0;
    const available = p.stok - cartQty;
    const isOutOfStock = available <= 0;
    const isLowStock = available === 1 && !isOutOfStock;

    const div = document.createElement("div");
    div.className = `cust-prod-item bg-[#0d0d20] border border-[#1a1a3a] rounded-lg p-4 flex items-center gap-4 ${
      isOutOfStock ? "disabled-item" : "active-item"
    } ${isLowStock ? "low-stock" : ""}`;

    // Image placeholder
    const imgDiv = document.createElement("div");
    imgDiv.className = "w-14 h-14 rounded-md bg-[#10102a] flex-shrink-0 flex items-center justify-center text-gray-600 text-[10px] uppercase font-mono border border-[#1a1a3a]";
    imgDiv.textContent = p.gambar ? "📷" : "📦";
    div.appendChild(imgDiv);

    // Info
    const infoDiv = document.createElement("div");
    infoDiv.className = "flex-1 min-w-0";
    infoDiv.innerHTML = `
      <h4 class="text-sm font-bold text-white truncate">${p.nama || "Produk"}</h4>
      <div class="flex items-center gap-3 mt-1">
        <span class="text-xs text-neon-green font-semibold font-mono">${formatRupiah(p.harga)}</span>
        <span class="text-[10px] font-mono ${
          isOutOfStock ? "text-neon-pink" : isLowStock ? "text-neon-orange font-bold" : "text-gray-500"
        }">Stok: ${available} ${isLowStock ? "⚠️" : ""}</span>
      </div>
    `;
    div.appendChild(infoDiv);

    // Qty controls
    const ctrlDiv = document.createElement("div");
    ctrlDiv.className = "flex items-center gap-2 flex-shrink-0";

    if (isOutOfStock) {
      ctrlDiv.innerHTML = `<span class="text-[10px] text-neon-pink font-mono uppercase tracking-wider">Habis</span>`;
    } else {
      const btnMinus = document.createElement("button");
      btnMinus.className = "w-7 h-7 rounded-md border border-[#2a2a50] text-gray-400 hover:border-neon-pink hover:text-neon-pink transition text-sm font-bold flex items-center justify-center";
      btnMinus.textContent = "−";
      btnMinus.addEventListener("click", () => changeCartQty(p, -1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "w-6 text-center text-sm font-bold text-white font-mono";
      qtySpan.textContent = cartQty;

      const btnPlus = document.createElement("button");
      btnPlus.className = "w-7 h-7 rounded-md border border-[#2a2a50] text-gray-400 hover:border-neon-cyan hover:text-neon-cyan transition text-sm font-bold flex items-center justify-center";
      btnPlus.textContent = "+";
      btnPlus.addEventListener("click", () => changeCartQty(p, 1));

      ctrlDiv.appendChild(btnMinus);
      ctrlDiv.appendChild(qtySpan);
      ctrlDiv.appendChild(btnPlus);
    }
    div.appendChild(ctrlDiv);

    listEl.appendChild(div);
  });

  updateCartBar();
}

function changeCartQty(product, delta) {
  const idx = STATE.cart.findIndex((i) => i.id === product.id);
  let currentQty = idx >= 0 ? STATE.cart[idx].qty : 0;
  const newQty = currentQty + delta;

  if (newQty <= 0) {
    STATE.cart = STATE.cart.filter((i) => i.id !== product.id);
  } else if (newQty > product.stok) {
    showToast("Stok tidak mencukupi!", "error");
    return;
  } else if (idx >= 0) {
    STATE.cart[idx] = { ...STATE.cart[idx], qty: newQty };
  } else {
    STATE.cart.push({
      id: product.id,
      nama: product.nama,
      harga: product.harga,
      stok: product.stok,
      gambar: product.gambar,
      qty: newQty,
    });
  }
  renderCustomerProducts();
}

function updateCartBar() {
  const bar = document.getElementById("cust-cart-bar");
  const countEl = document.getElementById("cust-cart-count");
  const totalEl = document.getElementById("cust-cart-total");
  if (!bar || !countEl || !totalEl) return;

  const count = STATE.cart.reduce((s, i) => s + i.qty, 0);
  const total = STATE.cart.reduce((s, i) => s + i.harga * i.qty, 0);

  if (count === 0) {
    bar.classList.add("hidden");
  } else {
    bar.classList.remove("hidden");
    countEl.textContent = `${count} item`;
    totalEl.textContent = formatRupiah(total);
  }
}

// --- Receipt ---
function renderReceipt() {
  const name = STATE.custName || JSON.parse(sessionStorage.getItem("arwanpay_cust") || "{}").nama || "Pembeli";
  document.getElementById("receipt-cust-name").textContent = name;

  const itemsEl = document.getElementById("receipt-items");
  const totalEl = document.getElementById("receipt-total");
  if (!itemsEl || !totalEl) return;

  const total = STATE.cart.reduce((s, i) => s + i.harga * i.qty, 0);

  if (STATE.cart.length === 0) {
    itemsEl.innerHTML = `<div class="text-center py-6 text-gray-600 font-mono text-xs">Keranjang kosong</div>`;
    totalEl.textContent = "Rp 0";
    return;
  }

  itemsEl.innerHTML = "";
  STATE.cart.forEach((item) => {
    const row = document.createElement("div");
    row.className = "flex justify-between items-center py-2 border-b border-[#14143a] text-sm";
    row.innerHTML = `
      <div>
        <span class="text-white font-medium">${item.nama}</span>
        <span class="text-gray-500 text-[10px] ml-2 font-mono">x${item.qty}</span>
      </div>
      <span class="text-neon-green font-mono font-semibold">${formatRupiah(item.harga * item.qty)}</span>
    `;
    itemsEl.appendChild(row);
  });

  totalEl.textContent = formatRupiah(total);
}

// --- Payment ---
const PAYMENT_METHODS = {
  banks: [
    { name: "Bank BCA", account: "1234567890", holder: "ARWAN STORE" },
    { name: "Bank Mandiri", account: "0987654321", holder: "ARWAN STORE" },
    { name: "Bank BRI", account: "1122334455", holder: "ARWAN STORE" },
    { name: "Bank BNI", account: "5566778899", holder: "ARWAN STORE" },
  ],
  ewallets: [
    { name: "GoPay", account: "081234567890", holder: "ARWAN STORE" },
    { name: "OVO", account: "081234567890", holder: "ARWAN STORE" },
    { name: "DANA", account: "081234567890", holder: "ARWAN STORE" },
    { name: "ShopeePay", account: "081234567890", holder: "ARWAN STORE" },
  ],
};

function renderPayment() {
  const total = STATE.cart.reduce((s, i) => s + i.harga * i.qty, 0);
  document.getElementById("payment-total-label").textContent = `Total: ${formatRupiah(total)}`;

  // Banks
  const bankList = document.getElementById("payment-bank-list");
  bankList.innerHTML = "";
  PAYMENT_METHODS.banks.forEach((b) => {
    const div = document.createElement("div");
    div.className = "bg-[#0d0d1e] border border-[#1a1a3a] rounded-lg p-3 flex justify-between items-center";
    div.innerHTML = `
      <div>
        <p class="text-sm font-bold text-white">${b.name}</p>
        <p class="text-[10px] text-gray-400 font-mono">${b.account} · a.n ${b.holder}</p>
      </div>
      <button onclick="copyToClipboard('${b.account}')" class="text-[10px] px-2 py-1 bg-[#00e5ff10] text-neon-cyan border border-[#00e5ff33] rounded hover:bg-[#00e5ff20] transition font-mono uppercase">Copy</button>
    `;
    bankList.appendChild(div);
  });

  // E-Wallets
  const ewalletList = document.getElementById("payment-ewallet-list");
  ewalletList.innerHTML = "";
  PAYMENT_METHODS.ewallets.forEach((ew) => {
    const div = document.createElement("div");
    div.className = "bg-[#0d0d1e] border border-[#1a1a3a] rounded-lg p-3 flex justify-between items-center";
    div.innerHTML = `
      <div>
        <p class="text-sm font-bold text-white">${ew.name}</p>
        <p class="text-[10px] text-gray-400 font-mono">${ew.account} · a.n ${ew.holder}</p>
      </div>
      <button onclick="copyToClipboard('${ew.account}')" class="text-[10px] px-2 py-1 bg-[#d500f910] text-neon-purple border border-[#d500f933] rounded hover:bg-[#d500f920] transition font-mono uppercase">Copy</button>
    `;
    ewalletList.appendChild(div);
  });
}

window.copyToClipboard = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    showToast("Nomor rekening disalin!", "success");
  }).catch(() => {
    showToast("Gagal menyalin", "error");
  });
};

// --- Confirm Payment ---
window.handleConfirmPayment = async () => {
  if (STATE.cart.length === 0) {
    showToast("Keranjang kosong!", "error");
    return;
  }

  const name = STATE.custName || JSON.parse(sessionStorage.getItem("arwanpay_cust") || "{}").nama || "";
  const wa = STATE.custWA || JSON.parse(sessionStorage.getItem("arwanpay_cust") || "{}").wa || "";
  const total = STATE.cart.reduce((s, i) => s + i.harga * i.qty, 0);

  const orderData = {
    nama_pembeli: name,
    nomor_wa: wa,
    items: STATE.cart.map((i) => ({ nama: i.nama, harga: i.harga, qty: i.qty })),
    total_harga: total,
    status_pembayaran: "Menunggu",
    timestamp: serverTimestamp(),
  };

  try {
    await addDoc(collection(db, "Orders"), orderData);
    log("🛒 Pesanan baru dari " + name + " — " + formatRupiah(total), "good");
    showToast("Pesanan berhasil dibuat! Admin akan memverifikasi pembayaran Anda.", "success");
    // Clear cart
    STATE.cart = [];
    sessionStorage.removeItem("arwanpay_cust");
    STATE.custName = "";
    STATE.custWA = "";
    // Redirect to a thank-you or back to onboarding
    setTimeout(() => goToRoute("cust-onboarding"), 1500);
  } catch (err) {
    console.error(err);
    log("❌ Gagal buat pesanan: " + err.message, "error");
    showToast("Gagal membuat pesanan", "error");
  }
};

// ==================================================================
//  ADMIN DASHBOARD
// ==================================================================

let adminClockInterval = null;

function startAdminClock() {
  if (adminClockInterval) return;
  function tick() {
    const el = document.getElementById("admin-clock");
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleTimeString("id-ID", { hour12: false }) + "." +
      String(now.getMilliseconds()).padStart(3, "0").slice(0, 2);
  }
  tick();
  adminClockInterval = setInterval(tick, 200);
}

// Terminal toggle
window.toggleTerminal = () => {
  STATE.terminalOpen = !STATE.terminalOpen;
  const body = document.getElementById("admin-terminal-body");
  const toggle = document.getElementById("admin-terminal-toggle");
  if (!body || !toggle) return;
  if (STATE.terminalOpen) {
    body.style.maxHeight = "160px";
    body.style.opacity = "1";
    toggle.textContent = "▼ TERMINAL";
  } else {
    body.style.maxHeight = "0px";
    body.style.opacity = "0";
    toggle.textContent = "▲ TERMINAL";
  }
};

// Admin tab switching
window.switchAdminTab = (tab) => {
  document.querySelectorAll("#page-admin .nav-link").forEach((l) => l.classList.remove("active"));
  const nav = document.getElementById(`admin-nav-${tab}`);
  if (nav) nav.classList.add("active");

  const titleEl = document.getElementById("admin-header-title");
  const iconEl = document.getElementById("admin-header-icon");

  if (tab === "orders") {
    if (titleEl) titleEl.textContent = "LIVE ORDER MONITOR";
    if (iconEl) iconEl.textContent = "◈";
    renderAdminOrdersTab();
  } else if (tab === "products") {
    if (titleEl) titleEl.textContent = "INVENTARIS PRODUK";
    if (iconEl) iconEl.textContent = "◆";
    renderAdminProductsTab();
  }
};

// --- Admin: Orders ---
function renderAdminOrdersTab() {
  const area = document.getElementById("admin-content-area");
  if (!area) return;
  area.innerHTML = `
    <div class="flex items-center justify-between mb-5">
      <div>
        <h2 class="text-lg font-bold text-neon-cyan text-glow-cyan uppercase tracking-wider font-mono">📡 Live Order Stream</h2>
        <p class="text-[10px] text-gray-500 mt-1 font-mono">Real-time Firebase onSnapshot</p>
      </div>
      <div class="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
        <span id="admin-orders-count" class="text-neon-green font-bold">0</span> order(s)
      </div>
    </div>
    <div class="overflow-x-auto rounded-lg border border-[#1a1a3a]">
      <table class="w-full text-left text-xs font-mono">
        <thead>
          <tr class="bg-[#0a0a18] text-gray-400 uppercase tracking-wider border-b border-[#1a1a3a]">
            <th class="px-4 py-3">Waktu</th>
            <th class="px-4 py-3">Pembeli</th>
            <th class="px-4 py-3">WA</th>
            <th class="px-4 py-3">Items</th>
            <th class="px-4 py-3">Total</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody id="admin-orders-tbody"></tbody>
      </table>
    </div>
    <div id="admin-orders-empty" class="hidden text-center py-12 text-gray-600 font-mono text-xs uppercase tracking-wider">
      <span class="text-3xl block mb-2">📭</span>
      Tidak ada pesanan masuk
    </div>
  `;

  if (STATE.ordersUnsubscribe) STATE.ordersUnsubscribe();
  const tbody = document.getElementById("admin-orders-tbody");
  const countEl = document.getElementById("admin-orders-count");
  const emptyEl = document.getElementById("admin-orders-empty");

  const ordersCol = collection(db, "Orders");
  STATE.ordersUnsubscribe = onSnapshot(ordersCol, (snapshot) => {
    tbody.innerHTML = "";
    const docs = [];
    snapshot.forEach((d) => docs.push({ id: d.id, ...d.data() }));

    docs.sort((a, b) => {
      const ta = a.timestamp?.toMillis?.() || 0;
      const tb = b.timestamp?.toMillis?.() || 0;
      return tb - ta;
    });

    if (countEl) countEl.textContent = docs.length;
    if (emptyEl) emptyEl.classList.toggle("hidden", docs.length > 0);

    docs.forEach((order) => {
      const row = document.createElement("tr");
      row.className = "data-row border-b border-[#111133] hover:bg-[#0a0a22] transition";

      const tdTime = document.createElement("td");
      tdTime.className = "px-4 py-3 text-gray-400 text-[11px]";
      tdTime.textContent = order.timestamp?.toDate
        ? order.timestamp.toDate().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
        : "–";
      row.appendChild(tdTime);

      const tdNama = document.createElement("td");
      tdNama.className = "px-4 py-3 text-white font-semibold";
      tdNama.textContent = order.nama_pembeli || "Tanpa Nama";
      row.appendChild(tdNama);

      const tdWa = document.createElement("td");
      tdWa.className = "px-4 py-3";
      if (order.nomor_wa) {
        const link = waLink(order.nomor_wa);
        tdWa.innerHTML = `<a href="${link}" target="_blank" rel="noopener" class="inline-flex items-center gap-1 px-2.5 py-1 bg-[#075e54] hover:bg-[#128c7e] text-white rounded-md text-[10px] font-bold transition no-underline">
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          Chat
        </a>`;
      } else {
        tdWa.innerHTML = `<span class="text-gray-600 text-[10px]">–</span>`;
      }
      row.appendChild(tdWa);

      const tdItems = document.createElement("td");
      tdItems.className = "px-4 py-3 text-gray-400 text-[10px]";
      if (Array.isArray(order.items)) {
        tdItems.textContent = order.items.map((i) => `${i.nama || "?"} x${i.qty || 1}`).join(", ");
      } else {
        tdItems.textContent = "–";
      }
      row.appendChild(tdItems);

      const tdTotal = document.createElement("td");
      tdTotal.className = "px-4 py-3 text-neon-green font-bold";
      tdTotal.textContent = formatRupiah(order.total_harga || 0);
      row.appendChild(tdTotal);

      const tdStatus = document.createElement("td");
      tdStatus.className = "px-4 py-3";
      const isLunas = order.status_pembayaran === "Lunas";
      const badge = document.createElement("span");
      badge.className = `px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
        isLunas ? "badge-lunas" : "badge-menunggu"
      }`;
      badge.textContent = order.status_pembayaran || "Menunggu";
      tdStatus.appendChild(badge);
      row.appendChild(tdStatus);

      const tdAksi = document.createElement("td");
      tdAksi.className = "px-4 py-3 text-right";
      if (!isLunas) {
        const btn = document.createElement("button");
        btn.className = "btn-neon px-3 py-1.5 text-[10px] bg-[#00e67610] text-neon-green border border-[#00e67644] rounded-md hover:bg-[#00e67620] hover:glow-green transition font-bold uppercase tracking-wider";
        btn.textContent = "Tandai Lunas";
        btn.addEventListener("click", () => markAsPaid(order.id));
        tdAksi.appendChild(btn);
      } else {
        tdAksi.innerHTML = `<span class="text-[10px] text-gray-500">✓ Selesai</span>`;
      }
      row.appendChild(tdAksi);

      tbody.appendChild(row);
    });

    if (docs.length > 0 && tbody.firstChild) {
      tbody.firstChild.classList.add("animate-fade-in");
    }
  });
}

async function markAsPaid(orderId) {
  try {
    await updateDoc(doc(db, "Orders", orderId), { status_pembayaran: "Lunas" });
    log("✅ Order " + orderId.slice(-6) + " ditandai LUNAS", "good");
    showToast("Status pembayaran diubah menjadi Lunas", "success");
  } catch (e) {
    console.error(e);
    log("❌ Gagal update status: " + e.message, "error");
    showToast("Gagal mengupdate status", "error");
  }
}

// --- Admin: Products ---
function renderAdminProductsTab() {
  const area = document.getElementById("admin-content-area");
  if (!area) return;
  area.innerHTML = `
    <div class="flex items-center justify-between mb-5">
      <div>
        <h2 class="text-lg font-bold text-neon-cyan text-glow-cyan uppercase tracking-wider font-mono">📦 Manajemen Inventaris</h2>
        <p class="text-[10px] text-gray-500 mt-1 font-mono">Real-time Firestore — CRUD Produk</p>
      </div>
      <button id="admin-btn-add-product"
              class="btn-neon px-5 py-2.5 text-xs bg-[#00e5ff10] text-neon-cyan border border-[#00e5ff44] rounded-md hover:bg-[#00e5ff20] hover:glow-cyan transition font-bold uppercase tracking-wider">
        + Tambah Produk
      </button>
    </div>
    <div id="admin-products-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"></div>
    <div id="admin-products-empty" class="hidden text-center py-12 text-gray-600 font-mono text-xs uppercase tracking-wider">
      <span class="text-3xl block mb-2">📭</span>
      Belum ada produk
    </div>
  `;

  document.getElementById("admin-btn-add-product").addEventListener("click", () => openProductModal(null));

  ensureProductsListener();
  const grid = document.getElementById("admin-products-grid");
  const emptyEl = document.getElementById("admin-products-empty");

  const products = STATE.productsCache;
  grid.innerHTML = "";
  if (emptyEl) emptyEl.classList.toggle("hidden", products.length > 0);

  products.forEach((p) => {
    const card = createAdminProductCard(p);
    grid.appendChild(card);
  });
}

function createAdminProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card p-4 flex flex-col gap-3 animate-fade-in";

  if (product.gambar) {
    const img = document.createElement("img");
    img.src = product.gambar;
    img.alt = product.nama;
    img.className = "w-full h-36 object-cover rounded-md border border-[#1a1a3a]";
    img.loading = "lazy";
    card.appendChild(img);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "w-full h-36 rounded-md border border-[#1a1a3a] flex items-center justify-center text-gray-600 text-[10px] uppercase font-mono";
    placeholder.textContent = "No Image";
    card.appendChild(placeholder);
  }

  const nameEl = document.createElement("h4");
  nameEl.className = "font-bold text-sm text-white truncate";
  nameEl.textContent = product.nama || "Tanpa Nama";
  card.appendChild(nameEl);

  const infoRow = document.createElement("div");
  infoRow.className = "flex justify-between items-center text-xs font-mono";
  infoRow.innerHTML = `<span class="text-neon-green font-semibold">${formatRupiah(product.harga)}</span><span class="text-gray-400">Stok: <span class="text-white font-bold">${product.stok ?? 0}</span></span>`;
  card.appendChild(infoRow);

  const activeBadge = document.createElement("span");
  activeBadge.className = `text-[10px] px-2 py-0.5 rounded uppercase tracking-wider font-semibold inline-block w-fit ${
    product.is_active !== false ? "badge-lunas" : "bg-[#1a1a1a] text-gray-600 border border-[#2a2a2a]"
  }`;
  activeBadge.textContent = product.is_active !== false ? "Aktif" : "Nonaktif";
  card.appendChild(activeBadge);

  const actions = document.createElement("div");
  actions.className = "flex gap-2 mt-1";

  const btnStock = document.createElement("button");
  btnStock.className = "btn-neon flex-1 px-2 py-1.5 text-[10px] bg-[#00e5ff08] text-neon-cyan border border-[#00e5ff33] rounded-md hover:bg-[#00e5ff15] transition font-semibold uppercase tracking-wider";
  btnStock.textContent = "Edit Stok";
  btnStock.addEventListener("click", () => openStockModal(product));
  actions.appendChild(btnStock);

  const btnEdit = document.createElement("button");
  btnEdit.className = "btn-neon flex-1 px-2 py-1.5 text-[10px] bg-[#d500f908] text-neon-purple border border-[#d500f933] rounded-md hover:bg-[#d500f915] transition font-semibold uppercase tracking-wider";
  btnEdit.textContent = "Edit";
  btnEdit.addEventListener("click", () => openProductModal(product));
  actions.appendChild(btnEdit);

  const btnDelete = document.createElement("button");
  btnDelete.className = "btn-neon px-2 py-1.5 text-[10px] bg-[#ff174408] text-neon-pink border border-[#ff174433] rounded-md hover:bg-[#ff174415] transition font-semibold uppercase tracking-wider";
  btnDelete.textContent = "🗑";
  btnDelete.addEventListener("click", () => deleteProduct(product.id, product.nama));
  actions.appendChild(btnDelete);

  card.appendChild(actions);
  return card;
}

// --- Admin Product CRUD ---
window.openProductModal = (product) => {
  const modal = document.getElementById("admin-product-modal");
  if (!modal) return;
  document.getElementById("admin-form-id").value = product ? product.id : "";
  document.getElementById("admin-form-nama").value = product ? product.nama || "" : "";
  document.getElementById("admin-form-harga").value = product ? product.harga || 0 : 0;
  document.getElementById("admin-form-stok").value = product ? product.stok || 0 : 0;
  document.getElementById("admin-form-gambar").value = product ? product.gambar || "" : "";
  document.getElementById("admin-form-active").checked = product ? product.is_active !== false : true;
  document.getElementById("admin-modal-title").textContent = product ? "EDIT PRODUK" : "TAMBAH PRODUK";
  document.getElementById("admin-modal-submit-text").textContent = product ? "Update" : "Simpan";
  modal.style.display = "flex";
};

window.closeProductModal = () => {
  const modal = document.getElementById("admin-product-modal");
  if (modal) modal.style.display = "none";
};

window.closeProductModalOutside = (e) => {
  if (e.target.id === "admin-product-modal") closeProductModal();
};

window.handleProductSubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById("admin-form-id").value;
  const nama = document.getElementById("admin-form-nama").value.trim();
  const harga = Number(document.getElementById("admin-form-harga").value);
  const stok = Number(document.getElementById("admin-form-stok").value);
  const gambar = document.getElementById("admin-form-gambar").value.trim();
  const isActive = document.getElementById("admin-form-active").checked;

  if (!nama || isNaN(harga) || isNaN(stok)) {
    showToast("Lengkapi semua field yang diperlukan", "error");
    return;
  }

  const payload = { nama, harga, stok, gambar, is_active: isActive };

  try {
    if (id) {
      await updateDoc(doc(db, "Products", id), payload);
      log("✏️ Produk \"" + nama + "\" diupdate", "info");
      showToast("Produk berhasil diupdate", "success");
    } else {
      await addDoc(collection(db, "Products"), payload);
      log("🆕 Produk \"" + nama + "\" ditambahkan", "good");
      showToast("Produk baru berhasil ditambahkan", "success");
    }
    closeProductModal();
  } catch (err) {
    console.error(err);
    log("❌ Gagal simpan produk: " + err.message, "error");
    showToast("Gagal menyimpan produk", "error");
  }
};

// --- Admin Stock Modal ---
window.openStockModal = (product) => {
  const modal = document.getElementById("admin-stock-modal");
  if (!modal) return;
  document.getElementById("admin-stock-id").value = product.id;
  document.getElementById("admin-stock-name").textContent = product.nama || "Produk";
  document.getElementById("admin-stock-value").value = product.stok || 0;
  modal.style.display = "flex";
};

window.closeStockModal = () => {
  const modal = document.getElementById("admin-stock-modal");
  if (modal) modal.style.display = "none";
};

window.closeStockModalOutside = (e) => {
  if (e.target.id === "admin-stock-modal") closeStockModal();
};

window.handleStockSubmit = async (e) => {
  e.preventDefault();
  const id = document.getElementById("admin-stock-id").value;
  const newStock = Number(document.getElementById("admin-stock-value").value);
  if (!id || isNaN(newStock) || newStock < 0) {
    showToast("Stok tidak valid", "error");
    return;
  }
  try {
    await updateDoc(doc(db, "Products", id), { stok: newStock });
    log("📊 Stok #" + id.slice(-6) + " → " + newStock, "info");
    showToast("Stok berhasil diupdate", "success");
    closeStockModal();
  } catch (err) {
    console.error(err);
    log("❌ Gagal update stok: " + err.message, "error");
    showToast("Gagal update stok", "error");
  }
};

async function deleteProduct(id, nama) {
  if (!confirm(`Hapus produk "${nama}" secara permanen?`)) return;
  try {
    await deleteDoc(doc(db, "Products", id));
    log("🗑 Produk \"" + nama + "\" dihapus", "warn");
    showToast("Produk dihapus", "success");
  } catch (err) {
    console.error(err);
    log("❌ Gagal hapus produk: " + err.message, "error");
    showToast("Gagal menghapus produk", "error");
  }
}

// ==================================================================
//  INIT
// ==================================================================
log("🚀 ARWANPAY Super Admin v2.0 — System Online", "good");
log("📡 Firestore connected — project: " + firebaseConfig.projectId, "info");
log("👁 Real-time listeners aktif pada Orders & Products", "info");

// Initialize
const connStatus = document.getElementById("admin-conn-status");
const connDot = document.getElementById("admin-conn-dot");
if (connStatus) connStatus.textContent = "Connected";
if (connDot) connDot.classList.add("bg-neon-green");

// Load saved customer data
const savedCust = sessionStorage.getItem("arwanpay_cust");
if (savedCust) {
  try {
    const d = JSON.parse(savedCust);
    STATE.custName = d.nama || "";
    STATE.custWA = d.wa || "";
  } catch (e) {}
}

// Initial route render
renderRoute(getRouteFromHash());