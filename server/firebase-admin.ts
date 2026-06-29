import 'server-only';
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

/**
 * Server-only Firebase Admin singleton, lazily initialized so the build
 * does not require credentials at import time. The service account lives in
 * FIREBASE_SERVICE_ACCOUNT (server env only).
 */
let _app: App | undefined;

function app(): App {
  if (_app) return _app;
  const existing = getApps()[0];
  if (existing) return (_app = existing);

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set.');
  _app = initializeApp({ credential: cert(JSON.parse(raw)) });
  return _app;
}

export function adminAuth(): Auth {
  return getAuth(app());
}

export function adminDb(): Firestore {
  return getFirestore(app());
}
