const username = 'austinisadog';
const searchInput = document.getElementById('studio-search');
const studioGrid = document.getElementById('studio-grid');
const studioCount = document.getElementById('studio-count');
const studioError = document.getElementById('studio-error');
let studios = [];

function createStudioCard(studio) {
    const card = document.createElement('a');
    card.className = 'studio-card';
    card.href = `https://scratch.mit.edu/studios/${studio.id}`;
    card.target = '_blank';
    card.rel = 'noopener';

    if (studio.image) {
        const image = document.createElement('img');
        image.src = studio.image;
        image.alt = '';
        image.loading = 'lazy';
        image.addEventListener('error', () => image.remove(), { once: true });
        card.appendChild(image);
    }

    const title = document.createElement('h2');
    title.textContent = studio.title || 'Untitled studio';
    card.appendChild(title);
    return card;
}

function renderStudios() {
    const query = searchInput.value.trim().toLowerCase();
    const matchingStudios = studios.filter(studio =>
        (studio.title || '').toLowerCase().includes(query)
    );

    studioGrid.replaceChildren(...matchingStudios.map(createStudioCard));
    studioCount.textContent = query
        ? `${matchingStudios.length} of ${studios.length} studios`
        : `${studios.length} studios`;

    if (matchingStudios.length === 0) {
        const emptyMessage = document.createElement('p');
        emptyMessage.textContent = query ? 'No studios match that search.' : 'No public studios found.';
        studioGrid.appendChild(emptyMessage);
    }
}

async function loadStudios() {
    try {
        const response = await fetch('../scratch-data.json', { cache: 'no-store' });
        if (!response.ok) {
            throw new Error(`Scratch data returned HTTP ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data.studios)) {
            throw new Error('Scratch data did not include a studio list.');
        }

        studios = data.studios;
        renderStudios();
    } catch (error) {
        console.error('Could not load curated Scratch studios:', error);
        studioCount.textContent = '';
        studioError.textContent = 'Could not load studios right now. Try again later or visit my Scratch profile.';
        const profileLink = document.createElement('a');
        profileLink.href = `https://scratch.mit.edu/users/${encodeURIComponent(username)}/`;
        profileLink.textContent = ' Open Scratch profile';
        profileLink.target = '_blank';
        profileLink.rel = 'noopener';
        studioError.appendChild(profileLink);
        studioError.hidden = false;
    }
}

searchInput.addEventListener('input', renderStudios);
loadStudios();
