const USER_ID = "4028879744";

// Build domains via .join(".") so nothing gets replaced
const roproxyGames = ["games", "roproxy", "com"].join(".");
const robloxGames = ["games", "roblox", "com"].join(".");
const roproxyThumbs = ["thumbnails", "roproxy", "com"].join(".");
const robloxThumbs = ["thumbnails", "roblox", "com"].join(".");
const robloxWeb = ["www", "roblox", "com"].join(".");

async function fetchJsonWithFallback(urls) {
  let lastError;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function fetchThumbnails(universeIds) {
  if (!universeIds.length) return {};
  const idsParam = universeIds.join(",");
  const path = `/v1/games/icons?universeIds=${idsParam}&returnPolicy=PlaceHolder&size=512x512&format=Png&isCircular=false`;
  const target = `https://${robloxThumbs}${path}`;

  try {
    const data = await fetchJsonWithFallback([
      `https://${roproxyThumbs}${path}`,
      `https://allorigins.win{encodeURIComponent(target)}`,
      `https://corsproxy.io{encodeURIComponent(target)}`
    ]);

    const map = {};
    (data.data || []).forEach(item => {
      if (item.imageUrl) map[item.targetId] = item.imageUrl;
    });
    return map;
  } catch {
    return {};
  }
}

async function loadRobloxGames() {
  const container = document.getElementById("roblox-games");
  if (!container) return;

  const gamesPath = `/v2/users/${USER_ID}/games?accessFilter=2&limit=50`;
  const targetGamesUrl = `https://${robloxGames}${gamesPath}`;

  try {
    const result = await fetchJsonWithFallback([
      `https://${roproxyGames}${gamesPath}`,
      `https://allorigins.win{encodeURIComponent(targetGamesUrl)}`,
      `https://corsproxy.io{encodeURIComponent(targetGamesUrl)}`
    ]);

    const games = result.data || [];
    if (!games.length) {
      container.innerHTML = `<p style="color:#94a3b8; text-align:center;">No public games found.</p>`;
      return;
    }

    const thumbs = await fetchThumbnails(games.map(g => g.id));

    container.innerHTML = `
      <div class="rbx-grid">
        ${games.map(game => {
          const gameLink = `https://${robloxWeb}/games/${game.rootPlace.id}`;
          const img = thumbs[game.id];
          const visits = (game.placeVisits || 0).toLocaleString();
          const visitLabel = visits === "1" ? "visit" : "visits";
          const description = game.description
            ? `<p class="rbx-desc">${game.description}</p>`
            : "";
          return `
            <a class="rbx-card" href="${gameLink}" target="_blank" rel="noopener">
              ${img
                ? `<img class="rbx-thumb" src="${img}" alt="" loading="lazy">`
                : `<span class="rbx-placeholder">No thumbnail yet</span>`}
              <div class="rbx-body">
                <h3 class="rbx-title">${game.name}</h3>
                ${description}
                <div class="rbx-stats">
                  <span>${visits} ${visitLabel}</span>
                  <span class="rbx-play">Play on Roblox &rarr;</span>
                </div>
              </div>
            </a>
          `;
        }).join("")}
      </div>
    `;
  } catch (err) {
    console.error("Roblox fetch error:", err);
    container.innerHTML = `<p style="color:#f87171; text-align:center;">Could not load Roblox games.</p>`;
  }
}

loadRobloxGames();
