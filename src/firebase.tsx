// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCQz7-cq5WfscHzSX4DnC2FUIfpcjk4VlQ",
  authDomain: "personalfinancelogbook-acd4f.firebaseapp.com",
  projectId: "personalfinancelogbook-acd4f",
  storageBucket: "personalfinancelogbook-acd4f.firebasestorage.app",
  messagingSenderId: "891594172676",
  appId: "1:891594172676:web:14509e1989a7ea22bd0851",
  measurementId: "G-SDCJEK61JF"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

export const DB = getFirestore(app);
