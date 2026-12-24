function getHeaderUrl() {
    const currentScript =
        document.currentScript ||
        document.querySelector('script[src*="header.js"]');

    if (currentScript && currentScript.src) {
        return new URL('header.html', currentScript.src).href;
    }

    return 'header.html';
}

const externalLinksPreferenceKey = 'austins-website-external-links-new-tab';
let openExternalLinksInNewTab = true;

try {
    openExternalLinksInNewTab = localStorage.getItem(externalLinksPreferenceKey) !== 'false';
} catch (error) {
    console.warn('Could not load the external link preference:', error);
}

const localHeader = `
<h3>Austin's Website</h3>
<a href="home.html"><p>Home</p></a>
<a href="my-games.html"><p>My Games</p></a>
<a href="roblox.html"><p>Roblox</p></a>
<a href="minecraft.html"><p>Minecraft</p></a>
<a href="scratch.html"><p>Scratch</p></a>
<button id="theme-toggle" type="button" aria-label="Switch to light mode" title="Switch to light mode">
  <svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4"></circle>
    <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>
  </svg>
  <svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"></path>
  </svg>
</button>
<label class="external-links-toggle">
  <input id="external-links-toggle" type="checkbox" checked>
  <span>Open links in new tabs</span>
</label>`;

function updateExternalLinksToggle() {
    const control = document.getElementById('external-links-toggle');
    if (control) control.checked = openExternalLinksInNewTab;
}

document.addEventListener('change', event => {
    if (
        !(event.target instanceof HTMLInputElement) ||
        event.target.id !== 'external-links-toggle'
    ) {
        return;
    }

    openExternalLinksInNewTab = event.target.checked;
    try {
        localStorage.setItem(
            externalLinksPreferenceKey,
            String(openExternalLinksInNewTab)
        );
    } catch (error) {
        console.error('Could not save the external link preference:', error);
    }
});

document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest('a[href]');
    if (!link) return;

    const destination = new URL(link.href, window.location.href);
    if (
        !['http:', 'https:'].includes(destination.protocol) ||
        destination.origin === window.location.origin
    ) {
        return;
    }

    link.target = openExternalLinksInNewTab ? '_blank' : '_self';
    if (openExternalLinksInNewTab) {
        link.relList.add('noopener');
    }
}, true);

function renderHeader(data, headerUrl) {
    const header = document.getElementById('main-header');
    if (!header) return;

    header.innerHTML = data;
    window.updateThemeToggles();
    updateExternalLinksToggle();

    const siteRootPath = new URL('.', headerUrl).pathname;
    const currentPath = window.location.pathname.startsWith(siteRootPath)
        ? window.location.pathname.slice(siteRootPath.length)
        : window.location.pathname.replace(/^\/+/, '');
    const currentSegments = currentPath
        .toLowerCase()
        .split('/')
        .filter(Boolean)
        .map(segment => segment.replace(/\.html?$/i, ''));

    const links = header.querySelectorAll('a');

    links.forEach(link => {
        const pTag = link.querySelector('p');
        const hrefAttr = link.getAttribute('href');
        const resolvedHref = hrefAttr ? new URL(hrefAttr, headerUrl) : null;

        if (resolvedHref && !hrefAttr.startsWith('http')) {
            link.href = resolvedHref.href;
        }

        const targetPath = resolvedHref && resolvedHref.pathname.startsWith(siteRootPath)
            ? resolvedHref.pathname.slice(siteRootPath.length)
            : resolvedHref ? resolvedHref.pathname.replace(/^\/+/, '') : '';
        const targetSegments = targetPath
            .toLowerCase()
            .split('/')
            .filter(Boolean)
            .map(segment => segment.replace(/\.html?$/i, ''));
        const currentTopSection = currentSegments[0] === 'index'
            ? 'home'
            : currentSegments[0];
        const targetTopSection = targetSegments[0] === 'index'
            ? 'home'
            : targetSegments[0];
        const isHomePage = currentSegments.length === 0;
        const isMatch = Boolean(
            targetSegments.length &&
            (
                currentTopSection === targetTopSection ||
                (isHomePage && targetTopSection === 'home')
            )
        );

        const fontWeight = isMatch ? '700' : '400';
        link.style.setProperty('font-weight', fontWeight, 'important');
        link.style.setProperty('text-decoration', 'none', 'important');
        if (isMatch) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
        if (pTag) {
            pTag.style.setProperty('font-weight', fontWeight, 'important');
            pTag.style.setProperty('text-decoration', 'none', 'important');
        }
    });
}

const headerUrl = getHeaderUrl();

if (window.location.protocol === 'file:') {
    renderHeader(localHeader, headerUrl);
} else {
    fetch(headerUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} loading header.html`);
            }
            return response.text();
        })
        .then(data => renderHeader(data, headerUrl))
        .catch(error => console.error('Error loading header:', error));
}