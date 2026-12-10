import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCd3WA_5Bmq2DjWaMG8_F9VWsMBiXrvJfc",
  authDomain: "croprent-app.firebaseapp.com",
  projectId: "croprent-app",
  storageBucket: "croprent-app.firebasestorage.app",
  messagingSenderId: "757779452951",
  appId: "1:757779452951:web:a1425c1a1e288de9fcb852",
  measurementId: "G-N5BMB8PN6J",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const firestore = getFirestore(app);