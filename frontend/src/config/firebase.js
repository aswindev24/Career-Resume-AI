import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBwj-u6wGS7bG_5nB9fc1NvwQH6_uMvbX4",
    authDomain: "career-ai-1f4fa.firebaseapp.com",
    projectId: "career-ai-1f4fa",
    storageBucket: "career-ai-1f4fa.firebasestorage.app",
    messagingSenderId: "448966347148",
    appId: "1:448966347148:web:a4e7d4f7a0437d4d60eea9",
    measurementId: "G-Z99HC85193"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;