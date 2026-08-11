// import { initializeApp } from "firebase/app";
// import { getFunctions } from "firebase/functions";

// const firebaseConfig = {
//   // your Firebase Web App config
  
// };

// const app = initializeApp(firebaseConfig);

// export const functions = getFunctions(app);

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDtvD0H9LteYUMz66kM23y8uzrwVIcugbc",
  authDomain: "reschedule-b4092.firebaseapp.com",
  projectId: "reschedule-b4092",
  storageBucket: "reschedule-b4092.firebasestorage.app",
  messagingSenderId: "640824212318",
  appId: "1:640824212318:web:86b1fda33f7b3f5e95adcf",
  measurementId: "G-EY4FTFNEV7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const functions  = getFunctions(app);
export const auth = getAuth(app);
connectFunctionsEmulator(functions, "127.0.0.1", 5001);