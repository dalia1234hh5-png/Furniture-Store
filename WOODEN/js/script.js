// 1. سلايدر المنتجات (.products-grid)
const grid = document.querySelector(".products-grid");
if (grid) {
  function rotateCards() {
    const card = grid.querySelector(".product-card");
    if (!card) return;
    const step = card.offsetWidth + 25;

    grid.style.transition = "transform 0.35s ease-in-out";
    grid.style.transform = "translateX(-" + step + "px)";

    setTimeout(function () {
      grid.style.transition = "none";
      grid.appendChild(grid.firstElementChild);
      grid.style.transform = "translateX(0)";
    }, 350);
  }

  let loopInterval = setInterval(rotateCards, 1400);
  grid.addEventListener("mouseenter", function () { clearInterval(loopInterval); });
  grid.addEventListener("mouseleave", function () { loopInterval = setInterval(rotateCards, 1400); });
}

// 2. سلايدر القسم الثاني (.xx)
const xx = document.querySelector(".xx");
if (xx) {
  function rotateXb() {
    const xbItem = xx.querySelector(".xb");
    if (!xbItem) return;
    const step = xbItem.offsetWidth + 25;

    xx.style.transition = "transform 0.35s ease-in-out";
    xx.style.transform = "translateX(-" + step + "px)";

    setTimeout(function () {
      xx.style.transition = "none";
      xx.appendChild(xx.firstElementChild);
      xx.style.transform = "translateX(0)";
    }, 350);
  }

  let xbInterval = setInterval(rotateXb, 1400);
  xx.addEventListener("mouseenter", function () { clearInterval(xbInterval); });
  xx.addEventListener("mouseleave", function () { xbInterval = setInterval(rotateXb, 1400); });
}

// 4. سلة التسوق (إضافة، تعديل كمية، حذف، مجموع كلي، وإتمام شراء)
document.addEventListener("DOMContentLoaded", function () {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  document.body.insertAdjacentHTML("beforeend", `
    <button id="cartBtn" class="floating-cart-btn">🛒 <span id="cartCount">0</span></button>
    <div id="cartBackdrop" class="cart-backdrop"></div>
    <aside id="cartDrawer" class="cart-drawer">
      <div class="cart-header">
        <h3>Cart</h3>
        <button id="closeCart">&times;</button>
      </div>
      <div id="cartItems" class="cart-items"></div>
      <div class="cart-footer">
        <div class="cart-total">
          <span>Total:</span>
          <strong id="cartTotal">$0</strong>
        </div>
        <button id="checkoutBtn" class="checkout-btn">Checkout</button>
      </div>
    </aside>
  `);

  const drawer = document.getElementById("cartDrawer");
  const backdrop = document.getElementById("cartBackdrop");
  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  function toggleCart(open) {
    drawer.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
  }

  function showCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    let totalQty = 0;
    let totalPrice = 0;
    let html = "";

    for (let i = 0; i < cart.length; i++) {
      const itemPrice = Number(cart[i].price) || 0;
      const itemQty = Number(cart[i].qty) || 1;
      totalQty += itemQty;
      totalPrice += itemPrice * itemQty;

      html += `
        <div class="cart-item">
          <img src="${cart[i].img}" alt="${cart[i].name}">
          <div>
            <h4>${cart[i].name}</h4>
            <p>$${itemPrice}</p>
            <button onclick="changeQty(${i}, -1)">-</button>
            <span>${itemQty}</span>
            <button onclick="changeQty(${i}, 1)">+</button>
            <button onclick="deleteItem(${i})">&times;</button>
          </div>
        </div>
      `;
    }

    document.getElementById("cartCount").textContent = totalQty;
    totalEl.textContent = "$" + totalPrice.toLocaleString();
    itemsEl.innerHTML = html || "<p>Empty</p>";
  }

  window.changeQty = function (i, d) {
    if (!cart[i]) return;
    cart[i].qty += d;
    if (cart[i].qty <= 0) cart.splice(i, 1);
    showCart();
  };

  window.deleteItem = function (i) {
    cart.splice(i, 1);
    showCart();
  };

  checkoutBtn.addEventListener("click", function () {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }
    const finalTotal = totalEl.textContent;
    alert("Order placed! Total: " + finalTotal);
    cart = [];
    showCart();
    toggleCart(false);
  });

  const btns = document.querySelectorAll(".add-to-cart-btn");
  for (let i = 0; i < btns.length; i++) {
    btns[i].addEventListener("click", function () {
      const card = btns[i].closest(".product-card");
      if (!card) return;

      const name = card.querySelector("h3").textContent.trim();
      const price = Number(card.querySelector("p").textContent.replace(/[^0-9.]/g, ""));
      const img = card.querySelector("img").getAttribute("src");

      let found = -1;
      for (let j = 0; j < cart.length; j++) {
        if (cart[j].name === name) { found = j; break; }
      }

      if (found !== -1) cart[found].qty += 1;
      else cart.push({ name: name, price: price, img: img, qty: 1 });

      showCart();
      toggleCart(true);
    });
  }

  document.getElementById("cartBtn").addEventListener("click", function () { toggleCart(true); });
  document.getElementById("closeCart").addEventListener("click", function () { toggleCart(false); });
  backdrop.addEventListener("click", function () { toggleCart(false); });
  showCart();
});


