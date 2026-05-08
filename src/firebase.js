import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, updateDoc, collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDV05SrHFy6SiN6mINSnx4nF_9FXiBJuhk",
  authDomain: "taolingo-5376c.firebaseapp.com",
  projectId: "taolingo-5376c",
  storageBucket: "taolingo-5376c.firebasestorage.app",
  messagingSenderId: "535643558184",
  appId: "1:535643558184:web:239ee40ef59379cf7e401d",
  measurementId: "G-FTCTZMRCF0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// ── AUTH ──────────────────────────────────────────────────────────────
export const loginEmail = (email, pw) => signInWithEmailAndPassword(auth, email, pw);
export const registerEmail = (email, pw) => createUserWithEmailAndPassword(auth, email, pw);
export const loginGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);
export const onAuth = (cb) => onAuthStateChanged(auth, cb);

// ── USER PROFILE ──────────────────────────────────────────────────────
export const createProfile = (uid, data) => setDoc(doc(db, 'users', uid), {
  ...data,
  createdAt: Date.now(),
  plan: 'trial',
  trialEndsAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 giorni
  xp: 0,
  streak: 0,
  lastActivity: Date.now(),
});
export const getProfile = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};
export const updateProfile = (uid, data) => updateDoc(doc(db, 'users', uid), data);

// ── PROGRESS ──────────────────────────────────────────────────────────
export const saveProgress = (uid, lessonId, data) =>
  setDoc(doc(db, 'progress', `${uid}_${lessonId}`), { uid, lessonId, ...data, updatedAt: Date.now() }, { merge: true });
export const getProgress = async (uid) => {
  const q = query(collection(db, 'progress'), where('uid', '==', uid));
  const snap = await getDocs(q);
  const progress = {};
  snap.docs.forEach(d => { progress[d.data().lessonId] = d.data(); });
  return progress;
};
