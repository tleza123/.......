// ============================================
// NeonShop — Firebase Configuration
// ★ แก้ค่าด้านล่างให้ตรงกับ Firebase Project ของคุณ
// ============================================

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Exports
const auth = firebase.auth();
const storage = firebase.storage();
