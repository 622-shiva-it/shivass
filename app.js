const products = [
  { id: "forma-vase", name: "Forma Ceramic Vase", category: "objects", categoryLabel: "OBJECTS · HANDMADE", detail: "Sand · Medium", price: 68, art: "image-vase" },
  { id: "sol-lamp", name: "Sol Table Lamp", category: "lighting", categoryLabel: "LIGHTING · NATURAL MATERIALS", detail: "Oat · One size", price: 124, art: "image-lamp" },
  { id: "sunday-throw", name: "Sunday Woven Throw", category: "textiles", categoryLabel: "TEXTILES · ORGANIC COTTON", detail: "Moss stripe · One size", price: 96, art: "image-throw" },
  { id: "terra-bowl", name: "Terra Serving Bowl", category: "objects", categoryLabel: "OBJECTS · HANDMADE", detail: "Chalk · One size", price: 42, art: "image-bowl" },
  { id: "dune-candle", name: "Dune Candle Holder", category: "objects", categoryLabel: "OBJECTS · HAND-FINISHED", detail: "Warm clay · Set of 2", price: 38, art: "image-candle" },
  { id: "arc-lamp", name: "Arc Reading Light", category: "lighting", categoryLabel: "LIGHTING · THOUGHTFULLY MADE", detail: "Olive · One size", price: 156, art: "image-arc" },
  { id: "hearth-check-shirt", name: "Hearth Check Shirt", category: "apparel", categoryLabel: "APPAREL · ORGANIC COTTON", detail: "Rust check · Relaxed fit", price: 84, art: "image-shirt-rust" },
  { id: "meadow-check-shirt", name: "Meadow Check Shirt", category: "apparel", categoryLabel: "APPAREL · ORGANIC COTTON", detail: "Moss check · Relaxed fit", price: 84, art: "image-shirt-moss" },
  { id: "harbor-check-shirt", name: "Harbor Check Shirt", category: "apparel", categoryLabel: "APPAREL · ORGANIC COTTON", detail: "Indigo check · Relaxed fit", price: 88, art: "image-shirt-blue" }
];

const storageKey = "form-and-field-cart";
const shippingThreshold = 150;
const shippingCost = 8.95;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const productById = new Map(products.map((product) => [product.id, product]));
const rawCart = localStorage.getItem(storageKey);
let cart = rawCart === null ? {} : JSON.parse(rawCart);

if (cart === null || typeof cart !== "object" || Array.isArray(cart)) {
  throw new Error("Saved shopping bag data must be an object of product quantities.");
}

for (const [id, quantity] of Object.entries(cart)) {
  if (!productById.has(id) || !Number.isInteger(quantity) || quantity < 1) {
    throw new Error(`Invalid saved shopping bag item: ${id}`);
  }
}

function saveCart() {
  localStorage.setItem(storageKey, JSON.stringify(cart));
}

function itemCount() {
  return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}

