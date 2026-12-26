
const app = document.getElementById("app");

const defaultProducts = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    price: 1499,
    rating: 4.5,
    description: "Enjoy high-quality wireless sound.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
  },
  {
    id: 2,
    name: "Smart Watch",
    category: "Electronics",
    price: 2499,
    rating: 4.4,
    description: "A stylish watch for everyday use.",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600"
  },
  {
    id: 3,
    name: "Travel Backpack",
    category: "Accessories",
    price: 999,
    rating: 4.6,
    description: "A comfortable backpack for travel.",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600"
  },
  {
    id: 4,
    name: "Digital Camera",
    category: "Electronics",
    price: 12999,
    rating: 4.8,
    description: "Capture your favourite memories.",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600"
  },
  {
    id: 5,
    name: "Sunglasses",
    category: "Accessories",
    price: 699,
    rating: 4.3,
    description: "Classic sunglasses for everyday style.",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600"
  },
  {
    id: 6,
    name: "Coffee Mug",
    category: "Home",
    price: 299,
    rating: 4.7,
    description: "Enjoy your favourite coffee.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600"
  }
];

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

let products = loadData("shopProducts", defaultProducts);
let cart = loadData("shopCart", {});

const money = n =>
  "₹" + Number(n).toLocaleString("en-IN");

