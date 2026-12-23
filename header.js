function getHeaderUrl() {
    const currentScript =
        document.currentScript ||
        document.querySelector('script[src*="header.js"]');

    if (currentScript && currentScript.src) {
        return new URL('header.html', currentScript.src).href;
    }

    return 'header.html';
}

const localHeader = `
<h3>Austin's Website</h3>
<a href="home.html"><p>Home</p></a>
<a href="my-games.html"><p>My Games</p></a>
<a href="roblox.html"><p>Roblox</p></a>
<a href="minecraft.html"><p>Minecraft</p></a>
<a href="scratch.html"><p>Scratch</p></a>`;

function renderHeader(data, headerUrl) {
    const header = document.getElementById('main-header');
    if (!header) return;

    header.innerHTML = data;

    // Example: "/my-games/roblox/" -> ["my-games", "roblox"]
    const segments = window.location.pathname
        .toLowerCase()
        .split('/')
        .filter(Boolean);

    const topSection = segments[0] || '';
    const links = header.querySelectorAll('a');

    links.forEach(link => {
        const pTag = link.querySelector('p');
        const hrefAttr = link.getAttribute('href');
        const resolvedHref = hrefAttr ? new URL(hrefAttr, headerUrl) : null;
        const linkText = link.textContent.trim().toLowerCase();
        const slug = linkText.replace(/\s+/g, '-');
        const compactTopSection = topSection.replace(/[\s-]+/g, '');
        const compactText = linkText.replace(/[\s-]+/g, '');

        if (resolvedHref && !hrefAttr.startsWith('http')) {
            link.href = resolvedHref.href;
        }

        let isMatch = false;

        if (
            resolvedHref &&
            resolvedHref.protocol === window.location.protocol &&
            resolvedHref.host === window.location.host
        ) {
            const targetSegments = resolvedHref.pathname
                .toLowerCase()
                .split('/')
                .filter(Boolean);

            if (targetSegments.length === 0 && segments.length === 0) {
                isMatch = true;
            } else if (targetSegments.length === 1 && topSection === targetSegments[0]) {
                isMatch = true;
            } else if (targetSegments.length > 1 && targetSegments.join('/') === segments.join('/')) {
                isMatch = true;
            }
        } else if (linkText) {
            if (compactText === 'mygames') {
                isMatch = compactTopSection === 'mygames';
            } else {
                isMatch = topSection === slug;
            }
        }

        const decoration = isMatch ? 'underline' : 'none';
        link.style.setProperty('text-decoration', decoration, 'important');
        if (pTag) {
            pTag.style.setProperty('text-decoration', decoration, 'important');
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