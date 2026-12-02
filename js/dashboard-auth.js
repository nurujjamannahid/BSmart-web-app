import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// আপনার Firebase configuration (login.js থেকে নেওয়া)
const firebaseConfig = {
  apiKey: "AIzaSyAU1ziME0VK6MmHtb8ULvu9aJTszyIYxTY",
  authDomain: "bsmart-415e8.firebaseapp.com",
  projectId: "bsmart-415e8",
  storageBucket: "bsmart-415e8.firebasestorage.app",
  messagingSenderId: "823194416440",
  appId: "1:823194416440:web:c0803c9a5a0d95196bbdcd",
  measurementId: "G-T0DRF6JF6N"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// লগইন পেজের সঠিক পাথ নির্ধারণ (pages ফোল্ডারের ভেতরে বা বাইরে)
const isSubPage = window.location.pathname.includes("/pages/");
const loginPageUrl = isSubPage ? "../index.html" : "index.html";

// ১. ইউজার লগইন করা আছে কি না চেক করা এবং সাইডবারে নাম/ইমেইল দেখানো
onAuthStateChanged(auth, (user) => {
  if (!user) {
    // লগইন করা না থাকলে সরাসরি লগইন পেজে পাঠিয়ে দেবে
    window.location.href = loginPageUrl;
    return;
  }

  // ইউজারের নাম ও ইমেইল সাইডবারে আপডেট করা
  const userNameEl = document.getElementById("sidebarUserName");
  const userEmailEl = document.getElementById("sidebarUserEmail");
  const avatars = document.querySelectorAll(".avatar");

  const displayName = user.displayName || user.email.split("@")[0];

  if (userNameEl) userNameEl.textContent = displayName;
  if (userEmailEl) userEmailEl.textContent = user.email;
  avatars.forEach((avatar) => {
    avatar.textContent = displayName.charAt(0).toUpperCase();
  });
});

// ২. Logout বাটনে ক্লিক করলে Firebase থেকে সাইন-আউট করা
const logoutButton = document.getElementById("logoutButton");
if (logoutButton) {
  logoutButton.addEventListener("click", async () => {
    try {
      await signOut(auth);
      window.location.href = loginPageUrl;
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
    }
  });
}