/* ==========================================================================
   Catálogo Tech — interações (busca, filtros, favoritos, sacola e modal)
   ========================================================================== */
(() => {
  'use strict';

  const DATA = (window.CATALOGO_TECH || []).map((p, i) => ({ ...p, id: i + 1 }));
  const CATEGORIAS = ['Todos', ...new Set(DATA.map(p => p.categoria))];
  const PER_PAGE = 8;
  const FREE_SHIPPING = 199;
  const SHIPPING_FEE = 19.9;
  const MAX_QTY = 9;
  const STORAGE_FAVS = 'catalogo-tech-favs';
  const STORAGE_CART = 'catalogo-tech-cart';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const brl = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const normalize = text => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const escapeHtml = text => String(text).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);

  const ui = (name, cls = '') => `<svg class="ui-icon${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const pIcon = name => `<svg class="p-icon" viewBox="0 0 64 64" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  /* ------------------------------------------------------------------------
     Armazenamento local (com fallback silencioso se o navegador bloquear)
     ------------------------------------------------------------------------ */
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
  }

  const validIds = new Set(DATA.map(p => p.id));

  const storedFavs = loadJSON(STORAGE_FAVS, []);
  const favs = new Set(
    (Array.isArray(storedFavs) ? storedFavs : [])
      .map(Number)
      .filter(id => validIds.has(id))
  );

  const cart = {};
  const savedCart = loadJSON(STORAGE_CART, {});
  if (savedCart && typeof savedCart === 'object' && !Array.isArray(savedCart)) {
    for (const [key, value] of Object.entries(savedCart)) {
      const id = Number(key);
      const qty = Math.min(MAX_QTY, Math.floor(Number(value)));
      if (validIds.has(id) && qty > 0) cart[id] = qty;
    }
  }

  const state = {
    cat: 'Todos',
    q: '',
    sort: 'rel',
    page: 1,
    modalId: null,
    modalQty: 1,
    justOrdered: false
  };

  /* ------------------------------------------------------------------------
     Referências do DOM
     ------------------------------------------------------------------------ */
  const qInput = $('#q');
  const searchBox = qInput.closest('.search-box');
  const clearSearch = $('#clearSearch');
  const sortSelect = $('#sort');
  const chipsEl = $('#chips');
  const gridEl = $('#grid');
  const infoEl = $('#info');
  const pagesEl = $('#pages');
  const clearFiltersEl = $('#clearFilters');
  const wrapEl = $('#catalogo');
  const btnFavFilter = $('#btnFavFilter');
  const favCount = $('#favCount');
  const btnCart = $('#btnCart');
  const cartCount = $('#cartCount');

  const modalOverlay = $('#modalOverlay');
  const modalClose = $('#modalClose');
  const modalMedia = $('#modalMedia');
  const modalBadge = $('#modalBadge');
  const modalIconUse = $('#modalIconUse');
  const modalCat = $('#modalCat');
  const modalTitle = $('#modalTitle');
  const modalStars = $('#modalStars');
  const modalRatingText = $('#modalRatingText');
  const modalDesc = $('#modalDesc');
  const modalSpecs = $('#modalSpecs');
  const modalPrice = $('#modalPrice');
  const modalOldPrice = $('#modalOldPrice');
  const modalInstallments = $('#modalInstallments');
  const modalQtyEl = $('#modalQty');
  const qtyMinus = $('#qtyMinus');
  const qtyPlus = $('#qtyPlus');
  const modalAdd = $('#modalAdd');

  const cartOverlay = $('#cartOverlay');
  const cartClose = $('#cartClose');
  const drawerCount = $('#drawerCount');
  const cartBody = $('#cartBody');
  const cartFoot = $('#cartFoot');
  const shipMsg = $('#shipMsg');
  const shipFill = $('#shipFill');
  const cartSubtotal = $('#cartSubtotal');
  const cartShipping = $('#cartShipping');
  const cartTotal = $('#cartTotal');
  const checkoutBtn = $('#checkoutBtn');

  const toastEl = $('#toast');
  const toastText = $('#toast span');

  const starsHtml = (nota, decorative = false) => {
    const attrs = decorative ? 'aria-hidden="true"' : `role="img" aria-label="Nota ${nota} de 5"`;
    return `<span class="stars" ${attrs}>${'★'.repeat(nota)}<span class="stars-off">${'★'.repeat(5 - nota)}</span></span>`;
  };

  const badgeFor = p => {
    if (p.selo) return { text: p.selo, cls: '' };
    if (p.precoAntigo && p.precoAntigo > p.preco) {
      const off = Math.round((1 - p.preco / p.precoAntigo) * 100);
      return { text: `-${off}%`, cls: ' badge--sale' };
    }
    return null;
  };

  const installmentText = p => {
    if (p.preco >= 200) return `ou 3x de ${brl(p.preco / 3)} sem juros`;
    if (p.preco >= 100) return `ou 2x de ${brl(p.preco / 2)} sem juros`;
    return 'à vista no PIX ou cartão';
  };

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  let toastTimer = 0;

  function showToast(message) {
    toastText.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
  }

  /* ------------------------------------------------------------------------
     Chips de categoria
     ------------------------------------------------------------------------ */
  function renderChips() {
    const counts = {};
    for (const p of DATA) counts[p.categoria] = (counts[p.categoria] || 0) + 1;

    const categoryChips = CATEGORIAS.map(cat => {
      const total = cat === 'Todos' ? DATA.length : counts[cat] || 0;
      return `<button type="button" class="chip" data-c="${escapeHtml(cat)}" aria-pressed="false">${escapeHtml(cat)}<span class="chip-count">${total}</span></button>`;
    }).join('');

    chipsEl.innerHTML =
      `${categoryChips}<span class="chips-sep" aria-hidden="true"></span>` +
      `<button type="button" class="chip chip--fav" data-c="Favoritos" aria-pressed="false">${ui('heart', 'chip-heart')}Favoritos<span class="chip-count" id="favChipCount">0</span></button>`;
    updateChips();
  }

  function updateChips() {
    $$('.chip', chipsEl).forEach(chip => {
      chip.setAttribute('aria-pressed', String(chip.dataset.c === state.cat));
    });
    const favChipCount = $('#favChipCount', chipsEl);
    if (favChipCount) favChipCount.textContent = String(favs.size);
    btnFavFilter.classList.toggle('is-active', state.cat === 'Favoritos');
  }

  /* ------------------------------------------------------------------------
     Listagem, busca, ordenação e paginação
     ------------------------------------------------------------------------ */
  function matchesQuery(p, q) {
    if (!q) return true;
    const tokens = normalize(`${p.nome} ${p.categoria} ${p.descricao}`)
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    return q.split(/\s+/).filter(Boolean).every(term => tokens.some(token => token.startsWith(term)));
  }

  function getFiltered() {
    const q = normalize(state.q.trim());
    const list = DATA.filter(p => {
      const inCategory = state.cat === 'Todos'
        || (state.cat === 'Favoritos' ? favs.has(p.id) : p.categoria === state.cat);
      return inCategory && matchesQuery(p, q);
    });

    const sorters = {
      rel: (a, b) => b.nota - a.nota || b.avaliacoes - a.avaliacoes || a.nome.localeCompare(b.nome, 'pt-BR'),
      asc: (a, b) => a.preco - b.preco || a.nome.localeCompare(b.nome, 'pt-BR'),
      desc: (a, b) => b.preco - a.preco || a.nome.localeCompare(b.nome, 'pt-BR'),
      az: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')
    };
    return list.sort(sorters[state.sort] || sorters.rel);
  }

  function cardHtml(p, index) {
    const badge = badgeFor(p);
    const isFav = favs.has(p.id);
    const oldPrice = p.precoAntigo && p.precoAntigo > p.preco
      ? `<span class="old-price">${brl(p.precoAntigo)}</span>`
      : '';
    const favLabel = isFav
      ? `Remover ${p.nome} dos favoritos`
      : `Adicionar ${p.nome} aos favoritos`;

    return `<article class="card" data-id="${p.id}" style="--d:${index}">
      <div class="thumb" style="--g1:${p.cores[0]};--g2:${p.cores[1]}">
        <span class="thumb-icon" aria-hidden="true">${pIcon(p.icone)}</span>
        ${badge ? `<span class="badge${badge.cls}">${badge.text}</span>` : ''}
        <button type="button" class="fav-btn${isFav ? ' is-fav' : ''}" data-action="fav" aria-pressed="${isFav}" aria-label="${escapeHtml(favLabel)}">${ui('heart')}</button>
        <button type="button" class="thumb-hit" data-action="view" aria-label="Ver detalhes de ${escapeHtml(p.nome)}"></button>
      </div>
      <div class="card-body">
        <span class="cat">${p.categoria}</span>
        <h3><button type="button" class="title-btn" data-action="view">${p.nome}</button></h3>
        <div class="rating-row">
          ${starsHtml(p.nota)}
          <span class="rating-count">(${p.avaliacoes})</span>
        </div>
        <div class="price-row">
          <span class="price">${brl(p.preco)}</span>
          ${oldPrice}
        </div>
        <p class="installments">${installmentText(p)}</p>
        <div class="card-actions">
          <button type="button" class="btn-add" data-action="add">${ui('bag')}<span>Adicionar</span></button>
          <button type="button" class="btn-icon" data-action="view" aria-label="Ver detalhes de ${escapeHtml(p.nome)}" title="Ver detalhes">${ui('eye')}</button>
        </div>
      </div>
    </article>`;
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1) {
      pagesEl.innerHTML = '';
      return;
    }
    let html = `<button type="button" data-page="${state.page - 1}" ${state.page === 1 ? 'disabled' : ''} aria-label="Página anterior">Anterior</button>`;
    for (let page = 1; page <= totalPages; page++) {
      const current = page === state.page;
      html += `<button type="button" data-page="${page}" class="${current ? 'is-current' : ''}" ${current ? 'aria-current="page"' : ''} aria-label="Página ${page}">${page}</button>`;
    }
    html += `<button type="button" data-page="${state.page + 1}" ${state.page === totalPages ? 'disabled' : ''} aria-label="Próxima página">Próxima</button>`;
    pagesEl.innerHTML = html;
  }

  function render() {
    const list = getFiltered();
    const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * PER_PAGE;
    const pageItems = list.slice(start, start + PER_PAGE);

    if (list.length) {
      const from = start + 1;
      const to = Math.min(start + PER_PAGE, list.length);
      infoEl.innerHTML =
        `Mostrando <strong>${from}–${to}</strong> de <strong>${list.length}</strong> ` +
        `${list.length === 1 ? 'produto' : 'produtos'}` +
        `${totalPages > 1 ? ` · página ${state.page} de ${totalPages}` : ''}`;
    } else {
      infoEl.textContent = '';
    }

    const hasText = Boolean(state.q.trim());
    clearFiltersEl.hidden = !(hasText || state.cat !== 'Todos');
    clearSearch.hidden = !state.q;
    searchBox.classList.toggle('has-value', Boolean(state.q));

    if (!pageItems.length) {
      const favMode = state.cat === 'Favoritos' && !hasText;
      gridEl.innerHTML = `<div class="empty-state">
        <div class="empty-icon">${ui(favMode ? 'heart' : 'search')}</div>
        <h3>${favMode ? 'Sua lista de favoritos está vazia' : 'Nenhum produto encontrado'}</h3>
        <p>${favMode ? 'Toque no coração dos produtos para guardá-los aqui e comparar depois.' : 'Tente buscar por outro nome ou limpe os filtros para ver o catálogo completo.'}</p>
        <button type="button" class="btn-soft" data-action="clear-filters">${favMode ? 'Ver todos os produtos' : 'Limpar filtros'}</button>
      </div>`;
    } else {
      gridEl.innerHTML = pageItems.map(cardHtml).join('');
    }

    renderPagination(totalPages);
    updateChips();
    updateBadges();
  }

  function resetFilters() {
    qInput.value = '';
    state.q = '';
    state.cat = 'Todos';
    state.page = 1;
    render();
  }

  function scrollToCatalog() {
    if (!wrapEl) return;
    const top = wrapEl.getBoundingClientRect().top + window.scrollY - 78;
    window.scrollTo({ top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------------------
     Contadores (favoritos e sacola)
     ------------------------------------------------------------------------ */
  function cartQuantity() {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  }

  function updateBadges() {
    favCount.textContent = String(favs.size);
    const qty = cartQuantity();
    cartCount.textContent = String(qty);
    drawerCount.textContent = String(qty);
    const favChipCount = $('#favChipCount', chipsEl);
    if (favChipCount) favChipCount.textContent = String(favs.size);
  }

  function bump(el) {
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  /* ------------------------------------------------------------------------
     Favoritos
     ------------------------------------------------------------------------ */
  function toggleFav(id) {
    const product = DATA.find(p => p.id === id);
    if (!product) return;

    const nowFav = !favs.has(id);
    if (nowFav) favs.add(id);
    else favs.delete(id);
    saveJSON(STORAGE_FAVS, Array.from(favs));

    showToast(nowFav ? 'Adicionado aos favoritos' : 'Removido dos favoritos');

    if (state.cat === 'Favoritos' && !nowFav) {
      render();
    } else {
      $$(`.card[data-id="${id}"] .fav-btn`).forEach(btn => {
        btn.classList.toggle('is-fav', nowFav);
        btn.setAttribute('aria-pressed', String(nowFav));
        btn.setAttribute('aria-label', nowFav
          ? `Remover ${product.nome} dos favoritos`
          : `Adicionar ${product.nome} aos favoritos`);
      });
      updateChips();
      updateBadges();
    }
  }

  /* ------------------------------------------------------------------------
     Sacola
     ------------------------------------------------------------------------ */
  function cartEntries() {
    return Object.keys(cart)
      .map(Number)
      .map(id => ({ p: DATA.find(item => item.id === id), qty: cart[id] }))
      .filter(entry => entry.p && entry.qty > 0);
  }

  function cartTotals() {
    const subtotal = cartEntries().reduce((sum, entry) => sum + entry.p.preco * entry.qty, 0);
    const shipping = subtotal > 0 && subtotal < FREE_SHIPPING ? SHIPPING_FEE : 0;
    return { subtotal, shipping, total: subtotal + shipping };
  }

  function addToCart(id, qty = 1) {
    if (!validIds.has(id)) return;
    cart[id] = Math.min(MAX_QTY, (cart[id] || 0) + qty);
    saveJSON(STORAGE_CART, cart);
    bump(cartCount);
    updateBadges();
    renderCart();
  }

  function setQty(id, qty) {
    if (!validIds.has(id)) return;
    if (qty <= 0) delete cart[id];
    else cart[id] = Math.min(MAX_QTY, qty);
    saveJSON(STORAGE_CART, cart);
    updateBadges();
    renderCart();
  }

  function renderCart() {
    const entries = cartEntries();
    const { subtotal, shipping, total } = cartTotals();

    if (state.justOrdered) {
      cartBody.innerHTML = `<div class="cart-success">
        <div class="success-icon">${ui('check')}</div>
        <h3>Pedido confirmado!</h3>
        <p>Obrigado por testar o Catálogo Tech. Esta é uma demonstração — nenhum pagamento foi realizado.</p>
        <button type="button" class="btn-primary" data-action="close-cart">Continuar comprando</button>
      </div>`;
      cartFoot.hidden = true;
    } else if (!entries.length) {
      cartBody.innerHTML = `<div class="cart-empty">
        <div class="empty-icon">${ui('bag')}</div>
        <h3>Sua sacola está vazia</h3>
        <p>Explore o catálogo e adicione seus gadgets favoritos para vê-los aqui.</p>
        <button type="button" class="btn-primary" data-action="close-cart">Explorar produtos</button>
      </div>`;
      cartFoot.hidden = true;
      shipMsg.textContent = '';
      shipFill.style.width = '0%';
      shipMsg.closest('.ship').classList.remove('is-free');
      cartSubtotal.textContent = brl(0);
      cartShipping.textContent = brl(0);
      cartTotal.textContent = brl(0);
    } else {
      cartBody.innerHTML = `<ul class="cart-list">${entries.map(({ p, qty }) => `<li class="cart-item" data-id="${p.id}">
        <span class="cart-thumb" style="--g1:${p.cores[0]};--g2:${p.cores[1]}" aria-hidden="true">${pIcon(p.icone)}</span>
        <div class="cart-info">
          <strong>${p.nome}</strong>
          <span class="cart-unit">${brl(p.preco)} cada</span>
          <div class="qty" role="group" aria-label="Quantidade de ${escapeHtml(p.nome)}">
            <button type="button" data-action="dec" aria-label="Diminuir quantidade de ${escapeHtml(p.nome)}" ${qty <= 1 ? 'disabled' : ''}>${ui('minus')}</button>
            <span>${qty}</span>
            <button type="button" data-action="inc" aria-label="Aumentar quantidade de ${escapeHtml(p.nome)}" ${qty >= MAX_QTY ? 'disabled' : ''}>${ui('plus')}</button>
          </div>
        </div>
        <div class="cart-end">
          <span class="cart-line-total">${brl(p.preco * qty)}</span>
          <button type="button" class="cart-remove" data-action="remove" aria-label="Remover ${escapeHtml(p.nome)} da sacola" title="Remover">${ui('trash')}</button>
        </div>
      </li>`).join('')}</ul>`;
      cartFoot.hidden = false;

      const remaining = Math.max(0, FREE_SHIPPING - subtotal);
      const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);
      const isFree = shipping === 0;
      shipMsg.textContent = isFree
        ? 'Frete grátis incluído no seu pedido.'
        : `Faltam ${brl(remaining)} para ganhar frete grátis.`;
      shipFill.style.width = `${progress}%`;
      shipMsg.closest('.ship').classList.toggle('is-free', isFree);
      cartSubtotal.textContent = brl(subtotal);
      cartShipping.textContent = isFree ? 'Grátis' : brl(shipping);
      cartTotal.textContent = brl(total);
    }

    updateBadges();
  }

  /* ------------------------------------------------------------------------
     Overlays (modal e sacola)
     ------------------------------------------------------------------------ */
  let pageReturnFocus = null;
  let cartReturnFocus = null;

  function anyOverlayOpen() {
    return modalOverlay.classList.contains('is-open') || cartOverlay.classList.contains('is-open');
  }

  function syncScrollLock() {
    document.body.classList.toggle('no-scroll', anyOverlayOpen());
  }

  function openOverlay(overlay, focusTarget) {
    window.clearTimeout(overlay._hideTimer);
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    syncScrollLock();
    if (focusTarget) {
      window.setTimeout(() => {
        try { focusTarget.focus({ preventScroll: true }); } catch { focusTarget.focus(); }
      }, 50);
    }
  }

  function closeOverlay(overlay, restoreFocus) {
    if (overlay.hidden) return;
    overlay.classList.remove('is-open');
    syncScrollLock();
    window.clearTimeout(overlay._hideTimer);
    overlay._hideTimer = window.setTimeout(() => {
      if (!overlay.classList.contains('is-open')) overlay.hidden = true;
    }, 250);
    if (restoreFocus && typeof restoreFocus.focus === 'function') {
      window.setTimeout(() => {
        try { restoreFocus.focus({ preventScroll: true }); } catch { /* ignore */ }
      }, 0);
    }
  }

  function trapFocus(event, container) {
    if (event.key !== 'Tab') return;
    const focusables = $$(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Modal de detalhes
     ------------------------------------------------------------------------ */
  function fillModal(p) {
    const badge = badgeFor(p);
    modalMedia.style.setProperty('--g1', p.cores[0]);
    modalMedia.style.setProperty('--g2', p.cores[1]);

    if (badge) {
      modalBadge.hidden = false;
      modalBadge.className = `badge${badge.cls}`;
      modalBadge.textContent = badge.text;
    } else {
      modalBadge.hidden = true;
      modalBadge.textContent = '';
    }

    modalIconUse.setAttribute('href', `#i-${p.icone}`);
    modalCat.textContent = p.categoria;
    modalTitle.textContent = p.nome;
    modalStars.innerHTML = `${'★'.repeat(p.nota)}<span class="stars-off">${'★'.repeat(5 - p.nota)}</span>`;
    modalRatingText.textContent = `Nota ${p.nota} de 5 · ${p.avaliacoes} avaliações`;
    modalDesc.textContent = p.descricao;
    modalSpecs.innerHTML = p.specs
      .map(spec => `<li>${ui('check', 'spec-check')}<span>${spec}</span></li>`)
      .join('');
    modalPrice.textContent = brl(p.preco);

    if (p.precoAntigo && p.precoAntigo > p.preco) {
      modalOldPrice.hidden = false;
      modalOldPrice.textContent = brl(p.precoAntigo);
    } else {
      modalOldPrice.hidden = true;
      modalOldPrice.textContent = '';
    }

    modalInstallments.textContent = installmentText(p);
    setModalQty(1);
  }

  function setModalQty(qty) {
    state.modalQty = Math.max(1, Math.min(MAX_QTY, qty));
    modalQtyEl.textContent = String(state.modalQty);
    qtyMinus.disabled = state.modalQty <= 1;
    qtyPlus.disabled = state.modalQty >= MAX_QTY;
    const label = modalAdd.querySelector('span');
    label.textContent = state.modalQty > 1 ? `Adicionar ${state.modalQty} à sacola` : 'Adicionar à sacola';
  }

  function openModal(id) {
    const product = DATA.find(p => p.id === id);
    if (!product) return;
    pageReturnFocus = document.activeElement;
    state.modalId = id;
    fillModal(product);
    const modal = modalOverlay.querySelector('.modal');
    modal.scrollTop = 0;
    openOverlay(modalOverlay, modalClose);
  }

  function closeModal(restore = true) {
    if (modalOverlay.hidden) return;
    closeOverlay(modalOverlay, restore ? pageReturnFocus : null);
    state.modalId = null;
  }

  /* ------------------------------------------------------------------------
     Sacola (abrir / fechar)
     ------------------------------------------------------------------------ */
  function openCart(returnFocus) {
    state.justOrdered = false;
    cartReturnFocus = returnFocus || document.activeElement;
    toastEl.classList.remove('is-visible');
    renderCart();
    const drawer = cartOverlay.querySelector('.drawer');
    drawer.scrollTop = 0;
    openOverlay(cartOverlay, cartClose);
  }

  function closeCart(restore = true) {
    if (cartOverlay.hidden) return;
    if (state.justOrdered) {
      state.justOrdered = false;
      renderCart();
    }
    closeOverlay(cartOverlay, restore ? cartReturnFocus : null);
  }

  /* ------------------------------------------------------------------------
     Feedback do botão "Adicionar" no card
     ------------------------------------------------------------------------ */
  function flashAdded(button) {
    if (!button || button.dataset.flashing) return;
    const label = button.querySelector('span');
    if (!label) return;
    button.dataset.flashing = '1';
    button.classList.add('is-added');
    label.textContent = 'Adicionado';
    window.setTimeout(() => {
      button.classList.remove('is-added');
      label.textContent = 'Adicionar';
      delete button.dataset.flashing;
    }, 1200);
  }

  /* ------------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------------ */
  const mobileQuery = window.matchMedia('(max-width: 600px)');
  function syncSearchPlaceholder() {
    qInput.placeholder = mobileQuery.matches
      ? 'Buscar produtos...'
      : 'Buscar por nome, categoria ou descrição...';
  }
  syncSearchPlaceholder();
  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', syncSearchPlaceholder);

  qInput.addEventListener('input', () => {
    state.q = qInput.value;
    state.page = 1;
    render();
  });

  clearSearch.addEventListener('click', () => {
    qInput.value = '';
    state.q = '';
    state.page = 1;
    render();
    qInput.focus();
  });

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    state.page = 1;
    render();
  });

  chipsEl.addEventListener('click', event => {
    const chip = event.target.closest('button[data-c]');
    if (!chip) return;
    state.cat = chip.dataset.c;
    state.page = 1;
    render();
  });

  clearFiltersEl.addEventListener('click', resetFilters);

  pagesEl.addEventListener('click', event => {
    const button = event.target.closest('button[data-page]');
    if (!button || button.disabled) return;
    const page = Number(button.dataset.page);
    if (!page || page === state.page) return;
    state.page = page;
    render();
    scrollToCatalog();
  });

  btnFavFilter.addEventListener('click', () => {
    state.cat = state.cat === 'Favoritos' ? 'Todos' : 'Favoritos';
    state.page = 1;
    render();
    scrollToCatalog();
  });

  btnCart.addEventListener('click', () => openCart());

  gridEl.addEventListener('click', event => {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;

    if (actionEl.dataset.action === 'clear-filters') {
      resetFilters();
      return;
    }

    const card = actionEl.closest('.card');
    if (!card) return;
    const id = Number(card.dataset.id);
    const action = actionEl.dataset.action;

    if (action === 'fav') {
      toggleFav(id);
    } else if (action === 'view') {
      openModal(id);
    } else if (action === 'add') {
      addToCart(id, 1);
      showToast('Produto adicionado à sacola');
      flashAdded(actionEl);
    }
  });

  modalClose.addEventListener('click', () => closeModal());

  modalOverlay.addEventListener('click', event => {
    if (event.target === modalOverlay) closeModal();
  });

  qtyMinus.addEventListener('click', () => setModalQty(state.modalQty - 1));
  qtyPlus.addEventListener('click', () => setModalQty(state.modalQty + 1));

  modalAdd.addEventListener('click', () => {
    if (!state.modalId) return;
    const qty = state.modalQty;
    const focusAfter = pageReturnFocus;
    addToCart(state.modalId, qty);
    showToast(qty > 1 ? `${qty} itens adicionados à sacola` : 'Produto adicionado à sacola');
    closeModal(false);
    openCart(focusAfter);
  });

  cartClose.addEventListener('click', () => closeCart());

  cartOverlay.addEventListener('click', event => {
    if (event.target === cartOverlay) closeCart();
  });

  cartBody.addEventListener('click', event => {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;

    if (actionEl.dataset.action === 'close-cart') {
      closeCart();
      return;
    }

    const item = actionEl.closest('.cart-item');
    if (!item) return;
    const id = Number(item.dataset.id);
    const action = actionEl.dataset.action;

    if (action === 'inc') setQty(id, (cart[id] || 0) + 1);
    else if (action === 'dec') setQty(id, (cart[id] || 0) - 1);
    else if (action === 'remove') {
      setQty(id, 0);
      showToast('Produto removido da sacola');
    }
  });

  checkoutBtn.addEventListener('click', () => {
    if (!cartEntries().length) return;
    for (const key of Object.keys(cart)) delete cart[key];
    saveJSON(STORAGE_CART, cart);
    state.justOrdered = true;
    updateBadges();
    renderCart();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (!cartOverlay.hidden) {
        closeCart();
        return;
      }
      if (!modalOverlay.hidden) {
        closeModal();
        return;
      }
    }

    if (event.key === 'Tab') {
      if (!cartOverlay.hidden) {
        trapFocus(event, cartOverlay.querySelector('.drawer'));
      } else if (!modalOverlay.hidden) {
        trapFocus(event, modalOverlay.querySelector('.modal'));
      }
      return;
    }

    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      event.preventDefault();
      qInput.focus();
      qInput.select();
    }
  });

  /* ------------------------------------------------------------------------
     Inicialização
     ------------------------------------------------------------------------ */
  const statProdutos = $('#statProdutos');
  if (statProdutos) statProdutos.textContent = String(DATA.length);

  renderChips();
  render();
  renderCart();
})();
