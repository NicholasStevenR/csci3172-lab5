import {
  LabValidationError,
  getLastRegisteredUser,
  loadAttemptsMap,
  loadUsersObject,
  saveAttemptsMap,
  createUsersMap,
  normalizeUsername,
  trimEdges
} from "./data.js";
import {
  resolveUsernameFromIdentifier,
  validateLoginInputs
} from "./validation.js";
import {
  clearFieldState,
  setBanner,
  setFieldState
} from "./ui.js";

const loginForm = document.getElementById("loginForm");
const loginBanner = document.getElementById("loginBanner");

const fieldMeta = {
  loginIdentifier: {
    input: document.getElementById("loginIdentifier"),
    group: document.getElementById("loginIdGroup"),
    message: document.getElementById("loginIdentifierMessage")
  },
  loginPassword: {
    input: document.getElementById("loginPassword"),
    group: document.getElementById("loginPasswordGroup"),
    message: document.getElementById("loginPasswordMessage")
  }
};

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;

const readLoginValues = () => {
  const formData = new FormData(loginForm);
  const entries = Object.fromEntries(formData.entries());
  const {
    loginIdentifier = "",
    loginPassword = ""
  } = entries;

  return {
    loginIdentifier,
    loginPassword
  };
};

const getAttemptRecord = (attemptsMap, key) => attemptsMap.get(key) ?? {
  count: 0,
  lastFailedAt: 0,
  lockedUntil: 0
};

const isRecordLocked = (record) => Date.now() < record.lockedUntil;

