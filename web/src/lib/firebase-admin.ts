import * as admin from 'firebase-admin';

let privateKey = process.env.FIREBASE_PRIVATE_KEY || '';
if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
  privateKey = privateKey.slice(1, -1);
}
privateKey = privateKey.replace(/\\n/g, '\n');

// @ts-ignore
if (!admin.apps.length) {
  try {
    // @ts-ignore
    admin.initializeApp({
      // @ts-ignore
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

// @ts-ignore
export const adminDb = admin.firestore();
// @ts-ignore
export const adminAuth = admin.auth();
