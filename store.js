/* ==========================================================
   POKÉ PET - store.js
   Catálogo de produtos + lógica do carrinho (compartilhada
   entre index.html e checkout.html)
   ========================================================== */

const PRODUCTS = [
  { id: 1, name: "Ração Premium Cães Adultos 15kg", category: "cachorro",  price: 189.90, oldPrice: 219.90, badge: "Mais vendido", image: "images/produtos/racao-caes-adultos.jpg",   emoji: "🍖" },
  { id: 2, name: "Ração Filhotes 1kg",              category: "cachorro",  price: 39.90,  badge: "Novo",                       image: "images/produtos/racao-filhotes.jpg",       emoji: "🐶" },
  { id: 3, name: "Osso de Borracha Resistente",     category: "cachorro",  price: 29.90,                                        image: "images/produtos/osso-borracha.jpg",        emoji: "🦴" },
  { id: 4, name: "Ração Gatos Castrados 10kg",      category: "gato",      price: 159.90, oldPrice: 179.90, badge: "Oferta",    image: "images/produtos/racao-gatos-castrados.jpg", emoji: "🐟" },
  { id: 5, name: "Arranhador Torre 1,2m",           category: "gato",      price: 249.90,                                       image: "images/produtos/arranhador-torre.jpg",     emoji: "🌳" },
  { id: 6, name: "Brinquedo Varinha com Penas",     category: "gato",      price: 19.90,                                        image: "images/produtos/varinha-penas.jpg",        emoji: "🪶" },
  { id: 7, name: "Coleira Ajustável Pokébola",      category: "acessorio", price: 49.90,  badge: "Novo",                       image: "images/produtos/coleira-pokebola.jpg",     emoji: "⚪" },
  { id: 8, name: "Guia Retrátil 5m",                category: "acessorio", price: 79.90,                                        image: "images/produtos/guia-retratil.jpg",        emoji: "🦮" },
  { id: 9, name: "Cama Confort Média",              category: "acessorio", price: 129.90, oldPrice: 149.90, badge: "Oferta",    image: "images/produtos/cama-confort.jpg",         emoji: "🛏️" }
];

const CART_KEY = "pokepet_cart";
const MAX_QTY = 10;

const formatBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const Store = {
  findProduct(id) {
    return PRODUCTS.find((p) => p.id === Number(id));
  },

  // Carrinho guardado como [{ id, qty }]
  getCart() {
    try {
      const data = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(data) ? data : [];
    } catch {
      return []; // localStorage indisponível ou dado corrompido
    }
  },

  saveCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* ignora: o carrinho continua funcionando só na memória da página */
    }
    window.dispatchEvent(new Event("cart:change"));
  },

  add(id) {
    const cart = this.getCart();
    const item = cart.find((i) => i.id === Number(id));
    if (item) {
      item.qty = Math.min(item.qty + 1, MAX_QTY);
    } else {
      cart.push({ id: Number(id), qty: 1 });
    }
    this.saveCart(cart);
  },

  setQty(id, qty) {
    if (qty <= 0) return this.remove(id);
    const cart = this.getCart().map((i) =>
      i.id === Number(id) ? { ...i, qty: Math.min(qty, MAX_QTY) } : i
    );
    this.saveCart(cart);
  },

  remove(id) {
    this.saveCart(this.getCart().filter((i) => i.id !== Number(id)));
  },

  clear() {
    this.saveCart([]);
  },

  // Itens com dados do produto, quantidade e subtotal
  detailed() {
    return this.getCart()
      .map((item) => {
        const product = this.findProduct(item.id);
        if (!product) return null;
        return { ...product, qty: item.qty, subtotal: product.price * item.qty };
      })
      .filter(Boolean);
  },

  count() {
    return this.getCart().reduce((sum, i) => sum + i.qty, 0);
  },

  subtotal() {
    return this.detailed().reduce((sum, i) => sum + i.subtotal, 0);
  }
};