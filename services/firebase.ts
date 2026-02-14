
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAjznKDqiz5PK8gllc9hLUP1JnE_ORTeGM",
  authDomain: "supervolt-e3e20.firebaseapp.com",
  projectId: "supervolt-e3e20",
  storageBucket: "supervolt-e3e20.firebasestorage.app",
  messagingSenderId: "194435380441",
  appId: "1:194435380441:web:7a9893680043e788a53ac8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// تهيئة Firestore مع إعدادات متقدمة للاتصال
// experimentalForceLongPolling: يساعد في تجاوز مشاكل الشبكة في بعض المتصفحات والبيئات السحابية
// localCache: يضمن بقاء البيانات متاحة حتى عند انقطاع الإنترنت
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  experimentalForceLongPolling: true
});
