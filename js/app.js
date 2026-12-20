
import {
  startGuestSession,
  createEmailAccount,
  loginWithEmail,
  logoutUser,
  observeAuth,
  getUserProfile,
  saveUserProfile
} from "./auth.js";

import { initSpeakingPractice } from "./speaking-practice.js";

import {
  loadProgress,
  completeLesson,
  loadLearningHistory
} from "./progress.js";

const featuredLanguages = [
  { name: "English", native: "English", emoji: "🌐", tagline: "Global conversations & confidence", status: "COMING SOON" },
  { name: "Hindi", native: "हिन्दी", emoji: "🇮🇳", tagline: "Everyday desi conversations", status: "COMING SOON" },
  { name: "Punjabi", native: "ਪੰਜਾਬੀ", emoji: "🌾", tagline: "Culture, greetings & local expressions", status: "PLAYABLE DEMO" },
  { name: "Spanish", native: "Español", emoji: "🌎", tagline: "Travel & everyday expressions", status: "COMING SOON" },
  { name: "French", native: "Français", emoji: "🥐", tagline: "Art, travel & essential phrases", status: "COMING SOON" },
  { name: "Japanese", native: "日本語", emoji: "🗾", tagline: "Culture & everyday essentials", status: "COMING SOON" }
];

const languages = [
  { name: "English", native: "English", emoji: "🌐" },
  { name: "Spanish", native: "Español", emoji: "🌎" },
  { name: "French", native: "Français", emoji: "🥐" },
  { name: "Japanese", native: "日本語", emoji: "🗾" },
  { name: "Hindi", native: "हिन्दी", emoji: "🇮🇳" },
  { name: "Punjabi", native: "ਪੰਜਾਬੀ", emoji: "🌾" },
  { name: "Bengali", native: "বাংলা", emoji: "🐯" },
  { name: "Tamil", native: "தமிழ்", emoji: "🌺" },
  { name: "Telugu", native: "తెలుగు", emoji: "🎬" },
  { name: "Marathi", native: "मराठी", emoji: "🏔️" },
  { name: "Gujarati", native: "ગુજરાતી", emoji: "🦁" },
  { name: "Kannada", native: "ಕನ್ನಡ", emoji: "🌼" },
  { name: "Malayalam", native: "മലയാളം", emoji: "🥥" },
  { name: "Odia", native: "ଓଡ଼ିଆ", emoji: "☀️" },
  { name: "Assamese", native: "অসমীয়া", emoji: "🦏" },
  { name: "Urdu", native: "اردو", emoji: "🌙" },
  { name: "Sanskrit", native: "संस्कृतम्", emoji: "📜" },
  { name: "Kashmiri", native: "कॉशुर", emoji: "🏔️" },
  { name: "Konkani", native: "कोंकणी", emoji: "🏖️" },
  { name: "Manipuri", native: "মৈতৈলোন্", emoji: "🌸" },
  { name: "Nepali", native: "नेपाली", emoji: "⛰️" },
  { name: "Bodo", native: "बड़ो", emoji: "🌿" },
  { name: "Dogri", native: "डोगरी", emoji: "🌻" },
  { name: "Maithili", native: "मैथिली", emoji: "🎨" },
  { name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", emoji: "🥁" },
  { name: "Sindhi", native: "سنڌي", emoji: "🌊" }
];

const questions = [
  {
    question: "What does “ਸਤ ਸ੍ਰੀ ਅਕਾਲ” mean?",
    answers: ["Good morning", "Hello / Greetings", "Thank you", "Good night"],
    correct: 1
  },
  {
    question: "How do you say “Thank you” in Punjabi?",
    answers: ["ਧੰਨਵਾਦ", "ਪਾਣੀ", "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", "ਚੰਗਾ"],
    correct: 0
  },
  {
    question: "What does “ਪਾਣੀ” mean?",
    answers: ["Food", "House", "Water", "Book"],
    correct: 2
  },
  {
    question: "What does “ਘਰ” mean?",
    answers: ["School", "Home / House", "Friend", "Road"],
    correct: 1
  },
  {
    question: "What does “ਦੋਸਤ” mean?",
    answers: ["Teacher", "Mother", "Friend", "Brother"],
    correct: 2
  }
];

const $ = (id) => document.getElementById(id);

const elements = {
  authOverlay: $("authOverlay"),
  authCloseButton: $("authCloseButton"),
  loginNavButton: $("loginNavButton"),
  heroStartButton: $("heroStartButton"),
  bottomStartButton: $("bottomStartButton"),
  previewAudioButton: $("previewAudioButton"),
  headerStats: $("headerStats"),
  welcomeStrip: $("welcomeStrip"),
  lessonSection: $("lesson"),
  historySection: $("history"),
  authTitle: $("authTitle"),
  authDescription: $("authDescription"),
  authActions: $("authActions"),
  profileSetupActions: $("profileSetupActions"),
  authMessage: $("authMessage"),
  nativeLanguage: $("nativeLanguage"),
  targetLanguage: $("targetLanguage"),
  displayName: $("displayName"),
  email: $("email"),
  password: $("password"),
  guestButton: $("guestButton"),
  registerButton: $("registerButton"),
  loginButton: $("loginButton"),
  savePreferencesButton: $("savePreferencesButton"),
  accountButton: $("accountButton"),

  grid: $("languageGrid"),
  xp: $("xp"),
  streak: $("streak"),
  totalXP: $("totalXP"),
  completedCount: $("completedCount"),
  historyStreak: $("historyStreak"),
  historyList: $("historyList"),

  lessonTitle: $("lessonTitle"),
  lessonSubtitle: $("lessonSubtitle"),
  question: $("question"),
  answers: $("answers"),
  feedback: $("feedback"),
  nextButton: $("nextButton"),
  progressBar: $("progressBar"),
  questionCount: $("questionCount"),

  welcomeTitle: $("welcomeTitle"),
  welcomeSubtitle: $("welcomeSubtitle")
};

let currentUser = null;
let currentProfile = null;
let selectedLanguage = "Punjabi";
let currentQuestion = 0;
let selectedAnswer = null;
let score = 0;
let answered = false;
let lessonFinished = false;
let authActionInProgress = false;
let authMode = "signup";

const LESSON_ID = "punjabi-basics-01";

function setMessage(message, type = "") {
  elements.authMessage.textContent = message;
  elements.authMessage.className = `auth-message ${type}`;
}

function setBusy(button, busy, originalText) {
  button.disabled = busy;
  button.textContent = busy ? "Please wait..." : originalText;
}

function getPreferences() {
  return {
    displayName: elements.displayName.value.trim(),
    nativeLanguage: elements.nativeLanguage.value,
    targetLanguage: elements.targetLanguage.value
  };
}

function validatePreferences() {
  const preferences = getPreferences();

  if (!preferences.nativeLanguage || !preferences.targetLanguage) {
    setMessage("Please select both languages.", "error");
    return false;
  }

  if (preferences.nativeLanguage === preferences.targetLanguage) {
    setMessage("Please choose two different languages.", "error");
    return false;
  }

  return true;
}

function populateLanguageSelects() {
  const options = [
    '<option value="">Select a language</option>',
    ...languages.map(language =>
      `<option value="${language.name}">${language.emoji} ${language.name} (${language.native})</option>`
    )
  ].join("");

  elements.nativeLanguage.innerHTML = options;
  elements.targetLanguage.innerHTML = options;
}

function showAuthOverlay(targetLanguage = "", mode = "signup") {
  authMode = mode;
  if (targetLanguage) {
    elements.targetLanguage.value = targetLanguage;
    selectedLanguage = targetLanguage;
  }
  elements.authTitle.innerHTML = mode === "login"
    ? 'Welcome back.<br><span>Your next conversation awaits.</span>'
    : 'Speak like a local.<br><span>Unlock the world.</span>';
  elements.authDescription.textContent = mode === "login"
    ? "Log in to pick up where your language journey left off."
    : "Master real conversations in 5 minutes a day—no boring grammar drills.";
  elements.registerButton.hidden = mode === "login";
  elements.guestButton.hidden = mode === "login";
  elements.authOverlay.hidden = false;
  document.body.classList.add("modal-open");
  elements.authActions.hidden = false;
  elements.profileSetupActions.hidden = true;
}

function showProfileSetup() {
  elements.authOverlay.hidden = false;
  document.body.classList.add("modal-open");
  elements.authActions.hidden = true;
  elements.profileSetupActions.hidden = false;
  setMessage("Choose your learning languages to continue.");
}

function hideAuthOverlay() {
  elements.authOverlay.hidden = true;
  document.body.classList.remove("modal-open");
  setMessage("");
}

function getFriendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "This email already has an account. Please log in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Please choose a stronger password.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account found. Please create an account first.",
    "auth/wrong-password": "Incorrect password.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/credential-already-in-use": "This email is already linked to another account. Log in to that account instead.",
    "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase.",
    "permission-denied": "Firestore permission denied. Please check your security rules."
  };

  return messages[error.code] ||
    error.message ||
    "Something went wrong. Please try again.";
}