const toCountdownText = (milliseconds) => {
  const safeMilliseconds = milliseconds > 0 ? milliseconds : 0;
  const totalSeconds = Math.ceil(safeMilliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - (minutes * 60);

  return `${minutes}m ${seconds}s`;
};

const paintLoginFieldErrors = (fieldErrors) => {
  for (const fieldName of Object.keys(fieldMeta)) {
    const metadata = fieldMeta[fieldName];
    const errors = fieldErrors.get(fieldName) ?? [];

    setFieldState(metadata.group, metadata.message, errors, "");
  }
};

const clearLoginFieldStates = () => {
  for (const fieldName of Object.keys(fieldMeta)) {
    const metadata = fieldMeta[fieldName];
    clearFieldState(metadata.group, metadata.message);
  }
};

const registerFailedAttempt = (attemptsMap, key) => {
  const previous = getAttemptRecord(attemptsMap, key);
  const nextCount = previous.count + 1;
  const now = Date.now();

  const nextRecord = {
    count: nextCount,
    lastFailedAt: now,
    lockedUntil: 0
  };

  if (nextCount >= MAX_ATTEMPTS) {
    nextRecord.lockedUntil = now + LOCK_DURATION_MS;
    nextRecord.count = 0;
  }

  attemptsMap.set(key, nextRecord);
  saveAttemptsMap(attemptsMap);

  return nextRecord;
};

const clearAttemptRecord = (attemptsMap, key) => {
  attemptsMap.delete(key);
  saveAttemptsMap(attemptsMap);
};

const prefillIdentifier = () => {
  const queryParams = new URLSearchParams(window.location.search);
  const queryUser = trimEdges(queryParams.get("user") ?? "");
  const rememberedUser = getLastRegisteredUser();
  const preferred = queryUser.length > 0 ? queryUser : rememberedUser;

  if (preferred.length > 0) {
    fieldMeta.loginIdentifier.input.value = preferred;
  }
};

const validateRealtimeLoginField = (fieldName) => {
  const { loginIdentifier, loginPassword } = readLoginValues();
  const fieldErrors = validateLoginInputs(loginIdentifier, loginPassword);
  const metadata = fieldMeta[fieldName];
  const errors = fieldErrors.get(fieldName) ?? [];

  setFieldState(metadata.group, metadata.message, errors, "");
};

const attachLoginListeners = () => {
  for (const fieldName of Object.keys(fieldMeta)) {
    const metadata = fieldMeta[fieldName];

    metadata.input.addEventListener("input", () => {
      validateRealtimeLoginField(fieldName);
      setBanner(loginBanner, "", "");
    });

    metadata.input.addEventListener("blur", () => {
      validateRealtimeLoginField(fieldName);
    });
  }
};

const handleSuccessfulLogin = (usernameRecord, attemptsMap, resolvedUsernameKey) => {
  clearAttemptRecord(attemptsMap, resolvedUsernameKey);
  clearLoginFieldStates();

  setBanner(
    loginBanner,
    "success",
    `Login successful. Welcome back, ${usernameRecord.username}.`
  );

  console.log(`[Lab4] Login success for user: ${usernameRecord.username}`);
};

const handleInvalidCredential = (attemptsMap, attemptKey) => {
  const nextRecord = registerFailedAttempt(attemptsMap, attemptKey);

  if (nextRecord.lockedUntil > Date.now()) {
    const lockMilliseconds = nextRecord.lockedUntil - Date.now();

    setBanner(
      loginBanner,
      "error",
      `Too many failed attempts. Try again in ${toCountdownText(lockMilliseconds)}.`
    );

    return;
  }

  const remaining = MAX_ATTEMPTS - nextRecord.count;
  const attemptMessage = remaining > 0
    ? `Invalid credentials. ${remaining} attempt(s) remaining before temporary lock.`
    : "Invalid credentials.";

  setBanner(loginBanner, "error", attemptMessage);
};

const handleLoginSubmit = (event) => {
  event.preventDefault();
  setBanner(loginBanner, "", "");

  try {
    const { loginIdentifier, loginPassword } = readLoginValues();
    const fieldErrors = validateLoginInputs(loginIdentifier, loginPassword);

    if (fieldErrors.size > 0) {
      throw new LabValidationError("Login validation failed.", fieldErrors);
    }

    const usersMap = createUsersMap(loadUsersObject());
    const attemptsMap = loadAttemptsMap();

    const resolvedUsernameKey = resolveUsernameFromIdentifier(loginIdentifier, usersMap);
    const attemptKey = resolvedUsernameKey.length > 0
      ? resolvedUsernameKey
      : normalizeUsername(loginIdentifier);

    const record = getAttemptRecord(attemptsMap, attemptKey);

    if (isRecordLocked(record)) {
      const lockMilliseconds = record.lockedUntil - Date.now();
      setBanner(
        loginBanner,
        "error",
        `Account is temporarily locked. Try again in ${toCountdownText(lockMilliseconds)}.`
      );
      return;
    }

    if (!usersMap.has(resolvedUsernameKey)) {
      handleInvalidCredential(attemptsMap, attemptKey);
      console.warn(`[Lab4] Login failed for unknown identifier: ${trimEdges(loginIdentifier)}`);
      return;
    }

    const usernameRecord = usersMap.get(resolvedUsernameKey);

    if (`${usernameRecord.password}` !== `${loginPassword}`) {
      handleInvalidCredential(attemptsMap, attemptKey);
      console.warn(`[Lab4] Login failed due to incorrect password for user: ${usernameRecord.username}`);
      return;
    }

    handleSuccessfulLogin(usernameRecord, attemptsMap, attemptKey);
  } catch (error) {
    if (error instanceof LabValidationError) {
      paintLoginFieldErrors(error.fieldErrors);
      setBanner(loginBanner, "error", "Please complete all required login fields.");
      return;
    }

    setBanner(loginBanner, "error", "Unexpected error occurred while logging in.");
    console.error("[Lab4] Runtime login error:", error);
  }
};

const initLoginPage = () => {
  if (!loginForm) {
    return;
  }

  prefillIdentifier();
  attachLoginListeners();

  loginForm.addEventListener("submit", handleLoginSubmit);

  setBanner(
    loginBanner,
    "info",
    "Use a valid username/email and matching password from the users JSON object."
  );
};

initLoginPage();
