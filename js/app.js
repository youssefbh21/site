/**
 * LUXESTORE — app.js
 * Vanilla JS · Clean DOM manipulation · localStorage cart
 */

'use strict';

/* =========================================
   DATA — Products catalogue
   ========================================= */
const PRODUCTS = [
  {
    id: 1,
    name: 'AeroSound Pro X',
    category: 'audio',
    categoryLabel: 'Audio',
    desc: 'Casque sans fil premium avec ANC adaptatif et 40h d\'autonomie.',
    price: 349.00,
    oldPrice: 429.00,
    image: 'images/headphones.png',
    badge: 'sale',
    badgeLabel: 'Promo',
    rating: 4.9,
    reviews: 218,
  },
  {
    id: 2,
    name: 'NovaClock S1',
    category: 'wearable',
    categoryLabel: 'Wearables',
    desc: 'Montre connectée ultra-fine, AMOLED, suivi santé avancé.',
    price: 299.00,
    oldPrice: null,
    image: 'images/watch.png',
    badge: 'new',
    badgeLabel: 'Nouveau',
    rating: 4.7,
    reviews: 94,
  },
  {
    id: 3,
    name: 'KeyForge TKL',
    category: 'accessory',
    categoryLabel: 'Accessoires',
    desc: 'Clavier mécanique compact aluminium, switches tactiles silencieux.',
    price: 189.00,
    oldPrice: 219.00,
    image: 'images/keyboard.png',
    badge: 'sale',
    badgeLabel: 'Promo',
    rating: 4.8,
    reviews: 156,
  },
  {
    id: 4,
    name: 'SoundOrb Mini',
    category: 'audio',
    categoryLabel: 'Audio',
    desc: 'Enceinte Bluetooth 360°, étanche IPX7, son cristallin.',
    price: 129.00,
    oldPrice: null,
    image: 'images/speaker.png',
    badge: 'new',
    badgeLabel: 'Nouveau',
    rating: 4.6,
    reviews: 73,
  },
  {
    id: 5,
    name: 'ElevateStand Pro',
    category: 'accessory',
    categoryLabel: 'Accessoires',
    desc: 'Support laptop aluminium réglable, compatible MacBook & PC.',
    price: 89.00,
    oldPrice: null,
    image: 'images/stand.png',
    badge: null,
    badgeLabel: null,
    rating: 4.5,
    reviews: 201,
  },
  {
    id: 6,
    name: 'ChargePad Ultra',
    category: 'accessory',
    categoryLabel: 'Accessoires',
    desc: 'Chargeur sans fil 15W ultra-plat, compatible MagSafe & Qi.',
    price: 59.00,
    oldPrice: 79.00,
    image: 'images/charger.png',
    badge: 'sale',
    badgeLabel: 'Promo',
    rating: 4.4,
    reviews: 312,
  },
];

/* =========================================
   STATE
   ========================================= */
let cart = [];
let toastTimer = null;

/* =========================================
   DOM REFERENCES
   ========================================= */
const DOM = {
  navbar:        document.getElementById('navbar'),
  cartBtn:       document.getElementById('cart-btn'),
  cartCount:     document.getElementById('cart-count'),
  cartOverlay:   document.getElementById('cart-overlay'),
  cartSidebar:   document.getElementById('cart-sidebar'),
  cartClose:     document.getElementById('cart-close'),
  cartBody:      document.getElementById('cart-body'),
  cartFooter:    document.getElementById('cart-footer'),
  cartTotal:     document.getElementById('cart-total-price'),
  checkoutBtn:   document.getElementById('checkout-btn'),
  continueBtn:   document.getElementById('continue-btn'),
  productsGrid:  document.getElementById('products-grid'),
  filters:       document.getElementById('filters'),
  toast:         document.getElementById('toast'),
  toastMsg:      document.getElementById('toast-message'),
  modalOverlay:  document.getElementById('modal-overlay'),
  modalClose:    document.getElementById('modal-close'),
  modalOkBtn:    document.getElementById('modal-ok-btn'),
  hamburger:     document.getElementById('hamburger'),
  mainNav:       document.getElementById('main-nav'),
  contactForm:   document.getElementById('contact-form'),
};

/* =========================================
   UTILITY HELPERS
   ========================================= */
const fmt = (n) => n.toFixed(2).replace('.', ',') + ' €';

const stars = (rating) => {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
};

/* =========================================
   LOCALSTORAGE PERSISTENCE
   ========================================= */
function saveCart() {
  localStorage.setItem('luxestore_cart', JSON.stringify(cart));
}

