/* ============================================================
   إعدادات صلاتي — الصق بيانات مشروع Firebase هنا (من إعدادات المشروع > Web app)
   تم ربط المشروع salaty-2-d31ac.
   ============================================================ */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyAud3byzy92lpntqPn6HbaA0CvsYKQ1HGg",
  authDomain: "salaty-2-d31ac.firebaseapp.com",
  projectId: "salaty-2-d31ac",
  storageBucket: "salaty-2-d31ac.firebasestorage.app",
  messagingSenderId: "549780766949",
  appId: "1:549780766949:web:f8eaa2434bca59a9ed140c"
};

window.APP_CFG = {
  name: 'صلاتي',
  windowMin: 120,           // مدة إتاحة تسجيل الصلوات (غير الفجر) بعد دخول وقتها (بالدقائق)
  fajrWindowMin: 90,        // مدة إتاحة تسجيل الفجر (ساعة ونصف)
  adminName: 'MARWAN DEV'  // كود دخول الإدارة العليا (لا يظهر في أي مكان بالواجهة)
};
