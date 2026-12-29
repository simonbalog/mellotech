/* ==========================================================
   FIREBASE konfigurace pro sdílený chat
   Vyplň údaje z Firebase Console. Klíč je veřejný záměrně – přístup
   k datům musí hlídat pravidla Realtime Database (Rules): soubor database.rules.json
   vlož do Firebase Console / Realtime Database / Rules a dej Publish.
   Dokud je apiKey / databaseURL / projectId prázdné, chat běží
   jen lokálně v prohlížeči (každý návštěvník vidí jen své zprávy).
   ========================================================== */
window.MELLOTECH_FIREBASE_CONFIG = {
    apiKey: "AIzaSyC_tcdBtjrruPKmJR6-mz-aArU3xbC8yKQ",
    authDomain: "mellotech-e0aff.firebaseapp.com",
    databaseURL: "https://mellotech-e0aff-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "mellotech-e0aff",
    storageBucket: "mellotech-e0aff.firebasestorage.app",
    messagingSenderId: "796793908917",
    appId: "1:796793908917:web:468d98a5726225695658fc",
    measurementId: "G-V7LYH0VSJE"
};
