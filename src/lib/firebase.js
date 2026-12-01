import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyA2iUKAj61HHyexyGumyhMK4szJvQyuwpc',
  authDomain: 'framelabs-d99d0.firebaseapp.com',
  projectId: 'framelabs-d99d0',
  storageBucket: 'framelabs-d99d0.firebasestorage.app',
  messagingSenderId: '49906568874',
  appId: '1:49906568874:web:0420f3883eca1e61f50ad3',
  measurementId: 'G-F2ZG0F61XN',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const SITE_DOC = ['site', 'content'];
export const WORKS = 'works';
export const REQUESTS = 'requests';
