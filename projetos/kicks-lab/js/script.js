const sneakerGrid = document.getElementById("sneakerGrid");
const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const btnResetFilters = document.getElementById("btnResetFilters");
const btnFavFilter = document.getElementById("btnFavFilter");
const resultCount = document.getElementById("resultCount");
const totalSneakersEl = document.getElementById("totalSneakers");
const totalCategoriesEl = document.getElementById("totalCategories");
const favCountEl = document.getElementById("favCount");
const cartCountEl = document.getElementById("cartCount");

const btnOpenCart = document.getElementById("btnOpenCart");
const btnCloseCart = document.getElementById("btnCloseCart");
const backdrop = document.getElementById("backdrop");
const cartDrawer = document.getElementById("cartDrawer");
const cartItemsEl = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const btnClearCart = document.getElementById("btnClearCart");
const btnCheckout = document.getElementById("btnCheckout");
const checkoutStatus = document.getElementById("checkoutStatus");

const CART_KEY = "kicks_lab_cart_v1";
const FAV_KEY = "kicks_lab_favs_v1";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

let sneakers = [];
let onlyFavorites = false;
let cart = readStorage(CART_KEY, []);
let favorites = readStorage(FAV_KEY, []);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error("Erro ao salvar no localStorage:", err);
  }
}

function updateBadges() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  if (cartCountEl) cartCountEl.textContent = totalQty;
  if (favCountEl) favCountEl.textContent = favorites.length;
}

function openCart() {
  if (!cartDrawer || !backdrop) return;
  checkoutStatus.textContent = "";
  cartDrawer.hidden = false;
  backdrop.hidden = false;
  requestAnimationFrame(() => {
    cartDrawer.classList.add("is-open");
    backdrop.classList.add("is-open");
  });
}

function closeCart() {
  if (!cartDrawer || !backdrop) return;
  cartDrawer.classList.remove("is-open");
  backdrop.classList.remove("is-open");
  setTimeout(() => {
    cartDrawer.hidden = true;
    backdrop.hidden = true;
  }, 200);
}

function renderCart() {
  if (!cartItemsEl || !cartSubtotalEl) return;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="empty-box">
        <p>Seu carrinho está vazio.</p>
        <span class="text-muted">Adicione algum tênis para testar o carrinho.</span>
      </div>
    `;
    cartSubtotalEl.textContent = brl.format(0);
    updateBadges();
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item, idx) => `
      <div class="cart-row">
        <img src="assets/${item.imagem}" alt="${item.modelo} ${item.cor}" />
        <div class="cart-row__info">
          <h3>${item.modelo}</h3>
          <p class="text-muted small">${item.cor} • Tam. ${item.tamanho}</p>
          <strong>${brl.format(item.preco)}</strong>
          <div class="stepper">
            <button type="button" data-step="dec" data-idx="${idx}" aria-label="Diminuir quantidade">−</button>
            <span>${item.qty}</span>
            <button type="button" data-step="inc" data-idx="${idx}" aria-label="Aumentar quantidade">+</button>
            <button type="button" class="remove-btn" data-step="del" data-idx="${idx}">Remover</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  const subtotal = cart.reduce((sum, item) => sum + item.preco * item.qty, 0);
  cartSubtotalEl.textContent = brl.format(subtotal);
  saveStorage(CART_KEY, cart);
  updateBadges();
}

function addToCart(sneaker, size = 40) {
  const existing = cart.find((item) => item.id === sneaker.id && item.tamanho === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: sneaker.id,
      modelo: sneaker.modelo,
      cor: sneaker.cor,
      preco: sneaker.preco,
      imagem: sneaker.imagem,
      tamanho: size,
      qty: 1,
    });
  }
  saveStorage(CART_KEY, cart);
  renderCart();
  openCart();
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter((favId) => favId !== id);
  } else {
    favorites.push(id);
  }
  saveStorage(FAV_KEY, favorites);
  updateBadges();
  renderSneakers();
}