async function showApp(user, profile) {
  currentUser = user;
  currentProfile = profile;
  elements.welcomeStrip.hidden = false;
  elements.lessonSection.hidden = false;
  elements.historySection.hidden = false;
  elements.headerStats.hidden = false;

  selectedLanguage = profile.targetLanguage || "Punjabi";

  elements.nativeLanguage.value = profile.nativeLanguage || "";
  elements.targetLanguage.value = selectedLanguage;
  elements.displayName.value = profile.displayName || "";

  elements.accountButton.textContent =
    user.isAnonymous ? "Guest · Sign out" : "Sign out";
  elements.loginNavButton.hidden = true;

  elements.welcomeTitle.textContent =
    `Welcome, ${profile.displayName || "Learner"}!`;

  elements.welcomeSubtitle.textContent =
    `Learning ${selectedLanguage} from ${profile.nativeLanguage}.`;

  hideAuthOverlay();

  renderLanguages();
  updateLessonHeading();
  await refreshLearningData();
}

async function refreshLearningData() {
  if (!currentUser) return;

  try {
    const progress = await loadProgress(currentUser.uid);

    elements.xp.textContent = progress.xp || 0;
    elements.streak.textContent = progress.streak || 0;
    elements.totalXP.textContent = `${progress.xp || 0} XP`;
    elements.completedCount.textContent =
      (progress.completedLessons || []).length;
    elements.historyStreak.textContent =
      `${progress.streak || 0} days`;

    const history = await loadLearningHistory(currentUser.uid);
    renderHistory(history);
  } catch (error) {
    console.error("Progress loading error:", error);
    elements.historyList.textContent =
      "Could not load learning history. Please refresh.";
  }
}

