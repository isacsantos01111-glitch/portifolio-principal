const detailContainer = document.getElementById("sneakerDetail");
const relatedGrid = document.getElementById("relatedGrid");
const statusMsg = document.getElementById("statusMsg");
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

const params = new URLSearchParams(window.location.search);
const sneakerId = Number(params.get("id"));

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

let cart = readStorage(CART_KEY, []);
let favorites = readStorage(FAV_KEY, []);
let selectedSize = 40;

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

function updateCartBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  if (cartCountEl) cartCountEl.textContent = totalQty;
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
        <span class="text-muted">Escolha um tamanho e adicione este tênis.</span>
      </div>
    `;
    cartSubtotalEl.textContent = brl.format(0);
    updateCartBadge();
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
  updateCartBadge();
}

function addSneakerToCart(sneaker) {
  const existing = cart.find(
    (item) => item.id === sneaker.id && item.tamanho === selectedSize
  );
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: sneaker.id,
      modelo: sneaker.modelo,
      cor: sneaker.cor,
      preco: sneaker.preco,
      imagem: sneaker.imagem,
      tamanho: selectedSize,
      qty: 1,
    });
  }
  saveStorage(CART_KEY, cart);
  renderCart();
  openCart();
}

function renderRelated(allItems, currentItem) {
  if (!relatedGrid) return;
  const others = allItems.filter((item) => item.id !== currentItem.id).slice(0, 3);

  relatedGrid.innerHTML = others
    .map(
      (item) => `
      <article class="card">
        <div class="card__media">
          <span class="card__tag">${item.selo || item.categoria}</span>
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
          <div class="card__foot">
            <strong class="card__price">${brl.format(item.preco)}</strong>
            <a href="detalhes.html?id=${item.id}" class="btn-accent btn-compact">Ver</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

async function loadDetails() {
  if (!Number.isInteger(sneakerId) || sneakerId <= 0) {
    if (statusMsg) {
      statusMsg.textContent = "ID de tênis inválido. Volte ao catálogo e escolha um modelo.";
    }
    return;
  }

  try {
    let items;
    // Em file:// o fetch é bloqueado pelo navegador: usamos a cópia local em data/produtos.js.
    if (window.location.protocol === "file:" && Array.isArray(window.KICKS_PRODUTOS)) {
      items = window.KICKS_PRODUTOS;
    } else {
      try {
        const res = await fetch("data/produtos.json");
        if (!res.ok) throw new Error("Não foi possível carregar produtos.json");
        items = await res.json();
      } catch (fetchErr) {
        if (Array.isArray(window.KICKS_PRODUTOS)) {
          items = window.KICKS_PRODUTOS;
        } else {
          throw fetchErr;
        }
      }
    }
    const sneaker = items.find((item) => item.id === sneakerId);

    if (!sneaker) {
      if (statusMsg) {
        statusMsg.textContent = "Modelo não encontrado no catálogo.";
      }
      return;
    }

    if (statusMsg) statusMsg.hidden = true;
    document.title = `${sneaker.modelo} • KICKS LAB`;

    const sizes =
      Array.isArray(sneaker.tamanhos) && sneaker.tamanhos.length
        ? sneaker.tamanhos
        : [38, 39, 40, 41, 42];
    selectedSize = sizes.includes(40) ? 40 : sizes[0];

    const isFav = favorites.includes(sneaker.id);
    const specs = (sneaker.especificacoes || "")
      .split("•")
      .map((part) => part.trim())
      .filter(Boolean);

    detailContainer.innerHTML = `
      <article class="detail-card">
        <div class="detail-card__media">
          <span class="card__tag">${sneaker.selo || sneaker.categoria}</span>
          <img src="assets/${sneaker.imagem}" alt="${sneaker.modelo} - ${sneaker.cor}" width="900" height="675" />
        </div>

        <div class="detail-card__content">
          <span class="kicker">${sneaker.marca || "KICKS LAB"} • ${sneaker.categoria}</span>
          <h1>${sneaker.modelo}</h1>
          <p class="detail-color">Cor: <strong>${sneaker.cor}</strong></p>
          <div class="detail-price-row">
            <p class="detail-price">${brl.format(sneaker.preco)}</p>
            ${
              sneaker.precoAntigo
                ? `<span class="detail-old-price">${brl.format(sneaker.precoAntigo)}</span>`
                : ""
            }
          </div>
          <p class="detail-installments">ou 3x de ${brl.format(sneaker.preco / 3)} sem juros</p>
          <p class="detail-desc">${sneaker.descricao || ""}</p>
          ${
            specs.length
              ? `<ul class="detail-specs">${specs.map((spec) => `<li>${spec}</li>`).join("")}</ul>`
              : ""
          }

          <div class="size-picker">
            <span>Escolha o tamanho:</span>
            <div class="size-picker__list" id="sizePicker">
              ${sizes
                .map(
                  (sz) => `
                  <button
                    type="button"
                    class="size-pill ${sz === selectedSize ? "is-active" : ""}"
                    data-size="${sz}"
                  >
                    ${sz}
                  </button>
                `
                )
                .join("")}
            </div>
          </div>

          <div class="detail-actions">
            <button type="button" class="btn-accent" id="btnAddDetail">Adicionar ao carrinho</button>
            <button type="button" class="btn-outline ${isFav ? "is-active" : ""}" id="btnFavDetail">
              ${isFav ? "♥ Favoritado" : "♡ Favoritar"}
            </button>
          </div>
        </div>
      </article>
    `;

    document.getElementById("sizePicker")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-size]");
      if (!btn) return;
      selectedSize = Number(btn.dataset.size);
      document
        .querySelectorAll("#sizePicker .size-pill")
        .forEach((el) => el.classList.toggle("is-active", Number(el.dataset.size) === selectedSize));
    });

    document.getElementById("btnAddDetail")?.addEventListener("click", () => {
      addSneakerToCart(sneaker);
    });

    document.getElementById("btnFavDetail")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (favorites.includes(sneaker.id)) {
        favorites = favorites.filter((id) => id !== sneaker.id);
        btn.textContent = "♡ Favoritar";
        btn.classList.remove("is-active");
      } else {
        favorites.push(sneaker.id);
        btn.textContent = "♥ Favoritado";
        btn.classList.add("is-active");
      }
      saveStorage(FAV_KEY, favorites);
    });

    renderRelated(items, sneaker);
  } catch (err) {
    console.error("Erro ao carregar detalhes:", err);
    if (statusMsg) statusMsg.textContent = "Erro ao carregar os detalhes do produto.";
  }
}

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

btnOpenCart?.addEventListener("click", openCart);
btnCloseCart?.addEventListener("click", closeCart);
backdrop?.addEventListener("click", closeCart);

btnClearCart?.addEventListener("click", () => {
  cart = [];
  saveStorage(CART_KEY, cart);
  checkoutStatus.textContent = "";
  renderCart();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartDrawer && !cartDrawer.hidden) closeCart();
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

renderCart();
loadDetails();