function populateCategories(items) {
  if (!categorySelect) return;
  const uniqueCategories = [...new Set(items.map((item) => item.categoria))];
  categorySelect.innerHTML =
    '<option value="all">Todas as categorias</option>' +
    uniqueCategories.map((cat) => `<option value="${cat}">${cat}</option>`).join("");
}

function getFilteredSneakers() {
  const query = (searchInput?.value || "").toLowerCase().trim();
  const category = categorySelect?.value || "all";
  const sort = sortSelect?.value || "default";

  const list = sneakers.filter((item) => {
    const matchCategory = category === "all" || item.categoria === category;
    const matchFav = !onlyFavorites || favorites.includes(item.id);
    const matchQuery =
      !query ||
      item.modelo.toLowerCase().includes(query) ||
      (item.marca || "").toLowerCase().includes(query) ||
      item.cor.toLowerCase().includes(query) ||
      item.categoria.toLowerCase().includes(query) ||
      (item.selo || "").toLowerCase().includes(query) ||
      (item.descricao || "").toLowerCase().includes(query);

    return matchCategory && matchFav && matchQuery;
  });

  if (sort === "price-asc") list.sort((a, b) => a.preco - b.preco);
  if (sort === "price-desc") list.sort((a, b) => b.preco - a.preco);
  if (sort === "name-asc") list.sort((a, b) => a.modelo.localeCompare(b.modelo, "pt-BR"));

  return list;
}