function renderHistory(history) {
  elements.historyList.innerHTML = "";

  if (!history.length) {
    const empty = document.createElement("p");
    empty.className = "empty-history";
    empty.textContent = "Your completed lessons will appear here.";
    elements.historyList.appendChild(empty);
    return;
  }

  history.forEach(item => {
    const row = document.createElement("article");
    row.className = "history-item";

    const details = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = item.lessonId === LESSON_ID
      ? "Punjabi — First Steps"
      : item.lessonId;

    const date = document.createElement("small");
    const completedAt = item.completedAt?.toDate?.();

    date.textContent = completedAt
      ? completedAt.toLocaleString()
      : "Recently completed";

    details.append(title, date);

    const xp = document.createElement("span");
    xp.className = "history-xp";
    xp.textContent = `+${item.earnedXP || 0} XP`;

    row.append(details, xp);
    elements.historyList.appendChild(row);
  });
}

function renderLanguages() {
  elements.grid.innerHTML = "";

  featuredLanguages.forEach(language => {
    const button = document.createElement("button");
    button.className = "language-card";
    button.type = "button";

    if (language.name === selectedLanguage) {
      button.classList.add("selected");
    }

    const emoji = document.createElement("span");
    emoji.className = "language-emoji";
    emoji.textContent = language.emoji;

    const name = document.createElement("span");
    name.className = "language-name";
    name.textContent = language.name;

    const native = document.createElement("span");
    native.className = "language-native";
    native.textContent = language.native;

    const tagline = document.createElement("span");
    tagline.className = "language-tagline";
    tagline.textContent = language.tagline;
    const status = document.createElement("span");
    status.className = "language-status";
    status.textContent = language.status;
    button.append(emoji, name, native, tagline, status);

    button.addEventListener("click", () => {
      if (!currentUser) showAuthOverlay(language.name, "signup");
      else selectLanguage(language.name);
    });

    elements.grid.appendChild(button);
  });
}

