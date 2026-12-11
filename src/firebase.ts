import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, enableIndexedDbPersistence } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const isFirebaseConfigured = Boolean(
  firebaseConfig &&
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes('Dummy') &&
  firebaseConfig.projectId &&
  firebaseConfig.projectId !== 'rt-lab-unified' &&
  !firebaseConfig.projectId.includes('dummy')
);

const safeConfig = isFirebaseConfigured
  ? firebaseConfig
  : {
      apiKey: 'AIzaSyDummyKeyForOfflineModeOnly000000',
      authDomain: 'offline.firebaseapp.com',
      projectId: 'rt-lab-offline-placeholder',
      storageBucket: 'offline.appspot.com',
      messagingSenderId: '000000000000',
      appId: '1:000000000000:web:0000000000000000'
    };

const app = getApps().length > 0 ? getApps()[0] : initializeApp(safeConfig);
const databaseId = (firebaseConfig as any)?.firestoreDatabaseId;
export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

if (typeof window !== 'undefined' && isFirebaseConfigured) {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence enabled in another tab');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore persistence not supported in this browser');
    }
  });
}

export async function testConnection() {
  if (!isFirebaseConfigured) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch {
    console.warn('Firestore running in offline mode.');
  }
}

if (isFirebaseConfigured) {
  testConnection();
}
