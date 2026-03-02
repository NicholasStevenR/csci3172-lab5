import {
  normalizeEmail,
  normalizeUsername,
  toLowerAscii,
  trimEdges
} from "./data.js";

const reservedUsernames = new Set(["admin", "root", "system", "test"]);

const isDigitCode = (code) => code >= 48 && code <= 57;
const isUpperCode = (code) => code >= 65 && code <= 90;
const isLowerCode = (code) => code >= 97 && code <= 122;
const isLetterCode = (code) => isUpperCode(code) || isLowerCode(code);

const isWhitespaceCode = (code) => code <= 32;

const specialCharacters = new Set([
  "!", "@", "#", "$", "%", "^", "&", "*", "(", ")",
  "-", "_", "=", "+", "[", "]", "{", "}", ";", ":",
  ",", ".", "?", "/", "\\", "|", "~", "`"
]);

const containsCharacter = (value, target) => {
  for (let index = 0; index < value.length; index += 1) {
    if (value[index] === target) {
      return true;
    }
  }

  return false;
};

const containsSubstring = (value, target) => {
  if (target.length === 0 || target.length > value.length) {
    return false;
  }

  for (let start = 0; start <= value.length - target.length; start += 1) {
    let match = true;

    for (let offset = 0; offset < target.length; offset += 1) {
      if (value[start + offset] !== target[offset]) {
        match = false;
        break;
      }
    }

    if (match) {
      return true;
    }
  }

  return false;
};

const splitEmail = (emailValue) => {
  let atCount = 0;
  let atIndex = -1;

  for (let index = 0; index < emailValue.length; index += 1) {
    if (emailValue[index] === "@") {
      atCount += 1;
      atIndex = index;
    }
  }

  if (atCount !== 1 || atIndex <= 0 || atIndex >= emailValue.length - 1) {
    return null;
  }

  let local = "";
  let domain = "";

  for (let index = 0; index < atIndex; index += 1) {
    local += emailValue[index];
  }

  for (let index = atIndex + 1; index < emailValue.length; index += 1) {
    domain += emailValue[index];
  }

  return { local, domain };
};

const splitDomainLabels = (domain) => {
  const labels = [];
  let currentLabel = "";

  for (let index = 0; index < domain.length; index += 1) {
    const char = domain[index];

    if (char === ".") {
      labels.push(currentLabel);
      currentLabel = "";
    } else {
      currentLabel += char;
    }
  }

  labels.push(currentLabel);
  return labels;
};

const validateEmailInput = (rawEmail, existingEmailsSet) => {
  const errors = [];
  const email = trimEdges(rawEmail);

  if (email.length === 0) {
    errors.push("Email is required.");
    return errors;
  }

  const split = splitEmail(email);

  if (!split) {
    errors.push("Email must include one @ symbol and valid local/domain parts.");
    return errors;
  }

  const { local, domain } = split;

  if (local.length === 0 || domain.length === 0) {
    errors.push("Email local and domain parts cannot be empty.");
  }

  if (local[0] === "." || local[local.length - 1] === ".") {
    errors.push("Email local part cannot start or end with a dot.");
  }

  let previousDot = false;

  for (let index = 0; index < local.length; index += 1) {
    const char = local[index];
    const code = local.charCodeAt(index);
    const isAllowedSymbol = char === "." || char === "_" || char === "-" || char === "+";

    if (!isLetterCode(code) && !isDigitCode(code) && !isAllowedSymbol) {
      errors.push("Email local part contains unsupported characters.");
      break;
    }

    if (char === "." && previousDot) {
      errors.push("Email local part cannot contain consecutive dots.");
      break;
    }

    previousDot = char === ".";
  }

  if (!containsCharacter(domain, ".")) {
    errors.push("Email domain must include a top-level domain.");
  }

  const labels = splitDomainLabels(domain);

  for (const label of labels) {
    if (label.length === 0) {
      errors.push("Email domain labels cannot be empty.");
      break;
    }

    if (label[0] === "-" || label[label.length - 1] === "-") {
      errors.push("Email domain labels cannot start or end with a hyphen.");
      break;
    }

    for (let index = 0; index < label.length; index += 1) {
      const code = label.charCodeAt(index);
      const isHyphen = label[index] === "-";

      if (!isLetterCode(code) && !isDigitCode(code) && !isHyphen) {
        errors.push("Email domain contains unsupported characters.");
        break;
      }
    }

    if (errors.length > 0) {
      break;
    }
  }

  const tld = labels[labels.length - 1] ?? "";

  if (tld.length < 2 || tld.length > 8) {
    errors.push("Email top-level domain must be 2 to 8 characters.");
  }

  for (let index = 0; index < tld.length; index += 1) {
    if (!isLetterCode(tld.charCodeAt(index))) {
      errors.push("Email top-level domain must contain only letters.");
      break;
    }
  }

  const normalizedEmail = normalizeEmail(email);

  if (existingEmailsSet.has(normalizedEmail)) {
    errors.push("That email is already registered.");
  }

  return errors;
};

