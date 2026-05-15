import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

// Use a robust way to load config that works in dev and when bundled to CJS
const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

// Initialize Firebase Admin
let app;
if (!admin.apps.length) {
  app = admin.initializeApp({
    projectId: firebaseConfig.projectId,
  });
} else {
  app = admin.app();
}

// Ensure server uses the same Firestore database ID as the frontend app
const dbId = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== "(default)" 
  ? firebaseConfig.firestoreDatabaseId 
  : undefined;

export const db = dbId ? getFirestore(app, dbId) : getFirestore(app);
export const auth = admin.auth();
