// ============================================
// NeonShop — Google Apps Script (REST API)
// Deploy as Web App to connect with Google Sheets
// ============================================

// ★ แก้ SPREADSHEET_ID เป็น ID ของ Google Sheets ของคุณ
const SPREADSHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';

// Sheet names
const SHEET_PRODUCTS = 'Products';
const SHEET_CUSTOMERS = 'Customers';
const SHEET_ORDERS = 'Orders';
const SHEET_ADMINS = 'AdminUsers';

// ============================================
// Helper Functions
// ============================================

function getSheet(name) {
  return SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(name);
}

function sheetToJSON(sheet) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(row => {
    const obj = {};
    headers.forEach((header, i) => {
      obj[header] = row[i];
    });
    return obj;
  });
}

function jsonResponse(data, status) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: status || 'success', data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

function errorResponse(message) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'error', message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}

function generateId(prefix) {
  return prefix + Date.now().toString(36).toUpperCase();
}

// ============================================
// GET Endpoint
// ============================================

function doGet(e) {
  try {
    const action = e.parameter.action;
    switch (action) {
      case 'getProducts': return getProducts(e);
      case 'getProduct': return getProduct(e);
      case 'getCustomer': return getCustomer(e);
      case 'getOrders': return getOrders(e);
      case 'getCustomerOrders': return getCustomerOrders(e);
      case 'checkAdmin': return checkAdmin(e);
      default: return errorResponse('Unknown action: ' + action);
    }
  } catch (err) {
    return errorResponse(err.message);
  }
}

// ============================================
// POST Endpoint
// ============================================

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;
    switch (action) {
      case 'addProduct': return addProduct(body);
      case 'updateProduct': return updateProduct(body);
      case 'deleteProduct': return deleteProduct(body);
      case 'registerCustomer': return registerCustomer(body);
      case 'updateCustomer': return updateCustomer(body);
      case 'createOrder': return createOrder(body);
      case 'updateOrderStatus': return updateOrderStatus(body);
      default: return errorResponse('Unknown action: ' + action);
    }
  } catch (err) {
    return errorResponse(err.message);
  }
}

// ============================================
// Products
// ============================================

function getProducts(e) {
  const sheet = getSheet(SHEET_PRODUCTS);
  let products = sheetToJSON(sheet);
  products = products.filter(p => p.status === 'active');
  const category = e.parameter.category;
  if (category && category !== 'all') {
    products = products.filter(p => p.category === category);
  }
  return jsonResponse(products);
}

function getProduct(e) {
  const id = e.parameter.id;
  const sheet = getSheet(SHEET_PRODUCTS);
  const products = sheetToJSON(sheet);
  const product = products.find(p => p.id === id);
  if (!product) return errorResponse('Product not found');
  return jsonResponse(product);
}

function addProduct(body) {
  const sheet = getSheet(SHEET_PRODUCTS);
  const id = generateId('P');
  sheet.appendRow([
    id, body.name || '', body.price || 0, body.image || '',
    body.sizes || '', body.category || '', body.description || '',
    body.promotion || '', body.promoPrice || '', body.stock || 0, 'active'
  ]);
  return jsonResponse({ id: id, message: 'Product added successfully' });
}

