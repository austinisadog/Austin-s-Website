const preferenceKey = "hideAustinWelcome";
const dontShowAgainCheckbox = document.getElementById("dont-show-again");

if (dontShowAgainCheckbox && localStorage.getItem(preferenceKey) === "true") {
  window.location.replace("home.html");
}

dontShowAgainCheckbox?.addEventListener("change", () => {
  localStorage.setItem(preferenceKey, dontShowAgainCheckbox.checked ? "true" : "false");
});