async function selectLanguage(languageName) {
  if (!currentUser) {
    showAuthOverlay(languageName, "signup");
    return;
  }
  selectedLanguage = languageName;
  elements.targetLanguage.value = languageName;

  renderLanguages();
  updateLessonHeading();

  if (currentUser) {
    try {
      currentProfile = await saveUserProfile(currentUser, {
        nativeLanguage: elements.nativeLanguage.value,
        targetLanguage: languageName,
        displayName: elements.displayName.value.trim()
      });

      elements.welcomeSubtitle.textContent =
        `Learning ${languageName} from ${currentProfile.nativeLanguage}.`;
    } catch (error) {
      console.error("Preference save error:", error);
      setMessage("Could not save language preference.", "error");
    }
  }

  $("lesson").scrollIntoView({ behavior: "smooth" });
}

function updateLessonHeading() {
  const isPunjabi = selectedLanguage === "Punjabi";

  elements.lessonTitle.textContent = isPunjabi
    ? "Try a Punjabi lesson"
    : `Explore ${selectedLanguage}`;

  elements.lessonSubtitle.textContent = isPunjabi
    ? "Learn your first Punjabi greeting."
    : "This course is coming soon. Punjabi is our first playable demo.";

  if (isPunjabi) {
    if (!lessonFinished) renderQuestion();
  } else {
    elements.question.textContent = `${selectedLanguage} course coming soon!`;
    elements.answers.innerHTML = "";
    elements.feedback.textContent =
      "We are preparing lessons for this language.";
    elements.progressBar.style.width = "0%";
    elements.questionCount.textContent = "COURSE COMING SOON";
    elements.nextButton.disabled = true;
    elements.nextButton.textContent = "Coming soon";
  }
}

function renderQuestion() {
  const item = questions[currentQuestion];

  selectedAnswer = null;
  answered = false;

  elements.questionCount.textContent =
    `QUESTION ${currentQuestion + 1} OF ${questions.length}`;

  elements.progressBar.style.width =
    `${(currentQuestion / questions.length) * 100}%`;

  elements.question.textContent = item.question;
  elements.feedback.textContent = "";
  elements.feedback.className = "feedback";

  elements.nextButton.disabled = true;
  elements.nextButton.textContent = "Check answer";

  elements.answers.innerHTML = "";

  item.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer-option";
    button.type = "button";
    button.textContent = answer;

    button.addEventListener("click", () => {
      if (answered || lessonFinished) return;

      selectedAnswer = index;

      document.querySelectorAll(".answer-option").forEach(option => {
        option.classList.remove("selected");
      });

      button.classList.add("selected");
      elements.nextButton.disabled = false;
    });

    elements.answers.appendChild(button);
  });
}