function updateProduct(body) {
  const sheet = getSheet(SHEET_PRODUCTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');
  for (let i = 1; i < data.length; i++) {
    if (data[i][idCol] === body.id) {
      headers.forEach((header, colIdx) => {
        if (body[header] !== undefined && header !== 'id') {
          sheet.getRange(i + 1, colIdx + 1).setValue(body[header]);
        }
      });
      return jsonResponse({ message: 'Product updated successfully' });
    }
  }
  return errorResponse('Product not found');
}

function deleteProduct(body) {
  const sheet = getSheet(SHEET_PRODUCTS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');
  const statusCol = headers.indexOf('status');
  for (let i = 1; i < data.length; i++) {
    if (data[i][idCol] === body.id) {
      sheet.getRange(i + 1, statusCol + 1).setValue('inactive');
      return jsonResponse({ message: 'Product deleted successfully' });
    }
  }
  return errorResponse('Product not found');
}

// ============================================
// Customers
// ============================================

function getCustomer(e) {
  const uid = e.parameter.uid;
  const sheet = getSheet(SHEET_CUSTOMERS);
  const customers = sheetToJSON(sheet);
  const customer = customers.find(c => c.uid === uid);
  if (!customer) return jsonResponse(null);
  try { customer.addresses = JSON.parse(customer.addresses || '[]'); } catch(err) { customer.addresses = []; }
  return jsonResponse(customer);
}

function registerCustomer(body) {
  const sheet = getSheet(SHEET_CUSTOMERS);
  sheet.appendRow([
    body.uid || '', body.email || '', body.name || '',
    body.phone || '', JSON.stringify(body.addresses || []),
    new Date().toISOString()
  ]);
  return jsonResponse({ message: 'Customer registered successfully' });
}

function updateCustomer(body) {
  const sheet = getSheet(SHEET_CUSTOMERS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const uidCol = headers.indexOf('uid');
  for (let i = 1; i < data.length; i++) {
    if (data[i][uidCol] === body.uid) {
      headers.forEach((header, colIdx) => {
        if (body[header] !== undefined && header !== 'uid') {
          let value = body[header];
          if (header === 'addresses') value = JSON.stringify(value);
          sheet.getRange(i + 1, colIdx + 1).setValue(value);
        }
      });
      return jsonResponse({ message: 'Customer updated successfully' });
    }
  }
  return errorResponse('Customer not found');
}

// ============================================
// Orders
// ============================================

function getOrders(e) {
  const sheet = getSheet(SHEET_ORDERS);
  let orders = sheetToJSON(sheet);
  orders = orders.map(order => {
    try { order.items = JSON.parse(order.items || '[]'); } catch(err) { order.items = []; }
    try { order.shippingAddress = JSON.parse(order.shippingAddress || '{}'); } catch(err) { order.shippingAddress = {}; }
    return order;
  });
  orders.reverse();
  return jsonResponse(orders);
}

function getCustomerOrders(e) {
  const uid = e.parameter.uid;
  const sheet = getSheet(SHEET_ORDERS);
  let orders = sheetToJSON(sheet);
  orders = orders.filter(o => o.customerUid === uid).map(order => {
    try { order.items = JSON.parse(order.items || '[]'); } catch(err) { order.items = []; }
    try { order.shippingAddress = JSON.parse(order.shippingAddress || '{}'); } catch(err) { order.shippingAddress = {}; }
    return order;
  });
  orders.reverse();
  return jsonResponse(orders);
}

function createOrder(body) {
  const sheet = getSheet(SHEET_ORDERS);
  const orderId = 'ORD' + Date.now().toString(36).toUpperCase();
  sheet.appendRow([
    orderId, body.customerUid || '', JSON.stringify(body.items || []),
    body.totalAmount || 0, JSON.stringify(body.shippingAddress || {}),
    body.paymentSlipUrl || '', body.transferTime || '', 'pending',
    new Date().toISOString()
  ]);
  return jsonResponse({ orderId: orderId, message: 'Order created successfully' });
}

function updateOrderStatus(body) {
  const sheet = getSheet(SHEET_ORDERS);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const orderIdCol = headers.indexOf('orderId');
  const statusCol = headers.indexOf('status');
  for (let i = 1; i < data.length; i++) {
    if (data[i][orderIdCol] === body.orderId) {
      sheet.getRange(i + 1, statusCol + 1).setValue(body.status);
      return jsonResponse({ message: 'Order status updated' });
    }
  }
  return errorResponse('Order not found');
}

// ============================================
// Admin
// ============================================

function checkAdmin(e) {
  const uid = e.parameter.uid;
  const sheet = getSheet(SHEET_ADMINS);
  const admins = sheetToJSON(sheet);
  const admin = admins.find(a => a.uid === uid);
  return jsonResponse({ isAdmin: !!admin });
}

// ============================================
// Initialize Sheets — รันครั้งเดียว
// ============================================

function initializeSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  let sheet = ss.getSheetByName(SHEET_PRODUCTS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_PRODUCTS);
    sheet.appendRow(['id', 'name', 'price', 'image', 'sizes', 'category', 'description', 'promotion', 'promoPrice', 'stock', 'status']);
    sheet.appendRow(['P001', 'เสื้อยืด NeonX Classic', 590, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 'S,M,L,XL', 'เสื้อผ้า', 'เสื้อยืดคุณภาพสูง ผ้าคอตตอน 100%', 'ลด 20%', 472, 50, 'active']);
    sheet.appendRow(['P002', 'กางเกงจ็อกเกอร์ Pro', 890, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500', 'S,M,L,XL,XXL', 'เสื้อผ้า', 'กางเกงจ็อกเกอร์ทรงสวย เอวยางยืด', '', '', 30, 'active']);
    sheet.appendRow(['P003', 'หมวกแก๊ป Neon Edition', 350, 'https://images.unsplash.com/photo-1588850561407-ed78c334e67a?w=500', 'Free Size', 'อุปกรณ์เสริม', 'หมวกแก๊ปดีไซน์เท่ ปรับขนาดได้', 'ลด 15%', 298, 100, 'active']);
    sheet.appendRow(['P004', 'รองเท้าผ้าใบ UltraGlow', 1990, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', '38,39,40,41,42,43,44', 'รองเท้า', 'รองเท้าผ้าใบน้ำหนักเบา พื้นนุ่ม', 'ลด 30%', 1393, 20, 'active']);
    sheet.appendRow(['P005', 'กระเป๋าเป้ CyberPack', 1290, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500', 'Free Size', 'กระเป๋า', 'กระเป๋าเป้กันน้ำ ใส่โน้ตบุ๊คได้', '', '', 40, 'active']);
    sheet.appendRow(['P006', 'นาฬิกา SmartGlow X1', 2490, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500', 'Free Size', 'อุปกรณ์เสริม', 'สมาร์ทวอทช์ จอ AMOLED วัดสุขภาพครบ', 'ลด 25%', 1868, 15, 'active']);
  }

  sheet = ss.getSheetByName(SHEET_CUSTOMERS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_CUSTOMERS);
    sheet.appendRow(['uid', 'email', 'name', 'phone', 'addresses', 'createdAt']);
  }

  sheet = ss.getSheetByName(SHEET_ORDERS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_ORDERS);
    sheet.appendRow(['orderId', 'customerUid', 'items', 'totalAmount', 'shippingAddress', 'paymentSlipUrl', 'transferTime', 'status', 'createdAt']);
  }

  sheet = ss.getSheetByName(SHEET_ADMINS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_ADMINS);
    sheet.appendRow(['uid', 'email', 'role']);
  }

  Logger.log('All sheets initialized successfully!');
}
