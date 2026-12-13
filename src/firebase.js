import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 1. PASTE YOUR FIREBASE CONFIG VALUES HERE (from Firebase Project Settings)
const firebaseConfig = {
  apiKey: "AIzaSyBVnYow_BiKNOA8V_4XwTQ8mD8po2Gv9_0",
  authDomain: "cheru-hotel.firebaseapp.com",
  projectId: "cheru-hotel",
  storageBucket: "cheru-hotel.firebasestorage.app",
  messagingSenderId: "15570631595",
  appId: "1:15570631595:web:28c75cbeb8ed00627a70ee"
};

// 2. PASTE YOUR CLOUDINARY VALUES HERE (from Cloudinary Dashboard & Upload Preset)
export const CLOUDINARY_CLOUD_NAME = "YOUR_CLOUDINARY_CLOUD_NAME";
export const CLOUDINARY_UPLOAD_PRESET = "YOUR_UNSIGNED_PRESET_NAME";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
