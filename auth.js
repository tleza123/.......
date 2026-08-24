// ============================================
// NeonShop — Authentication Module
// ============================================

const Auth = {
  currentUser: null,
  customerData: null,

  // Initialize auth state listener
  init() {
    auth.onAuthStateChanged(async (user) => {
      this.currentUser = user;
      this.updateUI(user);
      if (user) {
        try {
          this.customerData = await API.getCustomer(user.uid);
        } catch (e) {
          console.error('Error fetching customer data:', e);
        }
      } else {
        this.customerData = null;
      }
    });
  },

  // Login with email/password
  async login(email, password) {
    try {
      const result = await auth.signInWithEmailAndPassword(email, password);
      Toast.success('เข้าสู่ระบบสำเร็จ!');
      return result.user;
    } catch (error) {
      let msg = 'เข้าสู่ระบบไม่สำเร็จ';
      if (error.code === 'auth/user-not-found') msg = 'ไม่พบอีเมลนี้ในระบบ';
      else if (error.code === 'auth/wrong-password') msg = 'รหัสผ่านไม่ถูกต้อง';
      else if (error.code === 'auth/invalid-email') msg = 'รูปแบบอีเมลไม่ถูกต้อง';
      Toast.error(msg);
      throw error;
    }
  },

  // Register new account
  async register(email, password, name, phone) {
    try {
      const result = await auth.createUserWithEmailAndPassword(email, password);
      await result.user.updateProfile({ displayName: name });

      // Save customer data to Google Sheets
      await API.registerCustomer({
        uid: result.user.uid,
        email: email,
        name: name,
        phone: phone,
        addresses: []
      });

      Toast.success('สมัครสมาชิกสำเร็จ!');
      return result.user;
    } catch (error) {
      let msg = 'สมัครสมาชิกไม่สำเร็จ';
      if (error.code === 'auth/email-already-in-use') msg = 'อีเมลนี้ถูกใช้แล้ว';
      else if (error.code === 'auth/weak-password') msg = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
      else if (error.code === 'auth/invalid-email') msg = 'รูปแบบอีเมลไม่ถูกต้อง';
      Toast.error(msg);
      throw error;
    }
  },

  // Logout
  async logout() {
    try {
      await auth.signOut();
      Cart.clear();
      Toast.info('ออกจากระบบแล้ว');
      window.location.href = '/';
    } catch (error) {
      Toast.error('เกิดข้อผิดพลาด');
    }
  },

  // Update UI based on auth state
  updateUI(user) {
    const loginBtn = document.getElementById('nav-login-btn');
    const userMenu = document.getElementById('nav-user-menu');
    const userName = document.getElementById('nav-user-name');

    if (!loginBtn || !userMenu) return;

    if (user) {
      loginBtn.classList.add('hidden');
      userMenu.classList.remove('hidden');
      if (userName) userName.textContent = user.displayName || user.email;
    } else {
      loginBtn.classList.remove('hidden');
      userMenu.classList.add('hidden');
    }
  },

  // Check if logged in
  isLoggedIn() {
    return !!this.currentUser;
  },

  // Require login (redirect if not)
  requireLogin() {
    if (!this.isLoggedIn()) {
      Toast.warning('กรุณาเข้าสู่ระบบก่อน');
      window.location.href = '/login.html';
      return false;
    }
    return true;
  }
};
