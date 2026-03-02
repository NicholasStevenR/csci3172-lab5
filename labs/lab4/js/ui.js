const setFieldState = (groupElement, messageElement, errors, successMessage = "") => {
  groupElement.classList.remove("valid", "invalid");

  if (errors.length > 0) {
    groupElement.classList.add("invalid");
    messageElement.textContent = errors[0];
    return;
  }

  if (successMessage.length > 0) {
    groupElement.classList.add("valid");
    messageElement.textContent = successMessage;
    return;
  }

  messageElement.textContent = "";
};

const clearFieldState = (groupElement, messageElement) => {
  groupElement.classList.remove("valid", "invalid");
  messageElement.textContent = "";
};

const setBanner = (bannerElement, type, message) => {
  bannerElement.classList.remove("error", "success", "info");

  if (type) {
    bannerElement.classList.add(type);
  }

  bannerElement.textContent = message;
};

export {
  clearFieldState,
  setBanner,
  setFieldState
};