function loadCart() {
  try {
    const data = localStorage.getItem('luxestore_cart');
    cart = data ? JSON.parse(data) : [];
  } catch {
    cart = [];
  }
}

/* =========================================
   TOAST NOTIFICATION
   ========================================= */
function showToast(message) {
  DOM.toastMsg.textContent = message;
  DOM.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => DOM.toast.classList.remove('show'), 3000);
}

/* =========================================
   RENDER — Product Cards
   ========================================= */
function renderProducts(filter = 'all') {
  DOM.productsGrid.innerHTML = '';

  const filtered = filter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === filter);

  filtered.forEach((product, idx) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.setAttribute('data-id', product.id);
    card.setAttribute('data-category', product.category);
    card.style.animationDelay = `${idx * 0.07}s`;

    card.innerHTML = `
      <div class="card__img-wrap">
        <img
          src="${product.image}"
          alt="${product.name}"
          class="card__img"
          loading="lazy"
        />
        ${product.badge ? `<span class="card__badge card__badge--${product.badge}">${product.badgeLabel}</span>` : ''}
        <div class="card__actions">
          <button class="card__action-btn" title="Aperçu rapide" aria-label="Aperçu">👁</button>
          <button class="card__action-btn" title="Favoris" aria-label="Ajouter aux favoris">♡</button>
        </div>
      </div>

      <div class="card__body">
        <span class="card__category">${product.categoryLabel}</span>
        <h3 class="card__name">${product.name}</h3>
        <p class="card__desc">${product.desc}</p>
        <div class="card__stars" aria-label="Note: ${product.rating} sur 5">
          <span class="star">${stars(product.rating)}</span>
          <span class="star-count">(${product.reviews})</span>
        </div>
      </div>

      <div class="card__footer">
        <div class="card__price-wrap">
          <span class="card__price">${fmt(product.price)}</span>
          ${product.oldPrice ? `<span class="card__price-old">${fmt(product.oldPrice)}</span>` : ''}
        </div>
        <button
          class="card__add-btn"
          id="add-btn-${product.id}"
          data-id="${product.id}"
          aria-label="Ajouter ${product.name} au panier"
        >
          + Ajouter
        </button>
      </div>
    `;

    DOM.productsGrid.appendChild(card);
  });

  /* Attach add-to-cart listeners */
  DOM.productsGrid.querySelectorAll('.card__add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'), 10);
      addToCart(id);
    });
  });
}

/* =========================================
   CART — Core Logic
   ========================================= */
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart();
  updateCartUI();
  showToast(`✓  ${product.name} ajouté au panier`);

  /* Animate cart icon */
  DOM.cartBtn.classList.add('bounce');
  setTimeout(() => DOM.cartBtn.classList.remove('bounce'), 500);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function changeQty(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }
  saveCart();
  updateCartUI();
  renderCartItems();
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
  renderCartItems();
}

/* =========================================
   CART — Update Badge & Total
   ========================================= */
function updateCartUI() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  DOM.cartCount.textContent = totalQty;

  if (totalQty > 0) {
    DOM.cartCount.classList.add('visible');
  } else {
    DOM.cartCount.classList.remove('visible');
  }

  DOM.cartTotal.textContent = fmt(totalPrice);
}

/* =========================================
   CART — Render Items List
   ========================================= */
function renderCartItems() {
  DOM.cartBody.innerHTML = '';

  if (cart.length === 0) {
    DOM.cartBody.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h3>Votre panier est vide</h3>
        <p>Ajoutez des produits pour commencer.</p>
      </div>
    `;
    return;
  }

  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.setAttribute('data-id', item.id);

    el.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item__img" />
      <div class="cart-item__info">
        <span class="cart-item__name">${item.name}</span>
        <span class="cart-item__price">${fmt(item.price * item.qty)}</span>
        <div class="cart-item__qty">
          <button class="qty-btn" data-id="${item.id}" data-delta="-1" aria-label="Diminuer la quantité">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" data-id="${item.id}" data-delta="1"  aria-label="Augmenter la quantité">+</button>
        </div>
      </div>
      <button class="cart-item__remove" data-id="${item.id}" aria-label="Supprimer ${item.name}">✕</button>
    `;

    DOM.cartBody.appendChild(el);
  });

  /* Listeners for qty and remove */
  DOM.cartBody.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id    = parseInt(btn.getAttribute('data-id'), 10);
      const delta = parseInt(btn.getAttribute('data-delta'), 10);
      changeQty(id, delta);
    });
  });

  DOM.cartBody.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id'), 10);
      removeFromCart(id);
    });
  });
}

