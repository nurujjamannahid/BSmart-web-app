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

// সব অ্যাভাটার বক্সে ছবি অথবা নামের প্রথম অক্ষর বসানোর ফাংশন
function renderAvatars(photoDataUrl, initial) {
  const avatars = document.querySelectorAll(".avatar");
  avatars.forEach((av) => {
    av.style.overflow = "hidden";
    if (photoDataUrl) {
      av.innerHTML = `<img src="${photoDataUrl}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: inherit;">`;
    } else {
      av.textContent = initial;
    }
  });
}

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = loginPageUrl;
    return;
  }

  const savedRole = localStorage.getItem("bsmart_user_role_" + user.uid) || "Personal workspace";
  const savedPhoto = localStorage.getItem("bsmart_user_photo_" + user.uid);
  const displayName = user.displayName || localStorage.getItem("bsmart_user_name_" + user.uid) || user.email.split("@")[0];
  const initial = displayName.charAt(0).toUpperCase();

  // ১. সাইডবার ও টপবারের তথ্য আপডেট
  const userNameEl = document.getElementById("sidebarUserName");
  const userEmailEl = document.getElementById("sidebarUserEmail");
  const topbarNameEl = document.querySelector(".topbar-profile strong");
  const topbarSubEl = document.querySelector(".topbar-profile small");

  if (userNameEl) userNameEl.textContent = displayName;
  if (userEmailEl) userEmailEl.textContent = user.email;
  if (topbarNameEl) topbarNameEl.textContent = displayName;
  if (topbarSubEl) topbarSubEl.textContent = savedRole;
  renderAvatars(savedPhoto, initial);

  // ২. My Profile পেজের তথ্য পূরণ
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

  // ৩. প্রোফাইল ছবি আপলোড ও কম্প্রেস করে সেভ করা
  const avatarInput = document.getElementById("avatarUploadInput");
  if (avatarInput) {
    avatarInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // ছবিটি 200x200 পিক্সেলে রিসাইজ করা যাতে দ্রুত লোড হয়
          const canvas = document.createElement("canvas");
          const size = 200;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");

          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          localStorage.setItem("bsmart_user_photo_" + user.uid, compressedDataUrl);
          renderAvatars(compressedDataUrl, initial);

          const toast = document.getElementById("toast");
          if (toast) {
            toast.textContent = "Profile picture updated!";
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 3000);
          }
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ৪. Save Profile বাটনে ক্লিক করলে নাম ও রোল সেভ করা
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

        if (previewName) previewName.textContent = newName;
        if (previewTag) previewTag.textContent = newRole;
        if (userNameEl) userNameEl.textContent = newName;
        if (topbarNameEl) topbarNameEl.textContent = newName;
        if (topbarSubEl) topbarSubEl.textContent = newRole;

        const currentPhoto = localStorage.getItem("bsmart_user_photo_" + user.uid);
        renderAvatars(currentPhoto, newName.charAt(0).toUpperCase());

        const toast = document.getElementById("toast");
        if (toast) {
          toast.textContent = "Profile updated successfully!";
          toast.classList.add("show");
          setTimeout(() => toast.classList.remove("show"), 3000);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to update profile.");
      }
    });
  }
});

// ৫. Logout বাটন হ্যান্ডলার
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