const STORAGE_KEYS = {
  users: "lab4_users_json_object",
  attempts: "lab4_login_attempts",
  lastRegistered: "lab4_last_registered"
};

const defaultUsersObject = {
  nsteven: {
    email: "nsteven@dal.ca",
    password: "Nicholas#3172A"
  },
  cedarFox: {
    email: "cedar.fox@example.com",
    password: "CedarTrail#912"
  },
  harborOwl: {
    email: "harbor.owl@example.com",
    password: "HarborLight#552"
  }
};

class LabValidationError extends Error {
  constructor(message, fieldErrors = new Map()) {
    super(message);
    this.name = "LabValidationError";
    this.fieldErrors = fieldErrors;
  }
}

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

const trimEdges = (value = "") => {
  let start = 0;
  let end = value.length - 1;

  while (start <= end && value.charCodeAt(start) <= 32) {
    start += 1;
  }

  while (end >= start && value.charCodeAt(end) <= 32) {
    end -= 1;
  }

  let out = "";
  for (let index = start; index <= end; index += 1) {
    out += value[index];
  }

  return out;
};

const toLowerAscii = (value = "") => {
  let out = "";

  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);

    if (code >= 65 && code <= 90) {
      out += String.fromCharCode(code + 32);
    } else {
      out += value[index];
    }
  }

  return out;
};

const normalizeUsername = (username = "") => toLowerAscii(trimEdges(username));

const normalizeEmail = (email = "") => toLowerAscii(trimEdges(email));

const cloneUsersObject = (usersObject) => {
  const clone = {};
  const usernames = Object.keys(usersObject);

  for (const username of usernames) {
    const record = usersObject[username];

    if (isObject(record)) {
      clone[username] = {
        email: `${record.email ?? ""}`,
        password: `${record.password ?? ""}`
      };
    }
  }

  return clone;
};

const isValidUserRecord = (record) => isObject(record)
  && typeof record.email === "string"
  && typeof record.password === "string";

const isValidUsersObject = (usersObject) => {
  if (!isObject(usersObject)) {
    return false;
  }

  for (const username of Object.keys(usersObject)) {
    if (!isValidUserRecord(usersObject[username])) {
      return false;
    }
  }

  return true;
};

const parseJsonSafely = (raw, fallbackValue) => {
  if (typeof raw !== "string") {
    return fallbackValue;
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    return fallbackValue;
  }
};

const saveUsersObject = (usersObject) => {
  const safeUsers = cloneUsersObject(usersObject);
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(safeUsers));
};

const loadUsersObject = () => {
  const fallback = cloneUsersObject(defaultUsersObject);
  const storedRaw = localStorage.getItem(STORAGE_KEYS.users);
  const parsed = parseJsonSafely(storedRaw, fallback);

  if (!isValidUsersObject(parsed)) {
    saveUsersObject(fallback);
    return fallback;
  }

  return cloneUsersObject(parsed);
};

const createUsersMap = (usersObject) => {
  const usersMap = new Map();

  for (const username of Object.keys(usersObject)) {
    const userRecord = usersObject[username];
    const normalizedUsername = normalizeUsername(username);

    usersMap.set(normalizedUsername, {
      username,
      email: trimEdges(userRecord.email),
      password: `${userRecord.password}`
    });
  }

  return usersMap;
};

const createEmailSet = (usersMap) => {
  const emails = new Set();

  for (const [, record] of usersMap) {
    emails.add(normalizeEmail(record.email));
  }

  return emails;
};

const loadAttemptsMap = () => {
  const attemptsRaw = localStorage.getItem(STORAGE_KEYS.attempts);
  const parsed = parseJsonSafely(attemptsRaw, {});
  const map = new Map();

  if (!isObject(parsed)) {
    return map;
  }

  for (const key of Object.keys(parsed)) {
    const attemptRecord = parsed[key];

    if (isObject(attemptRecord)) {
      const { count = 0, lastFailedAt = 0, lockedUntil = 0 } = attemptRecord;

      map.set(key, {
        count: Number.isFinite(count) ? count : 0,
        lastFailedAt: Number.isFinite(lastFailedAt) ? lastFailedAt : 0,
        lockedUntil: Number.isFinite(lockedUntil) ? lockedUntil : 0
      });
    }
  }

  return map;
};

const saveAttemptsMap = (attemptsMap) => {
  const serialized = {};

  for (const [key, value] of attemptsMap) {
    serialized[key] = {
      count: Number.isFinite(value.count) ? value.count : 0,
      lastFailedAt: Number.isFinite(value.lastFailedAt) ? value.lastFailedAt : 0,
      lockedUntil: Number.isFinite(value.lockedUntil) ? value.lockedUntil : 0
    };
  }

  localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(serialized));
};

const rememberLastRegisteredUser = (username) => {
  localStorage.setItem(STORAGE_KEYS.lastRegistered, trimEdges(username));
};

const getLastRegisteredUser = () => trimEdges(localStorage.getItem(STORAGE_KEYS.lastRegistered) ?? "");

export {
  LabValidationError,
  createEmailSet,
  createUsersMap,
  getLastRegisteredUser,
  loadAttemptsMap,
  loadUsersObject,
  normalizeEmail,
  normalizeUsername,
  rememberLastRegisteredUser,
  saveAttemptsMap,
  saveUsersObject,
  toLowerAscii,
  trimEdges
};
