
import { db } from "./firebase-config.js";

import {
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  runTransaction,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

function localDateKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function yesterdayKey() {
  const date = new Date();
  date.setDate(date.getDate() - 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const defaultProgress = {
  xp: 0,
  streak: 0,
  completedLessons: [],
  lastActiveDate: null
};

export async function loadProgress(uid) {
  const ref = doc(db, "userProgress", uid);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return { ...defaultProgress };
  }

  return {
    ...defaultProgress,
    ...snapshot.data()
  };
}

export async function savePreferences(uid, preferences) {
  const ref = doc(db, "profiles", uid);

  await setDoc(ref, {
    ...preferences,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function completeLesson(uid, lessonId, score, totalQuestions) {
  const progressRef = doc(db, "userProgress", uid);
  const today = localDateKey();
  const yesterday = yesterdayKey();

  const result = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(progressRef);

    const oldProgress = snapshot.exists()
      ? snapshot.data()
      : { ...defaultProgress };

    const completedLessons = oldProgress.completedLessons || [];

    if (completedLessons.includes(lessonId)) {
      return {
        alreadyCompleted: true,
        xp: oldProgress.xp || 0,
        streak: oldProgress.streak || 0,
        earnedXP: 0
      };
    }

    const earnedXP = score * 10;

    let streak = oldProgress.streak || 0;

    if (oldProgress.lastActiveDate !== today) {
      streak =
        oldProgress.lastActiveDate === yesterday
          ? streak + 1
          : 1;
    }

    const newProgress = {
      uid,
      xp: (oldProgress.xp || 0) + earnedXP,
      streak,
      completedLessons: [...completedLessons, lessonId],
      lastActiveDate: today,
      updatedAt: serverTimestamp()
    };

    transaction.set(progressRef, newProgress, { merge: true });

    return {
      alreadyCompleted: false,
      xp: newProgress.xp,
      streak,
      earnedXP
    };
  });

  if (!result.alreadyCompleted) {
    const historyRef = collection(
      db,
      "lessonHistory",
      uid,
      "entries"
    );

    await addDoc(historyRef, {
      lessonId,
      score,
      totalQuestions,
      earnedXP: result.earnedXP,
      completedAt: serverTimestamp()
    });
  }

  return result;
}

export async function loadLearningHistory(uid) {
  const historyRef = collection(
    db,
    "lessonHistory",
    uid,
    "entries"
  );

  const historyQuery = query(
    historyRef,
    orderBy("completedAt", "desc"),
    limit(10)
  );

  const snapshot = await getDocs(historyQuery);

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}
