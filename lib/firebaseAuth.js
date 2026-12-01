import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  ADMIN_EMAILS,
  firebaseAuth,
  firestoreDb,
  googleProvider,
  isFirebaseConfigured,
} from "./firebase";
import { getDateStr } from "./formatters";

export async function syncFirebaseUserToFirestore(fbUser, fallbackName = "") {
  if (!fbUser) return null;
  const email = (fbUser.email || "").toLowerCase();
  const isDefaultAdmin = ADMIN_EMAILS.includes(email);
  const today = getDateStr(0);

  let role = isDefaultAdmin ? "admin" : "customer";
  let phone = "";
  let createdAt = today;
  let displayName =
    fbUser.displayName || fallbackName || email.split("@")[0] || "สมาชิก";

  if (firestoreDb) {
    const userRef = doc(firestoreDb, "users", fbUser.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const existing = snap.data();
      role = existing.role === "admin" || isDefaultAdmin ? "admin" : "customer";
      phone = existing.phone || "";
      createdAt = existing.createdAt || today;
      displayName = fbUser.displayName || existing.name || displayName;
    }
    await setDoc(
      userRef,
      {
        id: fbUser.uid,
        name: displayName,
        email: fbUser.email || "",
        phone,
        role,
        provider:
          fbUser.providerData?.[0]?.providerId === "google.com"
            ? "google"
            : "email",
        createdAt,
        lastLogin: today,
      },
      { merge: true }
    );
  }

  return {
    id: fbUser.uid,
    name: displayName,
    email: fbUser.email || "",
    phone,
    role,
    provider:
      fbUser.providerData?.[0]?.providerId === "google.com"
        ? "google"
        : "email",
  };
}

export async function loginWithGoogleFirebase() {
  if (!isFirebaseConfigured || !firebaseAuth || !googleProvider) {
    throw new Error("ยังไม่ได้ตั้งค่า Firebase ใน .env.local");
  }
  const cred = await signInWithPopup(firebaseAuth, googleProvider);
  return syncFirebaseUserToFirestore(cred.user);
}

export async function loginWithEmailFirebase({
  email,
  password,
  name,
  isRegister = false,
}) {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error("ยังไม่ได้ตั้งค่า Firebase ใน .env.local");
  }
  if (!email || !password) {
    throw new Error("กรุณากรอกอีเมลและรหัสผ่าน");
  }
  let cred;
  if (isRegister) {
    cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    if (name?.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
  } else {
    cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
  }
  return syncFirebaseUserToFirestore(cred.user, name);
}

export async function logoutFirebase() {
  if (firebaseAuth) {
    await signOut(firebaseAuth);
  }
}

export function subscribeFirebaseAuth(callback) {
  if (!isFirebaseConfigured || !firebaseAuth) return () => {};
  return onAuthStateChanged(firebaseAuth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    try {
      const mapped = await syncFirebaseUserToFirestore(fbUser);
      callback(mapped);
    } catch {
      callback(null);
    }
  });
}
