import { Injectable } from '@angular/core';
import {
  initializeApp,
  getApp,
  getApps
} from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Replace these values with your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyBv9kjC8pZIOg728JyESQqoshNGcllkPCU",
  authDomain: "gestion-films-3ac87.firebaseapp.com",
  databaseURL: "https://gestion-films-3ac87-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "gestion-films-3ac87",
  storageBucket: "gestion-films-3ac87.firebasestorage.app",
  messagingSenderId: "319296991742",
  appId: "1:319296991742:web:00e34c86e9ef02b78b10af",
  measurementId: "G-CL35FPDF6L"
};

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {

  private app = getApps().length
    ? getApp()
    : initializeApp(firebaseConfig);

  auth = getAuth(this.app);
  db = getFirestore(this.app);
}
