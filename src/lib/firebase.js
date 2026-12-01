import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAOH80UEvCtmM07S1gwvoym6bU3LMGALFE',
  authDomain: 'frame-labs-portfolio.firebaseapp.com',
  projectId: 'frame-labs-portfolio',
  storageBucket: 'frame-labs-portfolio.firebasestorage.app',
  messagingSenderId: '943146023314',
  appId: '1:943146023314:web:df877d4c5532e53305a94b',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const SITE_DOC = ['site', 'content'];
export const WORKS = 'works';
export const REQUESTS = 'requests';
