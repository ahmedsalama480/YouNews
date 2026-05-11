import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBpt_Wd3Y5PIiEzwdTLU4_F695WASS29m4",
  authDomain: "younews-e1fde.firebaseapp.com",
  databaseURL: "https://younews-e1fde-default-rtdb.firebaseio.com",
  projectId: "younews-e1fde",
  storageBucket: "younews-e1fde.firebasestorage.app",
  messagingSenderId: "82534075719",
  appId: "1:82534075719:web:e2888d5c085320d7001062",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export default app;
export { ref, set, get, push, query, orderByChild, limitToLast } from "firebase/database";