/* =========================================
   CART SIDEBAR — Open / Close
   ========================================= */
function openCart() {
  renderCartItems();
  DOM.cartSidebar.classList.add('open');
  DOM.cartOverlay.classList.add('open');
  DOM.cartSidebar.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  DOM.cartSidebar.classList.remove('open');
  DOM.cartOverlay.classList.remove('open');
  DOM.cartSidebar.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* =========================================
   CHECKOUT MODAL
   ========================================= */
function openModal() {
  DOM.modalOverlay.classList.add('open');
  DOM.modalOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  DOM.modalOverlay.classList.remove('open');
  DOM.modalOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function handleCheckout() {
  if (cart.length === 0) {
    showToast('⚠  Votre panier est vide !');
    return;
  }
  closeCart();
  setTimeout(() => {
    openModal();
    clearCart();
  }, 400);
}

/* =========================================
   FILTERS
   ========================================= */
function initFilters() {
  DOM.filters.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.filters.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      renderProducts(filter);
    });
  });
}

/* =========================================
   NAVBAR — Scroll & Mobile
   ========================================= */
function initNavbar() {
  /* Scroll effect */
  const onScroll = () => {
    if (window.scrollY > 40) {
      DOM.navbar.classList.add('scrolled');
    } else {
      DOM.navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Hamburger */
  DOM.hamburger.addEventListener('click', () => {
    const isOpen = DOM.mainNav.classList.toggle('open');
    DOM.hamburger.classList.toggle('open', isOpen);
    DOM.hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  /* Close mobile nav on link click */
  DOM.mainNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      DOM.mainNav.classList.remove('open');
      DOM.hamburger.classList.remove('open');
      DOM.hamburger.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================
   CONTACT FORM
   ========================================= */
function initContactForm() {
  DOM.contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = DOM.contactForm.querySelector('#contact-name').value.trim();
    if (!name) return;
    showToast(`✓  Merci ${name}, votre message a été envoyé !`);
    DOM.contactForm.reset();
  });
}

/* =========================================
   INTERSECTION OBSERVER — Fade-in cards
   ========================================= */
function initObserver() {
  const style = document.createElement('style');
  style.textContent = `
    .product-card {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.55s ease, transform 0.55s ease, box-shadow 0.3s ease, border-color 0.3s ease;
    }
    .product-card.visible {
      opacity: 1;
      transform: translateY(0);
    }
    @keyframes bounce {
      0%,100% { transform: scale(1); }
      40%      { transform: scale(1.25); }
      70%      { transform: scale(0.92); }
    }
    .bounce { animation: bounce 0.45s ease; }
  `;
  document.head.appendChild(style);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const delay = parseFloat(card.style.animationDelay || 0) * 1000;
        setTimeout(() => card.classList.add('visible'), delay);
        observer.unobserve(card);
      }
    });
  }, { threshold: 0.1 });

  /* Re-observe whenever products render */
  const gridObserver = new MutationObserver(() => {
    DOM.productsGrid.querySelectorAll('.product-card:not(.visible)').forEach(card => {
      observer.observe(card);
    });
  });
  gridObserver.observe(DOM.productsGrid, { childList: true });
}

/* =========================================
   SMOOTH SCROLL for hero button
   ========================================= */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* =========================================
   EVENT LISTENERS — Cart & Modal
   ========================================= */
function initCartEvents() {
  DOM.cartBtn.addEventListener('click', openCart);
  DOM.cartClose.addEventListener('click', closeCart);
  DOM.cartOverlay.addEventListener('click', closeCart);
  DOM.continueBtn.addEventListener('click', closeCart);
  DOM.checkoutBtn.addEventListener('click', handleCheckout);
  DOM.modalClose.addEventListener('click', closeModal);
  DOM.modalOkBtn.addEventListener('click', closeModal);
  DOM.modalOverlay.addEventListener('click', (e) => {
    if (e.target === DOM.modalOverlay) closeModal();
  });

  /* Keyboard escape */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeModal();
    }
  });
}

/* =========================================
   INIT — Bootstrap everything
   ========================================= */
function init() {
  loadCart();
  renderProducts();
  updateCartUI();
  initFilters();
  initNavbar();
  initCartEvents();
  initContactForm();
  initObserver();
  initSmoothScroll();

  console.log('%c LUXESTORE 🛍 ', 'background:#c9a96e;color:#0a0a0a;font-weight:700;font-size:14px;padding:4px 10px;border-radius:4px;');
}

document.addEventListener('DOMContentLoaded', init);
