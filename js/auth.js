
import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  EmailAuthProvider,
  linkWithCredential,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

export function observeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid) {
  const ref = doc(db, "profiles", uid);
  const snapshot = await getDoc(ref);

  return snapshot.exists() ? snapshot.data() : null;
}

export async function saveUserProfile(user, preferences = {}) {
  if (!user) throw new Error("User is not authenticated.");

  const ref = doc(db, "profiles", user.uid);
  const existing = await getDoc(ref);
  const oldData = existing.exists() ? existing.data() : {};

  const profile = {
    uid: user.uid,
    displayName:
      preferences.displayName ||
      oldData.displayName ||
      user.displayName ||
      (user.isAnonymous ? "Guest Learner" : "Learner"),
    nativeLanguage:
      preferences.nativeLanguage || oldData.nativeLanguage || "",
    targetLanguage:
      preferences.targetLanguage || oldData.targetLanguage || "",
    accountType: user.isAnonymous ? "guest" : "email",
    updatedAt: serverTimestamp()
  };

  if (!existing.exists()) {
    profile.createdAt = serverTimestamp();
  }

  await setDoc(ref, profile, { merge: true });

  return { ...oldData, ...profile };
}

export async function startGuestSession() {
  const result = await signInAnonymously(auth);
  return result.user;
}

export async function createEmailAccount(email, password, displayName = "") {
  let user;

  if (auth.currentUser?.isAnonymous) {
    const credential = EmailAuthProvider.credential(email, password);
    const result = await linkWithCredential(auth.currentUser, credential);
    user = result.user;
  } else {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    user = result.user;
  }

  if (displayName.trim()) {
    await updateProfile(user, {
      displayName: displayName.trim()
    });
  }

  return user;
}

export async function loginWithEmail(email, password) {
  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return result.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export { auth };