const validateUsernameInput = (rawUsername, usersMap) => {
  const errors = [];
  const username = trimEdges(rawUsername);

  if (username.length === 0) {
    errors.push("Username is required.");
    return errors;
  }

  if (username.length < 3 || username.length > 24) {
    errors.push("Username must be between 3 and 24 characters.");
  }

  if (isDigitCode(username.charCodeAt(0))) {
    errors.push("Username cannot begin with a number.");
  }

  let includesLetter = false;
  let previousUnderscore = false;

  for (let index = 0; index < username.length; index += 1) {
    const char = username[index];
    const code = username.charCodeAt(index);
    const isUnderscore = char === "_";

    if (isLetterCode(code)) {
      includesLetter = true;
    }

    if (!isLetterCode(code) && !isDigitCode(code) && !isUnderscore) {
      errors.push("Username may only use letters, numbers, and underscore.");
      break;
    }

    if (isUnderscore && previousUnderscore) {
      errors.push("Username cannot contain consecutive underscores.");
      break;
    }

    previousUnderscore = isUnderscore;
  }

  if (!includesLetter) {
    errors.push("Username must include at least one letter.");
  }

  const normalized = normalizeUsername(username);

  if (reservedUsernames.has(normalized)) {
    errors.push("That username is reserved.");
  }

  if (usersMap.has(normalized)) {
    errors.push("That username already exists.");
  }

  return errors;
};

const hasLongRepeatedRun = (value, runLength) => {
  if (value.length === 0) {
    return false;
  }

  let runCount = 1;

  for (let index = 1; index < value.length; index += 1) {
    if (value[index] === value[index - 1]) {
      runCount += 1;
      if (runCount >= runLength) {
        return true;
      }
    } else {
      runCount = 1;
    }
  }

  return false;
};

const validatePasswordInput = (rawPassword, rawUsername) => {
  const errors = [];
  const password = `${rawPassword ?? ""}`;
  const normalizedPassword = toLowerAscii(password);

  if (password.length === 0) {
    errors.push("Password is required.");
    return errors;
  }

  if (password.length < 12) {
    errors.push("Password must be at least 12 characters long.");
  }

  let hasUpper = false;
  let hasLower = false;
  let hasDigit = false;
  let hasSpecial = false;
  let hasWhitespace = false;

  for (let index = 0; index < password.length; index += 1) {
    const char = password[index];
    const code = password.charCodeAt(index);

    if (isUpperCode(code)) {
      hasUpper = true;
    } else if (isLowerCode(code)) {
      hasLower = true;
    } else if (isDigitCode(code)) {
      hasDigit = true;
    } else if (specialCharacters.has(char)) {
      hasSpecial = true;
    }

    if (isWhitespaceCode(code)) {
      hasWhitespace = true;
    }
  }

  if (!hasUpper) {
    errors.push("Password must include at least one uppercase letter.");
  }

  if (!hasLower) {
    errors.push("Password must include at least one lowercase letter.");
  }

  if (!hasDigit) {
    errors.push("Password must include at least one number.");
  }

  if (!hasSpecial) {
    errors.push("Password must include at least one special character.");
  }

  if (hasWhitespace) {
    errors.push("Password cannot contain spaces.");
  }

  const normalizedUsername = normalizeUsername(rawUsername);

  if (normalizedUsername.length >= 3 && containsSubstring(normalizedPassword, normalizedUsername)) {
    errors.push("Password cannot contain your username.");
  }

  if (hasLongRepeatedRun(password, 4)) {
    errors.push("Password cannot repeat the same character 4 times in a row.");
  }

  const weakWords = ["password", "qwerty", "letmein", "welcome"];

  for (const weakWord of weakWords) {
    if (containsSubstring(normalizedPassword, weakWord)) {
      errors.push("Password contains a common weak phrase.");
      break;
    }
  }

  return errors;
};

const validateConfirmPasswordInput = (password, confirmPassword) => {
  const errors = [];

  if (`${confirmPassword ?? ""}`.length === 0) {
    errors.push("Confirm Password is required.");
    return errors;
  }

  if (`${password ?? ""}` !== `${confirmPassword ?? ""}`) {
    errors.push("Confirm Password must match Password.");
  }

  return errors;
};

const validateLoginInputs = (rawIdentifier, rawPassword) => {
  const errors = new Map();
  const identifier = trimEdges(rawIdentifier);
  const password = `${rawPassword ?? ""}`;

  if (identifier.length === 0) {
    errors.set("loginIdentifier", ["Username or Email is required."]);
  }

  if (password.length === 0) {
    errors.set("loginPassword", ["Password is required."]);
  }

  return errors;
};

const resolveUsernameFromIdentifier = (identifier, usersMap) => {
  const cleanedIdentifier = trimEdges(identifier);

  if (cleanedIdentifier.length === 0) {
    return "";
  }

  if (containsCharacter(cleanedIdentifier, "@")) {
    const normalizedTargetEmail = normalizeEmail(cleanedIdentifier);

    for (const [normalizedUsername, record] of usersMap) {
      if (normalizeEmail(record.email) === normalizedTargetEmail) {
        return normalizedUsername;
      }
    }

    return "";
  }

  return normalizeUsername(cleanedIdentifier);
};

export {
  containsCharacter,
  resolveUsernameFromIdentifier,
  validateConfirmPasswordInput,
  validateEmailInput,
  validateLoginInputs,
  validatePasswordInput,
  validateUsernameInput
};
