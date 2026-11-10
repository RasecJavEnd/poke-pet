/* ==========================================================
   POKÉ PET - checkout.js
   Depende de store.js (PRODUCTS, Store, formatBRL)
   ========================================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const FREE_SHIPPING_FROM = 150;
const SHIPPING_FEE = 15;

const form = $("#checkoutForm");
const cardFields = $("#cardFields");
const CARD_FIELDS = ["cardName", "cardNumber", "cardExp", "cardCvv"];

// ----- Resumo do pedido -----
function renderSummary() {
  const items = Store.detailed();
  const subtotal = Store.subtotal();
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

  $("#summaryItems").innerHTML = items.map((item) => `
    <li class="summary__item">
      <span>${item.emoji} ${item.qty}× ${item.name}</span>
      <strong>${formatBRL(item.subtotal)}</strong>
    </li>
  `).join("");

  $("#subtotal").textContent = formatBRL(subtotal);
  $("#shipping").textContent = shipping === 0 ? "Grátis" : formatBRL(shipping);
  $("#total").textContent = formatBRL(subtotal + shipping);

  const remaining = FREE_SHIPPING_FROM - subtotal;
  $("#shippingHint").textContent = shipping === 0
    ? "Parabéns! Você ganhou frete grátis."
    : `Faltam ${formatBRL(remaining)} para ganhar frete grátis.`;
}

// ----- Pagamento: mostra campos do cartão somente quando necessário -----
function togglePaymentFields() {
  const method = form.elements.payment.value;
  cardFields.hidden = method !== "cartao";
}
$$('input[name="payment"]').forEach((radio) =>
  radio.addEventListener("change", togglePaymentFields)
);

// ----- Máscaras simples -----
$("#cep").addEventListener("input", (e) => {
  const d = e.target.value.replace(/\D/g, "").slice(0, 8);
  e.target.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
});
$("#cardNumber").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
});
$("#cardExp").addEventListener("input", (e) => {
  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
  e.target.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
});
$("#state").addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase();
});

// ----- Validação -----
const isLuhnValid = (number) => {
  let sum = 0;
  let double = false;
  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
};

const onlyDigits = (value) => value.replace(/\D/g, "");

const rules = {
  name: (v) => v.trim().length >= 3 || "Digite seu nome completo.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "E-mail inválido.",
  phone: (v) => [10, 11].includes(onlyDigits(v).length) || "Telefone deve ter 10 ou 11 dígitos com DDD.",
  cep: (v) => onlyDigits(v).length === 8 || "CEP deve ter 8 dígitos.",
  street: (v) => v.trim().length >= 3 || "Informe a rua.",
  number: (v) => v.trim().length > 0 || "Informe o número.",
  neighborhood: (v) => v.trim().length >= 2 || "Informe o bairro.",
  city: (v) => v.trim().length >= 2 || "Informe a cidade.",
  state: (v) => /^[A-Z]{2}$/.test(v) || "Use a sigla com 2 letras (ex.: RJ).",

  // Regras do cartão (aplicadas apenas se o pagamento for cartão)
  cardName: (v) => v.trim().length >= 3 || "Informe o nome impresso no cartão.",
  cardNumber: (v) => {
    const n = onlyDigits(v);
    if (n.length !== 16) return "O cartão deve ter 16 dígitos.";
    return isLuhnValid(n) || "Número de cartão inválido.";
  },
  cardExp: (v) => {
    const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
    if (!match) return "Use o formato MM/AA.";
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();
    const expired = year < now.getFullYear() ||
      (year === now.getFullYear() && month < now.getMonth() + 1);
    return !expired || "Cartão vencido.";
  },
  cardCvv: (v) => /^\d{3,4}$/.test(v) || "CVV deve ter 3 ou 4 dígitos."
};

function isFieldActive(name) {
  if (CARD_FIELDS.includes(name)) {
    return form.elements.payment.value === "cartao";
  }
  return true;
}

function validateField(field) {
  const rule = rules[field.name];
  if (!rule || !isFieldActive(field.name)) {
    field.classList.remove("is-invalid");
    const errorEl = form.querySelector(`[data-error-for="${field.name}"]`);
    if (errorEl) errorEl.textContent = "";
    return true;
  }

  const result = rule(field.value);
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

form.querySelectorAll("input[name]").forEach((field) => {
  if (field.type === "radio") return;
  field.addEventListener("blur", () => validateField(field));
});

// ----- Envio do pedido -----
function buildOrderNumber() {
  return "PP-" + Date.now().toString(36).toUpperCase();
}

const PAYMENT_LABELS = {
  pix: "Pix",
  cartao: "Cartão de crédito",
  boleto: "Boleto"
};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const fields = [...form.querySelectorAll("input[name]")].filter((f) => f.type !== "radio");
  const allValid = fields.map(validateField).every(Boolean);

  if (!allValid) {
    const firstInvalid = form.querySelector(".is-invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const orderNumber = buildOrderNumber();
  const payment = PAYMENT_LABELS[form.elements.payment.value];
  const total = $("#total").textContent;

  // Aqui entraria a chamada para uma API de pedidos (ver README - roadmap)
  Store.clear();

  $("#orderNumber").textContent = orderNumber;
  $("#successText").textContent =
    `Forma de pagamento: ${payment}. Total: ${total}. Enviamos a confirmação para o seu e-mail.`;

  $("#checkoutContent").hidden = true;
  $("#successState").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ----- Inicialização -----
function init() {
  $("#year").textContent = new Date().getFullYear();
  togglePaymentFields();

  const isEmpty = Store.count() === 0;
  $("#emptyState").hidden = !isEmpty;
  $("#checkoutContent").hidden = isEmpty;

  if (!isEmpty) renderSummary();
}

window.addEventListener("cart:change", () => {
  if (Store.count() === 0 && $("#successState").hidden) {
    $("#emptyState").hidden = false;
    $("#checkoutContent").hidden = true;
  } else if ($("#successState").hidden) {
    renderSummary();
  }
});

init();