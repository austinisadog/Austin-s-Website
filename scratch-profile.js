const bioElement = document.getElementById('scratch-bio');
const statusElement = document.getElementById('scratch-status');
const loadStatus = document.getElementById('scratch-profile-load-status');

async function updateScratchProfile() {
    try {
        const response = await fetch('scratch-data.json', { cache: 'no-store' });

        if (!response.ok) {
            throw new Error(`Scratch data returned HTTP ${response.status}`);
        }

        const data = await response.json();
        if (
            !data.profile ||
            typeof data.profile.bio !== 'string' ||
            typeof data.profile.status !== 'string'
        ) {
            throw new Error('Scratch data did not include the profile fields.');
        }

        bioElement.textContent = data.profile.bio;
        statusElement.textContent = data.profile.status;
    } catch (error) {
        console.error('Could not update the Scratch profile:', error);
        loadStatus.textContent = 'Could not refresh the latest Scratch profile details.';
        loadStatus.hidden = false;
    }
}

updateScratchProfile();
