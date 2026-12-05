import {
  initializeApp,
  getApps,
  getApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAU1ziME0VK6MmHtb8ULvu9aJTszyIYxTY",
  authDomain: "bsmart-415e8.firebaseapp.com",
  projectId: "bsmart-415e8",
  storageBucket: "bsmart-415e8.firebasestorage.app",
  messagingSenderId: "823194416440",
  appId: "1:823194416440:web:c0803c9a5a0d95196bbdcd",
  measurementId: "G-T0DRF6JF6N"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const isSubPage = window.location.pathname.includes("/pages/");
const loginPageUrl = isSubPage ? "../index.html" : "index.html";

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

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (toast) {
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
  }
}

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = loginPageUrl;
    return;
  }

  const userDocRef = doc(db, "users", user.uid);
  let userData = {};

  try {
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      userData = docSnap.data();
    } else {
      userData = {
        displayName: user.displayName || user.email.split("@")[0],
        email: user.email,
        role: "Personal workspace",
        photoBase64: "",
        updatedAt: serverTimestamp()
      };
      await setDoc(userDocRef, userData);
    }
  } catch (err) {
    console.error("Firestore read error:", err);
  }

  const displayName = userData.displayName || user.displayName || user.email.split("@")[0];
  const savedRole = userData.role || "Personal workspace";
  let savedPhoto = userData.photoBase64 || "";
  const initial = displayName.charAt(0).toUpperCase();

  const userNameEl = document.getElementById("sidebarUserName");
  const userEmailEl = document.getElementById("sidebarUserEmail");
  const topbarNameEl = document.querySelector(".topbar-profile strong");
  const topbarSubEl = document.querySelector(".topbar-profile small");

  if (userNameEl) userNameEl.textContent = displayName;
  if (userEmailEl) userEmailEl.textContent = user.email;
  if (topbarNameEl) topbarNameEl.textContent = displayName;
  if (topbarSubEl) topbarSubEl.textContent = savedRole;
  renderAvatars(savedPhoto, initial);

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

  const avatarInput = document.getElementById("avatarUploadInput");
  if (avatarInput) {
    avatarInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;

      showToast("Uploading picture to Firebase...");

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement("canvas");
          const size = 200;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");

          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.8);

          try {
            await setDoc(
              userDocRef,
              { photoBase64: compressedDataUrl, updatedAt: serverTimestamp() },
              { merge: true }
            );
            savedPhoto = compressedDataUrl;
            renderAvatars(compressedDataUrl, initial);
            showToast("Profile picture saved to Firebase!");
          } catch (err) {
            console.error("Photo save error:", err);
            alert("Failed to save picture to Firebase.");
          }
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const newName = nameInput.value.trim();
      const newRole = tagInput.value.trim() || "Personal workspace";
      if (!newName) return;
try {
        await updateProfile(user, { displayName: newName });
        await setDoc(
          userDocRef,
          {
            displayName: newName,
            role: newRole,
            email: user.email,
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );

        if (previewName) previewName.textContent = newName;
        if (previewTag) previewTag.textContent = newRole;
        if (userNameEl) userNameEl.textContent = newName;
        if (topbarNameEl) topbarNameEl.textContent = newName;
        if (topbarSubEl) topbarSubEl.textContent = newRole;
        renderAvatars(savedPhoto, newName.charAt(0).toUpperCase());

        showToast("All changes saved to Firebase!");
      } catch (err) {
        console.error("Profile save error:", err);
        alert("Failed to save profile to Firebase.");
      }
    });
  }
});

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