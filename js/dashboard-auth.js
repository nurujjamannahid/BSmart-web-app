import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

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

const isSubPage = window.location.pathname.includes("/pages/");
const loginPageUrl = isSubPage ? "../index.html" : "index.html";

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = loginPageUrl;
    return;
  }

  // লোকাল স্টোরেজে সেভ করা রোল/সাবটাইটেল এবং ফায়ারবেসের আসল নাম
  const savedRole = localStorage.getItem("bsmart_user_role_" + user.uid) || "Personal workspace";
  const displayName = user.displayName || localStorage.getItem("bsmart_user_name_" + user.uid) || user.email.split("@")[0];
  const initial = displayName.charAt(0).toUpperCase();

  // ১. সাইডবার ও টপবারের নাম আপডেট
  const userNameEl = document.getElementById("sidebarUserName");
  const userEmailEl = document.getElementById("sidebarUserEmail");
  const topbarNameEl = document.querySelector(".topbar-profile strong");
  const topbarSubEl = document.querySelector(".topbar-profile small");
  const avatars = document.querySelectorAll(".avatar");

  if (userNameEl) userNameEl.textContent = displayName;
  if (userEmailEl) userEmailEl.textContent = user.email;
  if (topbarNameEl) topbarNameEl.textContent = displayName;
  if (topbarSubEl) topbarSubEl.textContent = savedRole;
  avatars.forEach((av) => (av.textContent = initial));

  // ২. My Profile পেজের ভেতরের তথ্য পূরণ করা
  const previewName = document.getElementById("profilePreviewName");
  const previewTag = document.getElementById("profilePreviewTag");
  const previewEmail = document.getElementById("profilePreviewEmail");
  const nameInput = document.getElementById("userNameInput");
  const tagInput = document.getElementById("userTagInput");

  if (previewName) previewName.textContent = displayName;
  if (previewTag) previewTag.textContent = savedRole;
  if (previewEmail) previewEmail.textContent = user.email;
  if (nameInput) nameInput.value = displayName;
  if (tagInput) tagInput.value = savedRole;

  // ৩. Save Profile বাটনে ক্লিক করলে Firebase ও LocalStorage-এ স্থায়ীভাবে সেভ করা
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const newName = nameInput.value.trim();
      const newRole = tagInput.value.trim() || "Personal workspace";

      if (!newName) return;

      try {
        await updateProfile(user, { displayName: newName });
        localStorage.setItem("bsmart_user_name_" + user.uid, newName);
        localStorage.setItem("bsmart_user_role_" + user.uid, newRole);

        // সাথে সাথে স্ক্রিনে আপডেট দেখানো
        if (previewName) previewName.textContent = newName;
        if (previewTag) previewTag.textContent = newRole;
        if (userNameEl) userNameEl.textContent = newName;
        if (topbarNameEl) topbarNameEl.textContent = newName;
        if (topbarSubEl) topbarSubEl.textContent = newRole;
        avatars.forEach((av) => (av.textContent = newName.charAt(0).toUpperCase()));

        const toast = document.getElementById("toast");
        if (toast) {
          toast.textContent = "Profile updated successfully!";
          toast.classList.add("show");
          setTimeout(() => toast.classList.remove("show"), 3000);
        } else {
          alert("Profile updated successfully!");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to update profile.");
      }
    });
  }
});

// ৪. পেজের যেকোনো Logout বাটনে (সাইডবার বা প্রোফাইল কার্ড) ক্লিক করলে লগআউট হওয়া
document.addEventListener("click", async (e) => {
  const logoutBtn = e.target.closest("#logoutButton, .logout-trigger");
  if (logoutBtn) {
    e.preventDefault();
    try {
      await signOut(auth);
      window.location.href = loginPageUrl;
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }
});