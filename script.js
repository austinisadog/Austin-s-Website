const preferenceKey = "hideAustinWelcome";

if (localStorage.getItem(preferenceKey) === "true") {
  window.location.replace("home.html");
}

const dontShowAgainCheckbox = document.getElementById("dont-show-again");

dontShowAgainCheckbox?.addEventListener("change", () => {
  localStorage.setItem(preferenceKey, dontShowAgainCheckbox.checked ? "true" : "false");
});