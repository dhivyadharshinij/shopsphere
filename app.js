const app = document.getElementById("app");
const cart = new Map();
let allProducts = [];
let toastTimer;
document.getElementById("year").textContent = new Date().getFullYear();

const money = n => "₹" + Number(n).toLocaleString("en-IN", {maximumFractionDigits:0});
function notify(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200)}
function updateCart(){document.getElementById("cartCount").textContent=[...cart.values()].reduce((a,b)=>a+b.qty,0)}
async function api(path, options={}){const r=await fetch(path,{headers:{"Content-Type":"application/json"},...options});const data=await r.json();if(!r.ok)throw new Error(data.error||"Something went wrong");return data}
function route(){const path=location.pathname;document.querySelectorAll("[data-link]").forEach(a=>a.classList.toggle("active",a.getAttribute("href")===path));if(path==="/about")renderAbout();else if(path==="/cart")renderCart();else renderShop()}
document.addEventListener("click",e=>{const a=e.target.closest("[data-link]");if(a){e.preventDefault();history.pushState({}, "",a.href);route()}});
window.addEventListener("popstate",route);
document.getElementById("cartButton").addEventListener("click",()=>{history.pushState({}, "", "/cart");route()});

async function renderShop(){
 app.innerHTML=`<section class="hero"><div class="hero-inner"><div><div class="eyebrow">Thoughtfully selected essentials</div><h1>Find your everyday favourites.</h1><p>Explore a curated collection of useful products. Search, filter and sort the catalogue, then add your favourites to the cart.</p></div><div class="hero-icon" aria-hidden="true">🛍️</div></div></section>
 <section class="content"><div class="section-head"><div><h2>Product catalogue</h2><p id="resultCount">Loading products…</p></div><button class="secondary" id="addToggle">＋ Add product</button></div>
 <div id="addArea"></div><div class="tools"><input id="search" placeholder="Search products…" aria-label="Search products"><select id="category" aria-label="Filter category"><option>All</option></select><select id="sort" aria-label="Sort products"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></div><div class="grid" id="productGrid"><div class="loading">Loading catalogue…</div></div></section>`;
 const categories=await api("/api/categories");document.getElementById("category").innerHTML=categories.map(c=>`<option>${escapeHtml(c)}</option>`).join("");
 document.getElementById("addToggle").onclick=()=>showAddForm();
 ["search","category","sort"].forEach(id=>document.getElementById(id).addEventListener(id==="search"?"input":"change",loadProducts));
 await loadProducts();
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function loadProducts(){
 const q=new URLSearchParams({search:document.getElementById("search").value,category:document.getElementById("category").value,sort:document.getElementById("sort").value});
 try{allProducts=await api("/api/products?"+q);document.getElementById("resultCount").textContent=`Showing ${allProducts.length} product${allProducts.length===1?"":"s"}`;const grid=document.getElementById("productGrid");
 grid.innerHTML=allProducts.length?allProducts.map(p=>`<article class="product"><div class="product-art" aria-hidden="true">${escapeHtml(p.emoji)}</div><div class="product-body"><div class="category">${escapeHtml(p.category)}</div><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p><div class="product-bottom"><div><div class="price">${money(p.price)}</div><div class="rating">★ ${Number(p.rating).toFixed(1)}</div></div><button class="primary" data-add="${p.id}">Add to cart</button></div></div></article>`).join(""):`<div class="empty">No products found. Try another search.</div>`;
 grid.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(Number(b.dataset.add)));
 }catch(err){document.getElementById("productGrid").innerHTML=`<div class="empty">${escapeHtml(err.message)}. Please refresh the page.</div>`}
}
function addToCart(id){const p=allProducts.find(x=>x.id===id);if(!p)return;const old=cart.get(id);cart.set(id,{product:p,qty:(old?.qty||0)+1});updateCart();notify("Added to cart")}
function showAddForm(){const area=document.getElementById("addArea");area.innerHTML=`<div class="panel" style="margin-bottom:20px"><h2>Add a catalogue product</h2><form class="form" id="productForm"><label>Product name<input name="name" required maxlength="80" placeholder="e.g. Canvas Tote Bag"></label><label>Category<input name="category" required maxlength="40" placeholder="e.g. Accessories"></label><label>Price (₹)<input name="price" required type="number" min="0" step="1"></label><label>Emoji icon<input name="emoji" maxlength="4" value="🛍️"></label><label class="wide">Description<textarea name="description" required maxlength="220"></textarea></label><div class="form-actions"><button type="submit" class="primary">Save product</button></div></form></div>`;
 document.getElementById("productForm").onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));try{await api("/api/products",{method:"POST",body:JSON.stringify(data)});notify("Product saved");area.innerHTML="";await loadProducts()}catch(err){notify(err.message)}}
}
function renderAbout(){app.innerHTML=`<section class="content"><div class="panel"><div class="eyebrow">About the project</div><h2>ShopSphere — Full-Stack Product Catalogue</h2><p class="about-copy">ShopSphere is a responsive e-commerce catalogue demonstration built with a Flask REST API, SQLite database and a modular browser-based frontend. Visitors can browse products, search, filter by category, sort by price or rating, add products to a shopping cart and add new products to the catalogue.</p><h3>Technology stack</h3><ul><li>Frontend: HTML5, CSS3 and JavaScript</li><li>Client-side navigation: History API</li><li>Backend: Python Flask REST API</li><li>Database: SQLite</li><li>Deployment: Render (Python web service)</li></ul><h3>Key features</h3><ul><li>Responsive layout for mobile, tablet and desktop</li><li>Product search, category filtering and sorting</li><li>Cart with quantity and total calculation</li><li>Create and delete-ready REST API structure</li><li>Health-check endpoint at <code>/api/health</code></li></ul></div></section>`}
function renderCart(){const items=[...cart.values()];const total=items.reduce((s,x)=>s+x.product.price*x.qty,0);app.innerHTML=`<section class="content"><div class="section-head"><div><h2>Your shopping cart</h2><p>${items.reduce((s,x)=>s+x.qty,0)} item(s)</p></div><a href="/" data-link class="secondary" style="padding:10px 14px;border-radius:9px">Continue shopping</a></div><div class="panel">${items.length?items.map(x=>`<div class="cart-row"><div><strong>${escapeHtml(x.product.name)}</strong><small>${money(x.product.price)} × ${x.qty}</small></div><div><strong>${money(x.product.price*x.qty)}</strong> <button class="danger" data-remove="${x.product.id}">Remove</button></div></div>`).join("")+`<div class="cart-total"><span>Total</span><span>${money(total)}</span></div><button class="primary" id="checkout">Place demo order</button>`:`<div class="empty">Your cart is empty. Add a product to get started.</div>`}</div></section>`;
 app.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart.delete(Number(b.dataset.remove));updateCart();renderCart()});const checkout=document.getElementById("checkout");if(checkout)checkout.onclick=()=>{cart.clear();updateCart();notify("Demo order placed — no payment was collected");renderCart()}
}
route();
