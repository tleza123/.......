// ============================================
// NeonShop — API Module (Google Sheets via Apps Script)
// ============================================

// ★ แก้ URL ด้านล่างเป็น URL ของ Google Apps Script Web App ของคุณ
const API_BASE_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';

const API = {
  async get(action, params = {}) {
    const url = new URL(API_BASE_URL);
    url.searchParams.set('action', action);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
    try {
      const response = await fetch(url.toString());
      const result = await response.json();
      if (result.status === 'error') throw new Error(result.message);
      return result.data;
    } catch (error) {
      console.error(`API GET Error [${action}]:`, error);
      throw error;
    }
  },

  async post(action, data = {}) {
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action, ...data })
      });
      const result = await response.json();
      if (result.status === 'error') throw new Error(result.message);
      return result.data;
    } catch (error) {
      console.error(`API POST Error [${action}]:`, error);
      throw error;
    }
  },

  // Products
  async getProducts(category = 'all') { return this.get('getProducts', { category }); },
  async getProduct(id) { return this.get('getProduct', { id }); },
  async addProduct(product) { return this.post('addProduct', product); },
  async updateProduct(product) { return this.post('updateProduct', product); },
  async deleteProduct(id) { return this.post('deleteProduct', { id }); },

  // Customers
  async getCustomer(uid) { return this.get('getCustomer', { uid }); },
  async registerCustomer(data) { return this.post('registerCustomer', data); },
  async updateCustomer(data) { return this.post('updateCustomer', data); },

  // Orders
  async getOrders() { return this.get('getOrders'); },
  async getCustomerOrders(uid) { return this.get('getCustomerOrders', { uid }); },
  async createOrder(order) { return this.post('createOrder', order); },
  async updateOrderStatus(orderId, status) { return this.post('updateOrderStatus', { orderId, status }); },

  // Admin
  async checkAdmin(uid) { return this.get('checkAdmin', { uid }); }
};