async function checkAnswer() {
  if (selectedAnswer === null || answered || lessonFinished) return;

  answered = true;

  const correctAnswer = questions[currentQuestion].correct;
  const options = document.querySelectorAll(".answer-option");

  options.forEach((option, index) => {
    option.disabled = true;

    if (index === correctAnswer) {
      option.classList.add("correct");
    }

    if (index === selectedAnswer && index !== correctAnswer) {
      option.classList.add("wrong");
    }
  });

  if (selectedAnswer === correctAnswer) {
    score++;
    elements.feedback.textContent = "🎉 Correct! You earned 10 XP.";
    elements.feedback.style.color = "#35a85b";
  } else {
    elements.feedback.textContent =
      `Not quite! Correct answer: ${questions[currentQuestion].answers[correctAnswer]}`;
    elements.feedback.style.color = "#d45b5b";
  }

  elements.nextButton.textContent =
    currentQuestion === questions.length - 1
      ? "See results"
      : "Continue";
}

async function finishLesson() {
  lessonFinished = true;
  elements.nextButton.disabled = true;
  elements.nextButton.textContent = "Saving progress...";

  elements.progressBar.style.width = "100%";
  elements.questionCount.textContent = "LESSON COMPLETED";
  elements.question.textContent = "🎊 Wonderful work!";
  elements.answers.innerHTML = "";

  try {
    const result = await completeLesson(
      currentUser.uid,
      LESSON_ID,
      score,
      questions.length
    );

    const earnedMessage = result.alreadyCompleted
      ? "This lesson was already completed. Practice again to improve, but XP is awarded only once."
      : `You earned ${result.earnedXP} XP!`;

    elements.feedback.textContent =
      `You scored ${score} out of ${questions.length}. ${earnedMessage}`;

    elements.feedback.style.color = "#35a85b";
    elements.nextButton.textContent = "Practice again";
    elements.nextButton.disabled = false;

    await refreshLearningData();
  } catch (error) {
    console.error("Lesson save error:", error);

    elements.feedback.textContent =
      "Your result could not be fully saved. Check your connection and try again.";

    elements.feedback.style.color = "#d45b5b";
    elements.nextButton.textContent = "Try saving again";
    elements.nextButton.disabled = false;
    return;
  }
}

async function handleNextButton() {
  if (lessonFinished) {
    resetLesson();
    return;
  }

  if (!answered) {
    await checkAnswer();
    return;
  }

  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    renderQuestion();
    return;
  }

  await finishLesson();
}

function resetLesson() {
  currentQuestion = 0;
  selectedAnswer = null;
  score = 0;
  answered = false;
  lessonFinished = false;

  renderQuestion();
}

async function handleGuestLogin() {
  if (!validatePreferences()) return;

  authActionInProgress = true;
  setBusy(elements.guestButton, true, "Continue as Guest →");
  setMessage("Creating your guest account...");

  try {
    const user = await startGuestSession();

    const profile = await saveUserProfile(user, getPreferences());

    await showApp(user, profile);
  } catch (error) {
    console.error(error);
    setMessage(getFriendlyError(error), "error");
  } finally {
    authActionInProgress = false;
    setBusy(elements.guestButton, false, "Continue as Guest →");
  }
}

async function handleRegistration() {
  if (!validatePreferences()) return;

  const email = elements.email.value.trim();
  const password = elements.password.value;

  if (!email || password.length < 6) {
    setMessage("Enter a valid email and a password of at least 6 characters.", "error");
    return;
  }

  authActionInProgress = true;
  setBusy(elements.registerButton, true, "Create account");
  setMessage("Creating your account...");

  try {
    const user = await createEmailAccount(
      email,
      password,
      elements.displayName.value
    );

    const profile = await saveUserProfile(user, getPreferences());

    await showApp(user, profile);
  } catch (error) {
    console.error(error);
    setMessage(getFriendlyError(error), "error");
  } finally {
    authActionInProgress = false;
    setBusy(elements.registerButton, false, "Create account");
  }
}

async function handleLogin() {
  const email = elements.email.value.trim();
  const password = elements.password.value;

  if (!email || !password) {
    setMessage("Enter your email and password.", "error");
    return;
  }

  authActionInProgress = true;
  setBusy(elements.loginButton, true, "Already have an account? Log in");
  setMessage("Signing you in...");

  try {
    const user = await loginWithEmail(email, password);
    let profile = await getUserProfile(user.uid);

    if (!profile?.nativeLanguage || !profile?.targetLanguage) {
      showProfileSetup();
      currentUser = user;
      return;
    }

    await showApp(user, profile);
  } catch (error) {
    console.error(error);
    setMessage(getFriendlyError(error), "error");
  } finally {
    authActionInProgress = false;
    setBusy(
      elements.loginButton,
      false,
      "Already have an account? Log in"
    );
  }
}

