// ============================================
// NeonShop — Main App Logic
// ============================================

// Toast Notification System
const Toast = {
  container: null,

  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },

  show(message, type = 'info', duration = 3000) {
    if (!this.container) this.init();

    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span style="font-size:1.1rem;font-weight:700;">${icons[type] || 'ℹ'}</span>
      <span>${message}</span>
    `;

    this.container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  success(msg) { this.show(msg, 'success'); },
  error(msg) { this.show(msg, 'error', 4000); },
  warning(msg) { this.show(msg, 'warning'); },
  info(msg) { this.show(msg, 'info'); }
};

// ============================================
// App Initialization
// ============================================

const App = {
  init() {
    Toast.init();
    Auth.init();
    Cart.updateBadge();
    this.initNavbar();
    this.initMobileMenu();

    // Page enter animation
    document.body.classList.add('page-enter');
  },

  // Navbar scroll effect
  initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  },

  // Mobile menu toggle
  initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.navbar-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      nav.classList.toggle('open');
      document.body.classList.toggle('no-scroll');
    });

    // Close on link click
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggle.classList.remove('active');
        nav.classList.remove('open');
        document.body.classList.remove('no-scroll');
      });
    });
  },

  // Format price in Thai Baht
  formatPrice(price) {
    return new Intl.NumberFormat('th-TH').format(price);
  },

  // Show loading overlay
  showLoading(text = 'กำลังโหลด...') {
    let overlay = document.getElementById('loading-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'loading-overlay';
      overlay.className = 'loading-overlay';
      overlay.innerHTML = `
        <div class="spinner"></div>
        <div class="loading-text">${text}</div>
      `;
      document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
  },

  // Hide loading overlay
  hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.style.display = 'none';
  },

  // Create product card HTML
  createProductCard(product) {
    const hasPromo = product.promotion && product.promoPrice;
    return `
      <div class="card product-card" onclick="window.location.href='/product-detail.html?id=${product.id}'">
        ${hasPromo ? `<span class="badge badge-promo">🔥 ${product.promotion}</span>` : ''}
        <div class="card-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy"
               onerror="this.src='https://via.placeholder.com/400x300/131a2e/00d4ff?text=No+Image'">
        </div>
        <div class="card-body">
          <div class="product-category">${product.category || ''}</div>
          <div class="product-name">${product.name}</div>
          <div style="display:flex;align-items:baseline;gap:8px;margin-top:8px;">
            <span class="product-price">฿${App.formatPrice(hasPromo ? product.promoPrice : product.price)}</span>
            ${hasPromo ? `<span class="product-price-original">฿${App.formatPrice(product.price)}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  },

  // Confetti effect for success page
  createConfetti() {
    const colors = ['#00d4ff', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ff006e', '#00fff2'];
    for (let i = 0; i < 80; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.cssText = `
        left: ${Math.random() * 100}vw;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        width: ${Math.random() * 10 + 5}px;
        height: ${Math.random() * 10 + 5}px;
        animation-duration: ${Math.random() * 2 + 2}s;
        animation-delay: ${Math.random() * 1}s;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      `;
      document.body.appendChild(piece);
    }

    // Clean up after animation
    setTimeout(() => {
      document.querySelectorAll('.confetti-piece').forEach(p => p.remove());
    }, 5000);
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
