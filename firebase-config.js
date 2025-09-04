// Replace with your actual config
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
var firebaseConfig = {
  apiKey: "AIzaSyAhrTEd2gHDalcQl8zDUm-oAPBU4_0-Vbc",
  authDomain: "to-do-list-e41c3.firebaseapp.com",
  projectId: "to-do-list-e41c3",
  storageBucket: "to-do-list-e41c3.firebasestorage.app",
  messagingSenderId: "183713493255",
  appId: "1:183713493255:web:c3c7972905633f0fadd5a2",
  measurementId: "G-M2XYZB3BDE"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

