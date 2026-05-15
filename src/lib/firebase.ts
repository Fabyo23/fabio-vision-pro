import { initializeApp, getApps } from 'firebase/app';
import { getAuth, getIdToken } from 'firebase/auth';
import { initializeFirestore, getFirestore, doc, getDocFromServer } from 'firebase/firestore';
// @ts-ignore
import firebaseConfig from '../../firebase-applet-config.json';

// Singleton pattern for Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
console.log("[FABIO FIREBASE] App Initialized:", app.name);

export const auth = getAuth(app);

// Use custom database ID from config
const dbId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== "(default)" 
  ? firebaseConfig.firestoreDatabaseId 
  : undefined;

// Robust initialization with long polling to bypass potential proxy/network blocks
const initializeDb = () => {
  try {
    const instance = initializeFirestore(app, {
      experimentalForceLongPolling: true,
      // @ts-ignore
      useFetchStreams: false
    }, dbId);
    console.log("[FABIO FIREBASE] Firestore initialized with advanced settings");
    return instance;
  } catch (error) {
    console.warn("[FABIO FIREBASE] Advanced settings failed, falling back to default:", error);
    return dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
};

export const db = initializeDb();

// Diagnostic utility (non-blocking)
export const runDiagnostics = async () => {
    console.log("[FABIO FIREBASE] STARTING DIAGNOSTICS");
    try {
        const testDoc = doc(db, 'system', 'health');
        await getDocFromServer(testDoc);
        console.log("[FABIO FIREBASE] STATUS: ONLINE");
    } catch (e: any) {
        if (e.message?.includes('offline')) {
            console.error("[FABIO FIREBASE] STATUS: OFFLINE");
        } else if (e.message?.includes('permission')) {
            console.log("[FABIO FIREBASE] STATUS: ONLINE (Restricted access)");
        } else {
            console.warn("[FABIO FIREBASE] STATUS: UNKNOWN", e.message);
        }
    }
};

runDiagnostics();

export const getIdTokenWithRetry = async (user: any, forceRefresh = false) => {
  if (!user) return null;
  return await getIdToken(user, forceRefresh);
};