function renderSneakers() {
  if (!sneakerGrid) return;

  const list = getFilteredSneakers();

  if (resultCount) {
    resultCount.textContent =
      list.length === 1 ? "Exibindo 1 modelo" : `Exibindo ${list.length} modelos`;
  }

  if (list.length === 0) {
    sneakerGrid.innerHTML = `
      <div class="empty-box">
        <h3>Nenhum tênis encontrado</h3>
        <p class="text-muted">Tente outro termo de busca ou clique em "Limpar".</p>
      </div>
    `;
    return;
  }

  sneakerGrid.innerHTML = list
    .map((item) => {
      const isFav = favorites.includes(item.id);
      return `
        <article class="card">
          <div class="card__media">
            <span class="card__tag">${item.selo || item.categoria}</span>
            <button
              type="button"
              class="card__fav ${isFav ? "is-fav" : ""}"
              data-fav="${item.id}"
              aria-label="${isFav ? "Remover dos favoritos" : "Favoritar modelo"}"
              aria-pressed="${isFav}"
            >
              ${isFav ? "♥" : "♡"}
            </button>
            <a href="detalhes.html?id=${item.id}" class="card__img-wrap">
              <img
                src="assets/${item.imagem}"
                alt="${item.modelo} - ${item.cor}"
                width="900"
                height="675"
                loading="lazy"
                decoding="async"
              />
            </a>
          </div>

          <div class="card__body">
            <div class="card__top">
              <span class="card__cat">${item.marca || "KICKS LAB"} • ${item.categoria}</span>
              <span class="card__color">${item.cor}</span>
            </div>
            <h3 class="card__title">${item.modelo}</h3>
            <p class="card__desc">${item.descricao || ""}</p>
            <div class="card__foot">
              <div class="card__prices">
                <strong class="card__price">${brl.format(item.preco)}</strong>
                ${
                  item.precoAntigo
                    ? `<span class="card__old-price">${brl.format(item.precoAntigo)}</span>`
                    : ""
                }
              </div>
              <div class="card__btns">
                <button type="button" class="btn-outline btn-compact" data-add="${item.id}">+ Carrinho</button>
                <a href="detalhes.html?id=${item.id}" class="btn-accent btn-compact">Detalhes</a>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadCatalogData() {
  // Ao abrir direto pelo arquivo (file://), o fetch é bloqueado pelo navegador:
  // nesse caso usamos a cópia local em data/produtos.js, carregada antes deste script.
  if (window.location.protocol === "file:" && Array.isArray(window.KICKS_PRODUTOS)) {
    return window.KICKS_PRODUTOS;
  }

  try {
    const res = await fetch("data/produtos.json");
    if (!res.ok) throw new Error("Falha ao buscar produtos.json");
    return await res.json();
  } catch (fetchErr) {
    if (Array.isArray(window.KICKS_PRODUTOS)) return window.KICKS_PRODUTOS;
    throw fetchErr;
  }
}

async function initCatalog() {
  try {
    sneakers = await loadCatalogData();

    if (totalSneakersEl) totalSneakersEl.textContent = sneakers.length;
    if (totalCategoriesEl) {
      totalCategoriesEl.textContent = new Set(sneakers.map((item) => item.categoria)).size;
    }
    populateCategories(sneakers);
    renderSneakers();
  } catch (err) {
    console.error("Erro ao carregar catálogo:", err);
    if (resultCount) resultCount.textContent = "Erro ao carregar catálogo";
    if (sneakerGrid) {
      sneakerGrid.innerHTML = `
        <div class="empty-box">
          <h3>Erro ao carregar os dados</h3>
          <p class="text-muted">Verifique se a pasta <code>data/</code> está junto do projeto ou abra com um servidor local (ex.: <code>npx serve .</code>).</p>
        </div>
      `;
    }
  }
}

sneakerGrid?.addEventListener("click", (e) => {
  const favBtn = e.target.closest("[data-fav]");
  if (favBtn) {
    toggleFavorite(Number(favBtn.dataset.fav));
    return;
  }

  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    const id = Number(addBtn.dataset.add);
    const found = sneakers.find((s) => s.id === id);
    if (found) {
      const defaultSize = found.tamanhos?.[0] || 40;
      addToCart(found, defaultSize);
    }
  }
});

cartItemsEl?.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-step]");
  if (!btn) return;

  const idx = Number(btn.dataset.idx);
  const step = btn.dataset.step;
  const item = cart[idx];
  if (!item) return;

  if (step === "inc") item.qty += 1;
  if (step === "dec") {
    if (item.qty > 1) item.qty -= 1;
    else cart.splice(idx, 1);
  }
  if (step === "del") cart.splice(idx, 1);

  saveStorage(CART_KEY, cart);
  renderCart();
});

btnFavFilter?.addEventListener("click", () => {
  onlyFavorites = !onlyFavorites;
  btnFavFilter.classList.toggle("is-active", onlyFavorites);
  btnFavFilter.setAttribute("aria-pressed", String(onlyFavorites));
  renderSneakers();
});

btnResetFilters?.addEventListener("click", () => {
  if (searchInput) searchInput.value = "";
  if (categorySelect) categorySelect.value = "all";
  if (sortSelect) sortSelect.value = "default";
  onlyFavorites = false;
  btnFavFilter?.classList.remove("is-active");
  btnFavFilter?.setAttribute("aria-pressed", "false");
  renderSneakers();
});

btnOpenCart?.addEventListener("click", openCart);
btnCloseCart?.addEventListener("click", closeCart);
backdrop?.addEventListener("click", closeCart);

btnClearCart?.addEventListener("click", () => {
  cart = [];
  saveStorage(CART_KEY, cart);
  checkoutStatus.textContent = "";
  renderCart();
});

btnCheckout?.addEventListener("click", () => {
  if (cart.length === 0) {
    checkoutStatus.textContent = "Adicione um modelo ao carrinho antes de finalizar.";
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.preco * item.qty, 0);
  checkoutStatus.textContent = `Pedido simulado (${brl.format(total)}) registrado com sucesso!`;
  cart = [];
  saveStorage(CART_KEY, cart);
  renderCart();
});

searchInput?.addEventListener("input", renderSneakers);
categorySelect?.addEventListener("change", renderSneakers);
sortSelect?.addEventListener("change", renderSneakers);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartDrawer && !cartDrawer.hidden) closeCart();
});

renderCart();
initCatalog();