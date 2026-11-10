/* ==========================================================
   POKÉ PET - script.js (página inicial)
   Depende de store.js (PRODUCTS, Store, formatBRL)
   ========================================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Ativa os estilos de animação de entrada (só funcionam com JS)
document.documentElement.classList.add("js");

const CATEGORY_LABELS = {
  cachorro: "Cachorros",
  gato: "Gatos",
  acessorio: "Acessórios"
};

// ----- Mídia do produto: imagem real com fallback para emoji -----
// Se a imagem não existir, o onerror marca o contêiner com .is-fallback
// e o CSS mostra o emoji no lugar.
function productMedia(product, className) {
  return `
    <div class="${className}" data-emoji="${product.emoji}">
      <img src="${product.image}" alt="${product.name}" loading="lazy"
           onerror="this.parentElement.classList.add('is-fallback')">
    </div>`;
}

// ----- Produtos -----
const productGrid = $("#productGrid");

function productCard(product, index) {
  return `
    <article class="card product" style="--i: ${index}">
      ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
      ${productMedia(product, "product__image")}
      <div class="product__body">
        <span class="product__category">${CATEGORY_LABELS[product.category]}</span>
        <h3 class="product__name">${product.name}</h3>
        <div class="product__prices">
          <p class="product__price">${formatBRL(product.price)}</p>
          ${product.oldPrice ? `<s class="product__old">${formatBRL(product.oldPrice)}</s>` : ""}
        </div>
        <button class="btn btn--primary" data-add="${product.id}">Adicionar ao carrinho</button>
      </div>
    </article>`;
}

function renderProducts(filter = "todos") {
  const list = filter === "todos"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.category === filter);

  productGrid.innerHTML = list.map(productCard).join("");
}

$$(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".filter-btn").forEach((b) => b.classList.remove("is-active"));
    button.classList.add("is-active");
    renderProducts(button.dataset.filter);
  });
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;

  const product = Store.findProduct(button.dataset.add);
  if (!product) return;

  Store.add(product.id);
  showToast(`${product.name} adicionado ao carrinho!`);
});

// ----- Toast -----
let toastTimeout;
function showToast(message) {
  let toast = $(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  void toast.offsetWidth; // reinicia a animação
  toast.classList.add("is-visible");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

// ----- Carrinho (drawer lateral) -----
const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const cartItemsEl = $("#cartItems");

function openCart() {
  cartDrawer.classList.add("is-open");
  cartOverlay.classList.add("is-visible");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartOverlay.classList.remove("is-visible");
  cartDrawer.setAttribute("aria-hidden", "true");
}

$("#cartBtn").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

function renderCart() {
  const items = Store.detailed();

  if (items.length === 0) {
    cartItemsEl.innerHTML = `<p class="cart-empty">Seu carrinho está vazio 🐾</p>`;
  } else {
    cartItemsEl.innerHTML = items.map((item) => `
      <div class="cart-item">
        ${productMedia(item, "cart-item__emoji")}
        <div class="cart-item__info">
          <strong>${item.name}</strong>
          <span>${formatBRL(item.price)} cada</span>
          <div class="qty">
            <button data-action="dec" data-id="${item.id}" aria-label="Diminuir">−</button>
            <span>${item.qty}</span>
            <button data-action="inc" data-id="${item.id}" aria-label="Aumentar">+</button>
          </div>
        </div>
        <div class="cart-item__side">
          <strong>${formatBRL(item.subtotal)}</strong>
          <button class="link-btn" data-action="remove" data-id="${item.id}">Remover</button>
        </div>
      </div>
    `).join("");
  }

  $("#cartTotal").textContent = formatBRL(Store.subtotal());
}

cartItemsEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;
  const item = Store.getCart().find((i) => i.id === id);
  if (!item && action !== "remove") return;

  if (action === "inc") Store.setQty(id, item.qty + 1);
  if (action === "dec") Store.setQty(id, item.qty - 1);
  if (action === "remove") Store.remove(id);
});

$("#checkoutLink").addEventListener("click", (event) => {
  if (Store.count() === 0) {
    event.preventDefault();
    showToast("Adicione produtos antes de finalizar a compra.");
  }
});

// ----- Badge do carrinho -----
function updateBadge() {
  $("#cartCount").textContent = Store.count();
}

// Atualiza tudo sempre que o carrinho mudar (também entre abas)
window.addEventListener("cart:change", () => {
  updateBadge();
  renderCart();
});
window.addEventListener("storage", (e) => {
  if (e.key === "pokepet_cart") window.dispatchEvent(new Event("cart:change"));
});

// ----- Menu mobile -----
const menuToggle = $("#menuToggle");
const nav = $("#nav");

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuToggle.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

$$(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ----- Cabeçalho e botão "voltar ao topo" ao rolar -----
const header = $(".header");

const backToTop = document.createElement("button");
backToTop.className = "back-to-top";
backToTop.setAttribute("aria-label", "Voltar ao topo");
backToTop.textContent = "↑";
document.body.appendChild(backToTop);

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("header--scrolled", y > 20);
  backToTop.classList.toggle("is-visible", y > 400);
}
window.addEventListener("scroll", onScroll, { passive: true });

// ----- Revelar seções ao rolar a página -----
function setupReveal() {
  const targets = $$(".section, .hero__text, .hero__visual");

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}

// ----- Formulário de contato -----
const form = $("#contactForm");
const successMessage = $("#formSuccess");

const contactValidators = {
  name: (v) => v.trim().length >= 3 || "Digite seu nome completo (mín. 3 letras).",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "E-mail inválido.",
  message: (v) => v.trim().length >= 10 || "A mensagem deve ter ao menos 10 caracteres."
};

function validateContactField(field) {
  const validator = contactValidators[field.name];
  if (!validator) return true;

  const result = validator(field.value);
  const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);

  if (result === true) {
    field.classList.remove("is-invalid");
    errorEl.textContent = "";
    return true;
  }
  field.classList.add("is-invalid");
  errorEl.textContent = result;
  return false;
}

form.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateContactField(field));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = [...form.querySelectorAll("input, textarea")];
  if (!fields.map(validateContactField).every(Boolean)) return;

  // Aqui entraria a chamada para uma API (ver README - roadmap)
  successMessage.hidden = false;
  form.reset();
  setTimeout(() => (successMessage.hidden = true), 4000);
});

// ----- Ano no rodapé -----
$("#year").textContent = new Date().getFullYear();

// ----- Inicialização -----
renderProducts();
updateBadge();
renderCart();
onScroll();
setupReveal();