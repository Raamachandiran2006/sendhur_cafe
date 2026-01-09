import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyADzQ5mye_bchOlqyq51_Y9AFk5M66SwSY",
  authDomain: "sendhur-148be.firebaseapp.com",
  projectId: "sendhur-148be",
  storageBucket: "sendhur-148be.firebasestorage.app",
  messagingSenderId: "979574909680",
  appId: "1:979574909680:web:8dbe5ef6a42b08f1f0b035"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export { db };
