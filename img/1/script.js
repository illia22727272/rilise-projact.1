// Отримуємо контейнер і template
const cardsContainer = document.getElementById("cards");
const template = document.getElementById("card-template");

// Функція для створення картки з template
function createCard(product) {
  const clone = template.content.cloneNode(true);

  clone.querySelector(".card__img").src =
    product.image || "img/placeholder.png";
  clone.querySelector(".card__img").alt = product.title || "Товар";
  clone.querySelector(".card__title").textContent = product.title;
  clone.querySelector(".card__desc").textContent = product.description;
  clone.querySelector(".card__price").textContent = product.price + " грн";

  // Додати обробник на кнопку Buy
  clone.querySelector(".card__btn").addEventListener("click", () => {
    addToCart(product);
  });

  return clone;
}

// Функція завантаження продуктів
function loadProducts() {
  fetch("products.json")
    .then((res) => res.json())
    .then((products) => {
      cardsContainer.innerHTML = "";
      products.forEach((product) => {
        const card = createCard(product);
        cardsContainer.appendChild(card);
      });
    })
    .catch((err) => {
      console.error(err);
      cardsContainer.textContent = "Не вдалося завантажити товари.";
    });
}

window.addEventListener("DOMContentLoaded", loadProducts);

function addToCart(product) {
  // знайти кнопку, яка викликала подію
  const btn = event.target;
  btn.classList.add("clicked");

  // тут можна додати логіку для кошика
  console.log(`${product.title} додано в кошик`);

  // повернути кнопку у звичайний стан
  setTimeout(() => btn.classList.remove("clicked"), 1500);
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

// Зберігаємо масив у localStorage
function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Оновлюємо лічильник у хедері
function updateCartCount() {
  const cart = getCart();
  cartCount.textContent = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
}

// Відображення кошика
function renderCart() {
  const cart = getCart();
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = "<li>Кошик порожній</li>";
    return;
  }

  let total = 0;

  cart.forEach((item) => {
    total += item.price * (item.qty || 1);

    const li = document.createElement("li");
    li.className = "cart-item";
    li.dataset.id = item.id;

    li.innerHTML = `
      <span>${item.title}</span>
      <div class="cart-controls">
        <button class="minus">-</button>
        <span class="qty">${item.qty}</span>
        <button class="plus">+</button>
        <span class="price">${item.price} ₴</span>
        <button class="remove">×</button>
      </div>
    `;

    // Події на кнопки плюс, мінус, видалити
    li.querySelector(".plus").addEventListener("click", () => {
      item.qty += 1;
      saveCart(cart);
      renderCart();
      updateCartCount();
    });

    li.querySelector(".minus").addEventListener("click", () => {
      item.qty = Math.max(item.qty - 1, 1);
      saveCart(cart);
      renderCart();
      updateCartCount();
    });

    li.querySelector(".remove").addEventListener("click", () => {
      const idx = cart.findIndex((i) => i.id === item.id);
      if (idx !== -1) cart.splice(idx, 1);
      saveCart(cart);
      renderCart();
      updateCartCount();
    });

    cartList.appendChild(li);
  });

  // Додаємо загальну суму в кінець списку
  const totalLi = document.createElement("li");
  totalLi.style.fontWeight = "bold";
  totalLi.style.marginTop = "10px";
  totalLi.textContent = "Загальна сума: " + total.toFixed(2) + " ₴";
  cartList.appendChild(totalLi);
}
// Відкриття та закриття модалки
cartBtn.onclick = () => {
  renderCart();
  cartModal.classList.remove("hidden");
};
closeCart.onclick = () => cartModal.classList.add("hidden");

document.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.classList.add("clicked");
    setTimeout(() => btn.classList.remove("clicked"), 1500);
  });
});
