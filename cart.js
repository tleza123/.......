// ============================================
// NeonShop — Cart Module (localStorage)
// ============================================

const Cart = {
  STORAGE_KEY: 'neonshop_cart',

  // Get all cart items
  getItems() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  },

  // Save items to localStorage
  save(items) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
    this.updateBadge();
  },

  // Add item to cart
  addItem(product, size, quantity = 1) {
    const items = this.getItems();
    const existingIndex = items.findIndex(
      item => item.id === product.id && item.size === size
    );

    if (existingIndex >= 0) {
      items[existingIndex].quantity += quantity;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: product.promoPrice || product.price,
        originalPrice: product.price,
        image: product.image,
        size: size,
        quantity: quantity
      });
    }

    this.save(items);
    Toast.success(`เพิ่ม "${product.name}" ลงตะกร้าแล้ว`);
  },

  // Update quantity
  updateQuantity(id, size, quantity) {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === id && item.size === size);
    if (index >= 0) {
      if (quantity <= 0) {
        items.splice(index, 1);
      } else {
        items[index].quantity = quantity;
      }
      this.save(items);
    }
  },

  // Remove item
  removeItem(id, size) {
    const items = this.getItems().filter(
      item => !(item.id === id && item.size === size)
    );
    this.save(items);
    Toast.info('ลบสินค้าออกจากตะกร้าแล้ว');
  },

  // Get total count
  getCount() {
    return this.getItems().reduce((sum, item) => sum + item.quantity, 0);
  },

  // Get total price
  getTotal() {
    return this.getItems().reduce(
      (sum, item) => sum + (item.price * item.quantity), 0
    );
  },

  // Clear cart
  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.updateBadge();
  },

  // Update cart badge in navbar
  updateBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
      const count = this.getCount();
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  }
};
