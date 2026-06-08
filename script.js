/* ===== HAMBURGER MENU ===== */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('mobile-open');
  hamburger.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('mobile-open');
  });
});

/* ===== STICKY NAVBAR ===== */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

/* ===== SCROLL REVEAL ===== */
const revealEls = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const siblings = entry.target.closest('.products-grid, .features-inner, .recipes-grid, .contact-layout');
      const delay = siblings
        ? Array.from(siblings.children).indexOf(entry.target) * 80
        : 0;

      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, delay);

      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* ===== ACTIVE NAV ===== */
const sections   = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
  });
  navAnchors.forEach(a => {
    const href = a.getAttribute('href')?.replace('#', '');
    a.classList.toggle('active', href === current);
  });
}, { passive: true });

/* ===== TOAST ===== */
function showToast(pesan) {
  const existing = document.querySelector('.toast-notif');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast-notif';
  toast.textContent = pesan;

  Object.assign(toast.style, {
    position:     'fixed',
    bottom:       '28px',
    right:        '28px',
    background:   '#2d5a1e',
    color:        '#fff',
    padding:      '13px 22px',
    borderRadius: '50px',
    fontSize:     '0.88rem',
    fontWeight:   '600',
    fontFamily:   "'Poppins', sans-serif",
    boxShadow:    '0 8px 28px rgba(0,0,0,.25)',
    zIndex:       '9999',
    opacity:      '0',
    transform:    'translateY(16px)',
    transition:   'opacity .3s ease, transform .3s ease',
  });

  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.style.opacity   = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateY(16px)';
    setTimeout(() => toast.remove(), 320);
  }, 2600);
}

/* ===== CART ===== */
const cart = [];
const cartOverlay  = document.getElementById('cartOverlay');
const cartPopup    = document.getElementById('cartPopup');
const cartBtn      = document.getElementById('cartBtn');
const cartClose    = document.getElementById('cartClose');
const cartBadge    = document.getElementById('cartBadge');
const cartList     = document.getElementById('cartList');
const cartEmpty    = document.getElementById('cartEmpty');
const cartFooter   = document.getElementById('cartFooter');
const cartTotal    = document.getElementById('cartTotal');
const cartShopBtn  = document.getElementById('cartShopBtn');
const checkoutBtn  = document.getElementById('checkoutBtn');

function formatRupiah(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateBadge() {
  const count = getCartCount();
  cartBadge.textContent = count;
  cartBadge.classList.toggle('visible', count > 0);
}

function openCart() {
  cartOverlay.classList.add('open');
  cartPopup.classList.add('open');
  cartOverlay.setAttribute('aria-hidden', 'false');
  cartPopup.setAttribute('aria-hidden', 'false');
  document.body.classList.add('cart-open');
}

function closeCart() {
  cartOverlay.classList.remove('open');
  cartPopup.classList.remove('open');
  cartOverlay.setAttribute('aria-hidden', 'true');
  cartPopup.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('cart-open');
}

function addToCart(card) {
  const id    = card.dataset.id;
  const name  = card.querySelector('h4').textContent;
  const price = parseInt(card.dataset.price, 10);
  const img   = card.querySelector('img').src;
  const unit  = card.querySelector('.product-price').textContent.split('/').pop()?.trim() || '';

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, img, unit, qty: 1 });
  }

  updateBadge();
  renderCart();
  showToast(`🛒 ${name} ditambahkan ke keranjang`);
}

