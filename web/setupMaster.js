require('dotenv').config({ path: '.env.local' });
const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { FieldValue } = require('firebase-admin/firestore');

const serviceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount)
  });
}

const auth = getAuth();
const db = getFirestore();

async function setup() {
  const email = 'arwan.d3v@gmail.com';
  const password = 'anakPSG4.';
  
  try {
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
      console.log('User already exists, updating password...');
      await auth.updateUser(userRecord.uid, { password });
    } catch (e) {
      if (e.code === 'auth/user-not-found') {
        userRecord = await auth.createUser({
          email,
          password,
          displayName: 'Arwan Owner',
        });
        console.log('Created new user');
      } else {
        throw e;
      }
    }

    await db.collection('users').doc(userRecord.uid).set({
      name: 'Arwan Owner',
      email: email,
      role: 'OWNER',
      createdAt: FieldValue.serverTimestamp()
    }, { merge: true });
    
    console.log('Master account setup complete. UID:', userRecord.uid);
  } catch (error) {
    console.error('Error setting up master account:', error);
  }
}

setup();