async function handleSavePreferences() {
  if (!validatePreferences() || !currentUser) return;

  setBusy(elements.savePreferencesButton, true, "Save my preferences →");

  try {
    const profile = await saveUserProfile(currentUser, getPreferences());
    await showApp(currentUser, profile);
  } catch (error) {
    console.error(error);
    setMessage(getFriendlyError(error), "error");
  } finally {
    setBusy(
      elements.savePreferencesButton,
      false,
      "Save my preferences →"
    );
  }
}

async function handleAccountButton() {
  if (!currentUser) {
    showAuthOverlay();
    return;
  }

  const confirmed = window.confirm("Do you want to sign out of Polyglot?");
  if (!confirmed) return;

  try {
    await logoutUser();
  } catch (error) {
    alert(getFriendlyError(error));
  }
}

function handleAuthState(user) {
  if (authActionInProgress) return;

  if (!user) {
    currentUser = null;
    currentProfile = null;
    elements.welcomeStrip.hidden = true;
    elements.lessonSection.hidden = true;
    elements.historySection.hidden = true;
    elements.headerStats.hidden = true;
    elements.accountButton.textContent = "Start Learning";
    elements.loginNavButton.hidden = false;
    hideAuthOverlay();
    return;
  }

  currentUser = user;

  getUserProfile(user.uid)
    .then(profile => {
      if (authActionInProgress) return;

      if (
        !profile?.nativeLanguage ||
        !profile?.targetLanguage
      ) {
        elements.displayName.value =
          profile?.displayName || user.displayName || "";

        showProfileSetup();
        return;
      }

      showApp(user, profile);
    })
    .catch(error => {
      console.error("Profile loading error:", error);
      showAuthOverlay();
      setMessage(getFriendlyError(error), "error");
    });
}

function initializeAppUI() {
  populateLanguageSelects();

  elements.guestButton.addEventListener("click", handleGuestLogin);
  elements.authCloseButton.addEventListener("click", hideAuthOverlay);
  elements.loginNavButton.addEventListener("click", () => showAuthOverlay("", "login"));
  elements.heroStartButton.addEventListener("click", () => showAuthOverlay("", "signup"));
  elements.bottomStartButton.addEventListener("click", () => showAuthOverlay("", "signup"));
  elements.authOverlay.addEventListener("click", event => {
    if (event.target === elements.authOverlay && !authActionInProgress) hideAuthOverlay();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !elements.authOverlay.hidden && !authActionInProgress) hideAuthOverlay();
  });
  elements.previewAudioButton.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
      setMessage("Audio preview is not supported by this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const greeting = new SpeechSynthesisUtterance("नमस्ते, क्या हाल है?");
    greeting.lang = "hi-IN";
    greeting.rate = 0.88;
    window.speechSynthesis.speak(greeting);
  });
  elements.registerButton.addEventListener("click", handleRegistration);
  elements.loginButton.addEventListener("click", handleLogin);
  elements.savePreferencesButton.addEventListener(
    "click",
    handleSavePreferences
  );

  elements.accountButton.addEventListener("click", handleAccountButton);
  elements.exploreButton.addEventListener("click", () => {
    $("languages").scrollIntoView({ behavior: "smooth" });
  });
  elements.nextButton.addEventListener("click", handleNextButton);

  elements.targetLanguage.addEventListener("change", () => {
    if (elements.targetLanguage.value) {
      selectedLanguage = elements.targetLanguage.value;
    }
  });

  observeAuth(handleAuthState);

  renderLanguages();
  renderQuestion();
}

initializeAppUI();
initSpeakingPractice();