function saveData() {
  localStorage.setItem("shopProducts", JSON.stringify(products));
  localStorage.setItem("shopCart", JSON.stringify(cart));
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function notify(message) {
  const toast = document.getElementById("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

function updateCart() {
  const count = Object.values(cart)
    .reduce((sum, qty) => sum + qty, 0);

  const element = document.getElementById("cartCount");

  if (element) {
    element.textContent = count;
  }

  saveData();
}

// PRODUCT CATALOGUE

function renderShop() {
  app.innerHTML = `
    <section class="hero">
      <div class="hero-inner">
        <div>
          <div class="eyebrow">
            THOUGHTFULLY SELECTED ESSENTIALS
          </div>

          <h1>Find your everyday favourites.</h1>

          <p>
            Explore our collection of useful products
            and discover your favourites.
          </p>
        </div>

        <div class="hero-icon">🛍️</div>
      </div>
    </section>

    <section class="content">

      <div class="section-head">
        <div>
          <h2>Product Catalogue</h2>
          <p id="resultCount"></p>
        </div>

        <button class="secondary" id="addToggle">
          + Add Product
        </button>
      </div>

      <div id="addArea"></div>

      <div class="tools">

        <input
          type="text"
          id="search"
          placeholder="Search products..."
        >

        <select id="category"></select>

        <select id="sort">
          <option value="featured">Featured</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>

      </div>

      <div class="grid" id="productGrid"></div>

    </section>
  `;

  createCategories();

  document.getElementById("addToggle")
    .onclick = showAddForm;

  document.getElementById("search")
    .addEventListener("input", loadProducts);

  document.getElementById("category")
    .addEventListener("change", loadProducts);

  document.getElementById("sort")
    .addEventListener("change", loadProducts);

  loadProducts();
}

function createCategories() {
  const category = document.getElementById("category");

  const categories = [
    "All",
    ...new Set(products.map(p => p.category))
  ];

  category.innerHTML = categories
    .map(c => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`)
    .join("");
}

function loadProducts() {
  const search = document.getElementById("search")
    .value.toLowerCase();

  const category = document.getElementById("category").value;

  const sort = document.getElementById("sort").value;

  let filtered = products.filter(p =>
    (category === "All" || p.category === category) &&
    (p.name + " " + p.description)
      .toLowerCase()
      .includes(search)
  );

  if (sort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }

  if (sort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  if (sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  document.getElementById("resultCount")
    .textContent = `Showing ${filtered.length} products`;

  const grid = document.getElementById("productGrid");

  grid.innerHTML = filtered.length
    ? filtered.map(p => `
      <article class="product">

        <img
          src="${escapeHTML(p.image)}"
          alt="${escapeHTML(p.name)}"
          style="width:100%;height:200px;object-fit:cover"
          onerror="this.alt='Image unavailable';this.style.display='none'"
        >

        <div class="product-body">

          <div class="category">
            ${escapeHTML(p.category)}
          </div>

          <h3>${escapeHTML(p.name)}</h3>

          <p>${escapeHTML(p.description)}</p>

          <div class="product-bottom">

            <div>
              <div class="price">${money(p.price)}</div>
              <div class="rating">★ ${Number(p.rating).toFixed(1)}</div>
            </div>

            <button class="primary" data-add="${p.id}">
              Add to Cart
            </button>

          </div>

        </div>

      </article>
    `).join("")
    : `<div class="empty">No products found.</div>`;

  grid.querySelectorAll("[data-add]").forEach(button => {
    button.onclick = () =>
      addToCart(Number(button.dataset.add));
  });
}

// SHOPPING CART

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;

  updateCart();

  notify("Product added to cart!");
}

function renderCart() {
  const items = Object.entries(cart)
    .map(([id, qty]) => ({
      product: products.find(p => p.id === Number(id)),
      qty
    }))
    .filter(item => item.product);

  const total = items.reduce(
    (sum, item) =>
      sum + item.product.price * item.qty,
    0
  );

  app.innerHTML = `
    <section class="content">

      <h2>Your Shopping Cart</h2>

      <div class="panel">

        ${
          items.length
            ? items.map(item => `
              <div class="cart-row">

                <div>
                  <strong>${escapeHTML(item.product.name)}</strong>
                  <small>
                    ${money(item.product.price)} × ${item.qty}
                  </small>
                </div>

                <button class="danger"
                  data-remove="${item.product.id}">
                  Remove
                </button>

              </div>
            `).join("")
            : `<p>Your cart is empty.</p>`
        }

        <h3>Total: ${money(total)}</h3>

        <button class="primary" id="checkout">
          Place Demo Order
        </button>

      </div>

    </section>
  `;

  app.querySelectorAll("[data-remove]").forEach(button => {
    button.onclick = () => {
      delete cart[button.dataset.remove];
      updateCart();
      renderCart();
    };
  });

  const checkout = document.getElementById("checkout");

  if (checkout) {
    checkout.onclick = () => {
      cart = {};
      updateCart();
      renderCart();
      notify("Demo order placed!");
    };
  }
}

// ADD NEW PRODUCT

function showAddForm() {
  const area = document.getElementById("addArea");

  area.innerHTML = `
    <div class="panel">

      <h2>Add New Product</h2>

      <form id="productForm">

        <label>
          Product Name
          <input name="name" required>
        </label>

        <label>
          Category
          <input name="category" required>
        </label>

        <label>
          Price
          <input name="price" type="number" min="1" required>
        </label>

        <label>
          Image URL
          <input name="image" type="url" placeholder="https://..." required>
        </label>

        <label>
          Description
          <textarea name="description" required></textarea>
        </label>

        <button class="primary" type="submit">
          Save Product
        </button>

      </form>

    </div>
  `;

  document.getElementById("productForm")
    .onsubmit = event => {

      event.preventDefault();

      const data = Object.fromEntries(
        new FormData(event.target)
      );

      if (!data.image.startsWith("https://")) {
        notify("Please enter a valid HTTPS image URL.");
        return;
      }

      products.push({
        id: Math.max(0, ...products.map(p => p.id)) + 1,
        name: data.name.trim(),
        category: data.category.trim(),
        price: Number(data.price),
        image: data.image,
        description: data.description.trim(),
        rating: 0
      });

      saveData();

      area.innerHTML = "";

      createCategories();
      loadProducts();

      notify("Product added successfully!");
    };
}

// ABOUT PAGE

function renderAbout() {
  app.innerHTML = `
    <section class="content">

      <div class="panel">

        <h2>About ShopSphere</h2>

        <p>
          ShopSphere is an online product catalogue
          designed to make shopping simple and easy.
        </p>

        <h3>Technologies Used</h3>

        <ul>
          <li>HTML</li>
          <li>CSS</li>
          <li>JavaScript</li>
          <li>Local Storage</li>
        </ul>

        <h3>Features</h3>

        <ul>
          <li>Product catalogue</li>
          <li>Product images</li>
          <li>Search and filtering</li>
          <li>Shopping cart</li>
          <li>Add new products</li>
        </ul>

      </div>

    </section>
  `;
}

// NAVIGATION

function route() {
  const page = location.hash.replace("#", "");

  if (page === "cart") {
    renderCart();
  } else if (page === "about") {
    renderAbout();
  } else {
    renderShop();
  }
}

document.addEventListener("click", event => {
  const link = event.target.closest("[data-link]");

  if (link) {
    event.preventDefault();

    const href = link.getAttribute("href");

    if (href.includes("cart")) {
      location.hash = "cart";
    } else if (href.includes("about")) {
      location.hash = "about";
    } else {
      location.hash = "shop";
    }
  }
});

const cartButton = document.getElementById("cartButton");

if (cartButton) {
  cartButton.onclick = () => {
    location.hash = "cart";
  };
}

window.addEventListener("hashchange", route);

const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

route();
updateCart();
