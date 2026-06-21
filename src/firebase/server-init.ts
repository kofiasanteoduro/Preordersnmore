
'use server';

import { initializeApp, getApps, App, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// This is a global cache for the initialized app and db instances.
let app: App | null = null;
let adminDb: Firestore | null = null;

// Use a static name to prevent re-initialization on every hot reload.
const appName = 'admin-app-instance';

function initializeAdminApp() {
  // If already initialized, do nothing.
  if (adminDb) {
    return;
  }

  // Check if the app is already initialized to avoid re-initialization.
  const existingApp = getApps().find(a => a.name === appName);
  if (existingApp) {
    app = existingApp;
  } else {
    try {
      console.log('[server-init] Attempting to initialize Firebase Admin SDK...');
      app = initializeApp({
        credential: applicationDefault(),
      }, appName);
      console.log('[server-init] Firebase Admin SDK initialized successfully.');
    } catch (error: any) {
       console.error('[server-init] CRITICAL: Failed to initialize Firebase Admin SDK. Server Actions requiring database access will likely fail.', error.message);
       // Do not throw here. This allows the Next.js server to start even if ADC are not configured.
       // The error will be caught and thrown at runtime when getAdminDb() is called.
    }
  }
  
  // If the app was successfully initialized, get the Firestore instance.
  if (app) {
    adminDb = getFirestore(app);
  }
}

// The app is no longer initialized when this module is loaded.
// It will be initialized on first use inside getAdminDb().

/**
 * Returns the initialized Firestore admin instance.
 * This function will throw an error at runtime if the Admin SDK failed to initialize,
 * ensuring that server actions fail gracefully instead of crashing the whole app on startup.
 */
export async function getAdminDb(): Promise<Firestore> {
  // If adminDb is not available, it means initialization hasn't happened yet.
  if (!adminDb) {
    // Initialize on first use, not at server startup.
    initializeAdminApp();
    
    // If it's still not available after trying to initialize, we throw a clear error.
    if (!adminDb) {
        throw new Error('Firebase Admin SDK is not initialized. This is likely because Application Default Credentials are not configured in your environment. Server actions requiring database access cannot proceed.');
    }
  }
  return adminDb;
}