/* =========================================================
   5. نافذة تفاصيل المنتج عند الضغط على البطاقة
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    <div id="detailsBackdrop" class="details-backdrop">
      <div class="details-box">
        <button id="closeDetails" class="details-close">&times;</button>
        <img id="detailsImg" src="" alt="">
        <div class="details-info">
          <h2 id="detailsTitle"></h2>
          <p id="detailsPrice" class="details-price"></p>
          <p id="detailsDesc" class="details-desc"></p>
          <button id="detailsAddBtn" class="add-to-cart-btn">Add to Cart</button>
        </div>
      </div>
    </div>
    `
  );

  const backdrop = document.getElementById("detailsBackdrop");
  const closeBtn = document.getElementById("closeDetails");
  const imgEl = document.getElementById("detailsImg");
  const titleEl = document.getElementById("detailsTitle");
  const priceEl = document.getElementById("detailsPrice");
  const descEl = document.getElementById("detailsDesc");
  const addBtn = document.getElementById("detailsAddBtn");

  let selectedCard = null;

  function openDetails(card) {
    selectedCard = card;

    const title = card.querySelector("h3").textContent.trim();
    const price = card.querySelector("p").textContent.trim();
    const img = card.querySelector("img").getAttribute("src");
    const desc =
      card.getAttribute("data-desc") ||
      "Thoughtfully crafted piece designed for warm, calm, and everyday spaces.";

    imgEl.src = img;
    imgEl.alt = title;
    titleEl.textContent = title;
    priceEl.textContent = price;
    descEl.textContent = desc;

    backdrop.classList.add("open");
  }

  function closeDetails() {
    backdrop.classList.remove("open");
  }

  const cards = document.querySelectorAll(".product-card");
  for (let i = 0; i < cards.length; i++) {
    const img = cards[i].querySelector("img");
    const title = cards[i].querySelector("h3");

    if (img) {
      img.style.cursor = "pointer";
      img.addEventListener("click", function () {
        openDetails(cards[i]);
      });
    }

    if (title) {
      title.style.cursor = "pointer";
      title.addEventListener("click", function () {
        openDetails(cards[i]);
      });
    }
  }

  addBtn.addEventListener("click", function () {
    if (!selectedCard) return;
    const cardAddBtn = selectedCard.querySelector(".add-to-cart-btn");
    if (cardAddBtn) {
      cardAddBtn.click();
    }
    closeDetails();
  });

  closeBtn.addEventListener("click", closeDetails);
  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) {
      closeDetails();
    }
  });
});