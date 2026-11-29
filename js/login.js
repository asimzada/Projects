
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const unlockButton = document.getElementById("unlockButton");
const loginMessage = document.getElementById("loginMessage");

// Show or hide the password
if (togglePassword && passwordInput) {
  togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
}

// Submit login
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = passwordInput?.value || "";

    if (!password) {
      loginMessage.textContent = "Please enter the access password.";
      return;
    }

    loginMessage.textContent = "Checking password...";
    if (unlockButton) unlockButton.disabled = true;

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      let result;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (response.ok && result?.success) {
        loginMessage.textContent = "Password accepted. Opening the website...";
        window.location.replace("/Private/index.html");
        return;
      }

      loginMessage.textContent = result?.message ||
        (response.status === 401
          ? "Password is wrong. Please try again."
          : "Could not check the password. Please try again.");

      if (passwordInput) {
        passwordInput.value = "";
        passwordInput.focus();
      }
    } catch {
      loginMessage.textContent = "Could not check the password. Please try again.";
    } finally {
      if (unlockButton) unlockButton.disabled = false;
    }
  });
}