function renderCart() {
  const hasItems = cart.length > 0;

  cartEmpty.style.display = hasItems ? 'none' : 'flex';
  cartFooter.classList.toggle('visible', hasItems);
  cartList.innerHTML = '';

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;

    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <img class="cart-item-img" src="${item.img}" alt="${item.name}" />
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <span>${formatRupiah(item.price)}</span>
      </div>
      <div class="cart-item-actions">
        <div class="cart-qty">
          <button type="button" data-action="minus" data-id="${item.id}" aria-label="Kurangi">−</button>
          <span>${item.qty}</span>
          <button type="button" data-action="plus" data-id="${item.id}" aria-label="Tambah">+</button>
        </div>
        <button type="button" class="cart-item-remove" data-action="remove" data-id="${item.id}">Hapus</button>
      </div>
    `;
    cartList.appendChild(li);
  });

  cartTotal.textContent = formatRupiah(total);
  updateBadge();
}

cartList.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  const item = cart.find(i => i.id === id);
  if (!item) return;

  if (action === 'plus') {
    item.qty += 1;
  } else if (action === 'minus') {
    item.qty -= 1;
    if (item.qty <= 0) cart.splice(cart.indexOf(item), 1);
  } else if (action === 'remove') {
    cart.splice(cart.indexOf(item), 1);
  }

  renderCart();
});

document.getElementById('productsGrid')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.product-add');
  if (!btn) return;
  const card = btn.closest('.product-card');
  if (card) addToCart(card);
});

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

cartShopBtn.addEventListener('click', () => {
  closeCart();
  document.getElementById('produk')?.scrollIntoView({ behavior: 'smooth' });
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) return;
  showToast('✅ Pesanan berhasil! Terima kasih sudah belanja di VegetaBenn.');
  cart.length = 0;
  renderCart();
  closeCart();
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (searchPopup.classList.contains('open')) closeSearch();
  else if (cartPopup.classList.contains('open')) closeCart();
});

/* ===== SEARCH ===== */
const searchBtn      = document.getElementById('searchBtn');
const searchOverlay  = document.getElementById('searchOverlay');
const searchPopup    = document.getElementById('searchPopup');
const searchClose    = document.getElementById('searchClose');
const searchInput    = document.getElementById('searchInput');
const searchResults  = document.getElementById('searchResults');
function getProductData() {
  return Array.from(document.querySelectorAll('.product-card')).map(card => ({
    id:       card.dataset.id,
    name:     card.querySelector('h4').textContent,
    price:    card.querySelector('.product-price').textContent,
    img:      card.querySelector('img').src,
    keywords: card.dataset.keywords || '',
    el:       card,
  }));
}

function openSearch() {
  searchOverlay.classList.add('open');
  searchPopup.classList.add('open');
  searchOverlay.setAttribute('aria-hidden', 'false');
  searchPopup.setAttribute('aria-hidden', 'false');
  document.body.classList.add('search-open');
  searchInput.value = '';
  renderSearchResults('');
  setTimeout(() => searchInput.focus(), 100);
}

function closeSearch() {
  searchOverlay.classList.remove('open');
  searchPopup.classList.remove('open');
  searchOverlay.setAttribute('aria-hidden', 'true');
  searchPopup.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('search-open');
}

function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const products = getProductData();
  const filtered = q
    ? products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.keywords.toLowerCase().includes(q)
      )
    : products;

  searchResults.innerHTML = '';

  if (filtered.length === 0) {
    searchResults.innerHTML = '<li class="search-empty">Sayuran tidak ditemukan. Coba kata kunci lain.</li>';
    return;
  }

  filtered.forEach(p => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-result-item';
    btn.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <div class="search-result-info">
        <h5>${p.name}</h5>
        <span>${p.price}</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      closeSearch();
      p.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      p.el.classList.add('highlight');
      setTimeout(() => p.el.classList.remove('highlight'), 2000);
    });
    li.appendChild(btn);
    searchResults.appendChild(li);
  });
}

searchBtn.addEventListener('click', openSearch);
searchClose.addEventListener('click', closeSearch);
searchOverlay.addEventListener('click', closeSearch);
searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));

/* ===== RESEP ===== */
document.getElementById('recipesGrid')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn-recipe');
  if (!btn) return;
  showToast(`👨‍🍳 Resep "${btn.dataset.recipe}" — segera hadir!`);
});

/* ===== LIHAT LEBIH BANYAK ===== */
const extraProducts = [
  {
    id: 'brokoli', price: 22000, keywords: 'brokoli broccoli sayur hijau',
    name: 'Brokoli Segar', unit: '500g',
    img: 'images/brokoli.jpg',
  },
  {
    id: 'bayam', price: 8000, keywords: 'bayam spinach daun hijau sayur',
    name: 'Bayam Hijau', unit: 'ikat',
    img: 'images/bayam.jpg',
  },
  {
    id: 'kubis', price: 10000, keywords: 'kubis kol cabbage sayur',
    name: 'Kubis Segar', unit: '1kg',
    img: 'images/kubis.jpg',
  },
];

const extraRecipes = [
  {
    name: 'Tumis Bayam Bawang Putih',
    tag: 'Cepat',
    img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=320&fit=crop&q=85',
    meta: '⏱ 12 menit &nbsp;·&nbsp; 🍽 2 porsi',
    desc: 'Bayam hijau tumis dengan bawang putih dan sedikit garam. Sederhana, sehat, dan siap dalam hitungan menit.',
    ingredients: ['Bayam hijau', 'Bawang putih', 'Minyak zaitun'],
  },
  {
    name: 'Brokoli Rebus Mentega',
    tag: 'Sehat',
    img: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500&h=320&fit=crop&q=85',
    meta: '⏱ 20 menit &nbsp;·&nbsp; 🥦 3 porsi',
    desc: 'Brokoli direbus hingga empuk lalu dibalur mentega dan lada. Camilan bergizi untuk seluruh keluarga.',
    ingredients: ['Brokoli segar', 'Mentega', 'Lada & garam'],
  },
  {
    name: 'Kubis Goreng Pedas',
    tag: 'Gurih',
    img: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&h=320&fit=crop&q=85',
    meta: '⏱ 25 menit &nbsp;·&nbsp; 🌶 4 porsi',
    desc: 'Kubis iris tipis digoreng dengan cabai dan bawang merah. Renyah di luar, lembut di dalam.',
    ingredients: ['Kubis segar', 'Cabai merah', 'Bawang merah'],
  },
];

function formatProductPrice(price, unit) {
  return `Rp ${price.toLocaleString('id-ID')} / ${unit}`;
}

function createProductCard(p) {
  const article = document.createElement('article');
  article.className = 'product-card';
  article.dataset.id = p.id;
  article.dataset.price = p.price;
  article.dataset.keywords = p.keywords;
  article.innerHTML = `
    <div class="product-img-wrap">
      <img src="${p.img}" alt="${p.name}" loading="lazy" />
    </div>
    <div class="product-info">
      <h4>${p.name}</h4>
      <span class="product-price">${formatProductPrice(p.price, p.unit)}</span>
      <button class="product-add" aria-label="Tambah ke keranjang" type="button">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>
  `;
  return article;
}

function createRecipeCard(r) {
  const article = document.createElement('article');
  article.className = 'recipe-card';
  const ingredients = r.ingredients.map(i => `<li>${i}</li>`).join('');
  article.innerHTML = `
    <div class="recipe-img-wrap">
      <img src="${r.img}" alt="${r.name}" loading="lazy" />
      <span class="recipe-tag">${r.tag}</span>
    </div>
    <div class="recipe-body">
      <h4>${r.name}</h4>
      <p class="recipe-meta">${r.meta}</p>
      <p class="recipe-desc">${r.desc}</p>
      <ul class="recipe-ingredients">${ingredients}</ul>
      <button class="btn-recipe" type="button" data-recipe="${r.name}">Lihat Resep</button>
    </div>
  `;
  return article;
}

function revealElement(el, delay = 0) {
  el.classList.add('revealed');
  el.style.opacity = '0';
  el.style.transform = 'translateY(28px)';
  setTimeout(() => {
    el.style.transition = 'opacity .6s ease, transform .6s ease';
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }, delay);
}

function loadExtraProducts() {
  const grid = document.getElementById('productsGrid');
  const btn  = document.getElementById('seeMoreBtn');
  if (!grid || grid.dataset.loaded === 'true') return;

  extraProducts.forEach((p, i) => {
    const card = createProductCard(p);
    grid.appendChild(card);
    revealElement(card, i * 80);
  });

  grid.dataset.loaded = 'true';
  btn?.classList.add('hidden');
  showToast('🌿 3 sayuran baru ditambahkan!');
}

function loadExtraRecipes() {
  const grid = document.getElementById('recipesGrid');
  const btn  = document.getElementById('seeMoreRecipesBtn');
  if (!grid || grid.dataset.loaded === 'true') return;

  extraRecipes.forEach((r, i) => {
    const card = createRecipeCard(r);
    grid.appendChild(card);
    revealElement(card, i * 80);
  });

  grid.dataset.loaded = 'true';
  btn?.classList.add('hidden');
  showToast('👨‍🍳 3 resep baru ditambahkan!');
}

document.getElementById('seeMoreBtn')?.addEventListener('click', loadExtraProducts);
document.getElementById('seeMoreRecipesBtn')?.addEventListener('click', loadExtraRecipes);

/* ===== NEWSLETTER ===== */
document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('✉️ Terima kasih! Anda berlangganan newsletter VegetaBenn.');
  e.target.reset();
});

/* ===== CONTACT FORM ===== */
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  showToast('✅ Pesan Anda terkirim! Tim kami akan segera menghubungi.');
  e.target.reset();
});
