const themeStorageKey = 'austins-website-theme';
let initialTheme = 'dark';

try {
    initialTheme = localStorage.getItem(themeStorageKey) === 'light' ? 'light' : 'dark';
} catch (error) {
    console.warn('Could not load the saved theme preference:', error);
}

document.documentElement.dataset.theme = initialTheme;

window.setWebsiteTheme = function (theme) {
    document.documentElement.dataset.theme = theme;

    try {
        localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
        console.error('Could not save the theme preference:', error);
    }
};

window.updateThemeToggles = function () {
    const lightModeEnabled = document.documentElement.dataset.theme === 'light';
    const targetMode = lightModeEnabled ? 'dark' : 'light';

    document.querySelectorAll('#theme-toggle').forEach(button => {
        button.setAttribute('aria-label', `Switch to ${targetMode} mode`);
        button.setAttribute('title', `Switch to ${targetMode} mode`);
    });
};

document.addEventListener('DOMContentLoaded', window.updateThemeToggles);
document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;

    const themeToggle = event.target.closest('#theme-toggle');
    if (!themeToggle) return;

    const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    window.setWebsiteTheme(nextTheme);
    window.updateThemeToggles();
});
