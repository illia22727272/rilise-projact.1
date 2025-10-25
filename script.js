// ====== Контейнери ======
const cardsContainer = document.getElementById("cards");
const cardTemplate = document.getElementById("card-template").content;

const cartBtn = document.getElementById("btn-cart");
const cartModal = document.getElementById("cart-modal");
const closeCartBtn = document.getElementById("close-cart");
const cartList = document.getElementById("cart-list");
const orderBtn = document.getElementById("btn-order");

const orderModal = document.getElementById("order-modal");
const closeOrderBtn = document.getElementById("close-order");
const orderForm = document.getElementById("order-form");

const cartCount = document.getElementById("cart-count");

// ====== Локальне зберігання кошика ======
function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function updateCartCount() {
  const cart = getCart();
  cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart(cart);
  updateCartCount();
  renderCart();
}

// ====== Завантаження даних з product.json ======
async function fetchProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error("Не вдалося завантажити товари");
    const data = await response.json();
    const products = data.products; // ⚠ Тут беремо властивість products
    renderProducts(products);
  } catch (error) {
    console.error(error);
    cardsContainer.innerHTML = "<p>Не вдалося завантажити товари.</p>";
  }
}

// ====== Відображення карток товарів ======
function renderProducts(products) {
  cardsContainer.innerHTML = "";
  products.forEach((product) => {
    const clone = cardTemplate.cloneNode(true);

    clone.querySelector(".card__img").src = product.image; // ⚠ image
    clone.querySelector(".card__img").alt = product.title;
    clone.querySelector(".card__title").textContent = product.title;
    clone.querySelector(".card__desc").textContent = product.description; // ⚠ description
    clone.querySelector(".card__price").textContent = product.price + " ₴";

    const btn = clone.querySelector(".card__btn");
    btn.addEventListener("click", () => {
      addToCart(product);
      btn.classList.add("added");
      btn.textContent = "Додано";
      btn.disabled = true;
      setTimeout(() => {
        btn.classList.remove("added");
        btn.textContent = "Купити";
        btn.disabled = false;
      }, 2000);
    });

    cardsContainer.appendChild(clone);
  });
}

// ====== Відображення кошика ======
function renderCart() {
  const cart = getCart();
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = "<li>Кошик порожній</li>";
    return;
  }

  let totalSum = 0;

  cart.forEach((item) => {
    totalSum += item.price * item.qty;

    const li = document.createElement("li");
    li.className = "cart-item";

    li.innerHTML = `
      <div class="item-info">
        <span class="item-title">${item.title}</span>
        <span class="item-price">${item.price} ₴</span>
      </div>
      <div class="item-controls">
        <button class="qty-btn" data-action="decrease">-</button>
        <span class="qty">${item.qty}</span>
        <button class="qty-btn" data-action="increase">+</button>
        <button class="remove-btn">×</button>
      </div>
    `;

    li.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.action === "increase") item.qty++;
        if (btn.dataset.action === "decrease")
          item.qty = Math.max(1, item.qty - 1);
        saveCart(cart);
        updateCartCount();
        renderCart();
      });
    });

    li.querySelector(".remove-btn").addEventListener("click", () => {
      const index = cart.findIndex((i) => i.id === item.id);
      cart.splice(index, 1);
      saveCart(cart);
      updateCartCount();
      renderCart();
    });

    cartList.appendChild(li);
  });

  // Підрахунок загальної суми
  let totalEl = document.getElementById("cart-total-sum");
  if (!totalEl) {
    totalEl = document.createElement("p");
    totalEl.id = "cart-total-sum";
    cartList.parentElement.appendChild(totalEl);
  }
  totalEl.textContent = "Сума: " + totalSum + " ₴";
}

// ====== Відкриття/закриття кошика ======
cartBtn.addEventListener("click", () => {
  renderCart();
  cartModal.classList.remove("hidden");
});

closeCartBtn.addEventListener("click", () => {
  cartModal.classList.add("hidden");
});

// ====== Відкриття/закриття модалки оформлення ======
orderBtn.addEventListener("click", () => {
  cartModal.classList.add("hidden");
  orderModal.classList.remove("hidden");
});

closeOrderBtn.addEventListener("click", () => {
  orderModal.classList.add("hidden");
});

// ====== Обробка форми оформлення ======
orderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  alert("✅ Замовлення оформлено! Дякуємо за покупку 😊");
  localStorage.removeItem("cart");
  updateCartCount();
  renderCart();
  orderModal.classList.add("hidden");
  orderForm.reset();
});

// ====== Ініціалізація ======
window.addEventListener("DOMContentLoaded", () => {
  fetchProducts();
  updateCartCount();
});
