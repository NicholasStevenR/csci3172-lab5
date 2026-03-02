import {
  LabValidationError,
  createEmailSet,
  createUsersMap,
  loadUsersObject,
  rememberLastRegisteredUser,
  saveUsersObject,
  trimEdges
} from "./data.js";
import {
  validateConfirmPasswordInput,
  validateEmailInput,
  validatePasswordInput,
  validateUsernameInput
} from "./validation.js";
import {
  clearFieldState,
  setBanner,
  setFieldState
} from "./ui.js";

const registrationForm = document.getElementById("registrationForm");
const registrationBanner = document.getElementById("registrationBanner");

const fieldMeta = {
  email: {
    input: document.getElementById("email"),
    group: document.getElementById("emailGroup"),
    message: document.getElementById("emailMessage"),
    success: "Email looks valid."
  },
  username: {
    input: document.getElementById("username"),
    group: document.getElementById("usernameGroup"),
    message: document.getElementById("usernameMessage"),
    success: "Username is available."
  },
  password: {
    input: document.getElementById("password"),
    group: document.getElementById("passwordGroup"),
    message: document.getElementById("passwordMessage"),
    success: "Password strength checks passed."
  },
  confirmPassword: {
    input: document.getElementById("confirmPassword"),
    group: document.getElementById("confirmPasswordGroup"),
    message: document.getElementById("confirmPasswordMessage"),
    success: "Passwords match."
  }
};

const activeRegistrationErrors = new Set();

const readRegistrationValues = () => {
  const formData = new FormData(registrationForm);
  const entries = Object.fromEntries(formData.entries());
  const {
    email = "",
    username = "",
    password = "",
    confirmPassword = ""
  } = entries;

  return {
    email,
    username,
    password,
    confirmPassword
  };
};

const getValidationContext = () => {
  const usersObject = loadUsersObject();
  const usersMap = createUsersMap(usersObject);
  const emailSet = createEmailSet(usersMap);

  return {
    usersObject,
    usersMap,
    emailSet
  };
};

const buildRegistrationRules = (values, usersMap, emailSet) => {
  const {
    email,
    username,
    password,
    confirmPassword
  } = values;

  return new Map([
    ["email", () => validateEmailInput(email, emailSet)],
    ["username", () => validateUsernameInput(username, usersMap)],
    ["password", () => validatePasswordInput(password, username)],
    ["confirmPassword", () => validateConfirmPasswordInput(password, confirmPassword)]
  ]);
};

const runRegistrationValidation = (values, usersMap, emailSet) => {
  const rules = buildRegistrationRules(values, usersMap, emailSet);
  const fieldErrors = new Map();

  for (const [fieldName, validationRule] of rules) {
    const errors = validationRule();

    if (errors.length > 0) {
      fieldErrors.set(fieldName, errors);
    }
  }

  return fieldErrors;
};

const applyFieldErrors = (fieldErrors) => {
  activeRegistrationErrors.clear();

  for (const fieldName of Object.keys(fieldMeta)) {
    const metadata = fieldMeta[fieldName];
    const errors = fieldErrors.get(fieldName) ?? [];

    if (errors.length > 0) {
      for (const error of errors) {
        activeRegistrationErrors.add(error);
      }
    }

    setFieldState(metadata.group, metadata.message, errors, metadata.success);
  }
};

const clearRegistrationFieldStates = () => {
  for (const fieldName of Object.keys(fieldMeta)) {
    const metadata = fieldMeta[fieldName];
    clearFieldState(metadata.group, metadata.message);
  }
};

const validateAndPaintSingleField = (fieldName) => {
  try {
    const values = readRegistrationValues();
    const { usersMap, emailSet } = getValidationContext();
    const rules = buildRegistrationRules(values, usersMap, emailSet);
    const singleRule = rules.get(fieldName);

    if (!singleRule) {
      return;
    }

    const errors = singleRule();
    const metadata = fieldMeta[fieldName];
    setFieldState(metadata.group, metadata.message, errors, metadata.success);

    if (fieldName === "password") {
      const confirmErrors = rules.get("confirmPassword")();
      setFieldState(
        fieldMeta.confirmPassword.group,
        fieldMeta.confirmPassword.message,
        confirmErrors,
        fieldMeta.confirmPassword.success
      );
    }
  } catch (error) {
    setBanner(registrationBanner, "error", "Could not validate field at this time.");
    console.error("[Lab4] Registration field validation error:", error);
  }
};

const attachRealtimeListeners = () => {
  for (const fieldName of Object.keys(fieldMeta)) {
    const metadata = fieldMeta[fieldName];

    metadata.input.addEventListener("input", () => {
      validateAndPaintSingleField(fieldName);
      setBanner(registrationBanner, "", "");
    });

    metadata.input.addEventListener("blur", () => {
      validateAndPaintSingleField(fieldName);
    });
  }
};

const registerNewUser = (values, usersObject) => {
  const cleanedUsername = trimEdges(values.username);

  usersObject[cleanedUsername] = {
    email: trimEdges(values.email),
    password: `${values.password}`
  };

  saveUsersObject(usersObject);
  rememberLastRegisteredUser(cleanedUsername);

  const updatedUsersMap = createUsersMap(usersObject);
  const registeredUsernames = new Set(updatedUsersMap.keys());

  console.log(`[Lab4] Registration success for username: ${cleanedUsername}`);
  console.log(`[Lab4] Current user count: ${registeredUsernames.size}`);

  return cleanedUsername;
};

const handleRegistrationSubmit = (event) => {
  event.preventDefault();
  setBanner(registrationBanner, "", "");

  try {
    const values = readRegistrationValues();
    const { usersObject, usersMap, emailSet } = getValidationContext();
    const fieldErrors = runRegistrationValidation(values, usersMap, emailSet);

    if (fieldErrors.size > 0) {
      throw new LabValidationError("Registration validation failed.", fieldErrors);
    }

    const registeredUsername = registerNewUser(values, usersObject);

    clearRegistrationFieldStates();
    registrationForm.reset();

    const loginAnchor = document.querySelector('a[href="login.html"]');
    loginAnchor.href = `login.html?user=${encodeURIComponent(registeredUsername)}`;

    setBanner(
      registrationBanner,
      "success",
      `You've been successfully registered as ${registeredUsername}. Continue to Login.`
    );
  } catch (error) {
    if (error instanceof LabValidationError) {
      applyFieldErrors(error.fieldErrors);

      const uniqueErrorList = [...activeRegistrationErrors];
      setBanner(registrationBanner, "error", uniqueErrorList[0] ?? "Please fix the highlighted fields.");

      console.warn("[Lab4] Registration validation errors:", uniqueErrorList);
      return;
    }

    setBanner(registrationBanner, "error", "Unexpected error occurred while registering. Try again.");
    console.error("[Lab4] Registration failed due to runtime error:", error);
  }
};

const initRegistrationPage = () => {
  if (!registrationForm) {
    return;
  }

  attachRealtimeListeners();
  registrationForm.addEventListener("submit", handleRegistrationSubmit);

  setBanner(registrationBanner, "info", "Fill in all fields to register a new account.");
};

initRegistrationPage();