function updateBagBadges() {
  document.querySelectorAll(".bag-count").forEach((badge) => {
    badge.textContent = String(itemCount());
  });
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderProductGrid(filter = "all") {
  const grid = document.querySelector("#product-grid");
  if (!grid) return;

  const visibleProducts = products.filter((product) => filter === "all" || product.category === filter);
  grid.replaceChildren();

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "store-product-card";
    card.dataset.productId = product.id;

    const visual = document.createElement("div");
    visual.className = `store-product-visual ${product.art}`;
    visual.setAttribute("role", "img");
    visual.setAttribute("aria-label", product.name);
    const art = document.createElement("div");
    art.className = `product-image ${product.art}`;
    visual.append(art);
    card.append(visual);

    const info = document.createElement("div");
    info.className = "store-product-info";
    info.append(
      createTextElement("p", "product-category", product.categoryLabel),
      createTextElement("h3", "store-product-name", product.name),
      createTextElement("p", "product-detail", product.detail)
    );

    const footer = document.createElement("div");
    footer.className = "store-product-footer";
    footer.append(createTextElement("span", "store-product-price", money.format(product.price)));
    const button = createTextElement("button", "add-button", "Add to bag");
    button.type = "button";
    button.dataset.action = "add";
    button.dataset.productId = product.id;
    footer.append(button);
    info.append(footer);
    card.append(info);
    grid.append(card);
  });

  const count = document.querySelector("#product-count");
  if (count) count.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "piece" : "pieces"}`;
}

function renderCart() {
  const container = document.querySelector("#cart-products");
  if (!container) return;

  const entries = Object.entries(cart);
  const empty = document.querySelector("#empty-cart");
  const heading = document.querySelector("#items-heading");
  const shippingNote = document.querySelector("#shipping-note");
  const checkoutButton = document.querySelector("#checkout-button");
  const subtotal = entries.reduce((sum, [id, quantity]) => sum + productById.get(id).price * quantity, 0);
  const shipping = subtotal === 0 ? 0 : subtotal >= shippingThreshold ? 0 : shippingCost;

  container.replaceChildren();
  entries.forEach(([id, quantity]) => {
    const product = productById.get(id);
    const article = document.createElement("article");
    article.className = "cart-item";
    article.dataset.productId = id;

    const image = document.createElement("div");
    image.className = `product-image ${product.art}`;
    image.setAttribute("role", "img");
    image.setAttribute("aria-label", product.name);

    const info = document.createElement("div");
    info.className = "product-info";
    info.append(
      createTextElement("p", "product-category", product.categoryLabel),
      createTextElement("h2", "", product.name),
      createTextElement("p", "product-detail", product.detail)
    );
    const removeButton = createTextElement("button", "remove-link", "Remove");
    removeButton.type = "button";
    removeButton.dataset.action = "remove";
    removeButton.dataset.productId = id;
    info.append(removeButton);

    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";
    quantityControl.setAttribute("aria-label", `Quantity: ${quantity}`);
    const decrease = createTextElement("button", "", "−");
    decrease.type = "button";
    decrease.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    decrease.dataset.action = "decrease";
    decrease.dataset.productId = id;
    const amount = createTextElement("span", "", String(quantity));
    const increase = createTextElement("button", "", "+");
    increase.type = "button";
    increase.setAttribute("aria-label", `Increase ${product.name} quantity`);
    increase.dataset.action = "increase";
    increase.dataset.productId = id;
    quantityControl.append(decrease, amount, increase);

    const price = createTextElement("p", "item-price", money.format(product.price * quantity));
    article.append(image, info, quantityControl, price);
    container.append(article);
  });

  const count = itemCount();
  const totalLabel = document.querySelector("#bag-item-total");
  if (totalLabel) totalLabel.textContent = ` (${count})`;
  document.querySelector("#cart-subtotal").textContent = money.format(subtotal);
  document.querySelector("#cart-shipping").textContent = subtotal === 0 ? "—" : shipping === 0 ? "Complimentary" : money.format(shipping);
  const total = document.querySelector("#cart-total");
  total.replaceChildren(document.createTextNode(`${money.format(subtotal + shipping)} `), createTextElement("small", "", "USD"));
  empty.hidden = count !== 0;
  heading.hidden = count === 0;
  shippingNote.hidden = count === 0;
  checkoutButton.disabled = count === 0;

  if (count > 0) {
    const message = document.querySelector("#shipping-message");
    const detail = document.querySelector("#shipping-detail");
    if (shipping === 0) {
      message.textContent = "You’ve unlocked complimentary shipping.";
      detail.textContent = "Thoughtful things, delivered on us.";
    } else {
      message.textContent = `Add ${money.format(shippingThreshold - subtotal)} more for complimentary shipping.`;
      detail.textContent = "Thoughtful things, delivered to your door.";
    }
  }

  updateBagBadges();
}

function addToCart(id) {
  if (!productById.has(id)) throw new Error(`Unknown product: ${id}`);
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateBagBadges();
  renderCart();
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (button) {
    const { action, productId } = button.dataset;
    if (action === "add") {
      addToCart(productId);
      button.textContent = "Added ✓";
      button.classList.add("is-added");
      window.setTimeout(() => {
        button.textContent = "Add to bag";
        button.classList.remove("is-added");
      }, 1200);
    } else if (action === "remove") {
      delete cart[productId];
      saveCart();
      renderCart();
    } else if (action === "increase") {
      addToCart(productId);
    } else if (action === "decrease") {
      if (cart[productId] <= 1) delete cart[productId];
      else cart[productId] -= 1;
      saveCart();
      renderCart();
    }
    return;
  }

  const filterButton = event.target.closest("button[data-filter]");
  if (filterButton) {
    document.querySelectorAll(".filter-chip").forEach((chip) => {
      const selected = chip === filterButton;
      chip.classList.toggle("is-selected", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    renderProductGrid(filterButton.dataset.filter);
  }
});

renderProductGrid();
renderCart();
updateBagBadges();
