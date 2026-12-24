import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen


USERNAME = "austinisadog"
API_BASE = "https://api.scratch.mit.edu"
PAGE_SIZE = 40
REPOSITORY_ROOT = Path(__file__).resolve().parents[1]


def fetch_json(url):
    request = Request(
        url,
        headers={
            "Accept": "application/json",
            "User-Agent": "AustinWebsiteScratchDataUpdater/1.0",
        },
    )
    with urlopen(request, timeout=30) as response:
        return json.load(response)


def fetch_studios():
    studios = []
    offset = 0

    while True:
        query = urlencode({"limit": PAGE_SIZE, "offset": offset})
        page = fetch_json(
            f"{API_BASE}/users/{USERNAME}/studios/curate?{query}"
        )
        if not isinstance(page, list):
            raise ValueError("Scratch returned an unexpected studio list.")

        for studio in page:
            if not isinstance(studio, dict) or not isinstance(studio.get("id"), int):
                raise ValueError("Scratch returned an invalid studio.")

            title = studio.get("title")
            studios.append(
                {
                    "id": studio["id"],
                    "title": title if isinstance(title, str) else "",
                    "image": studio.get("image")
                    if isinstance(studio.get("image"), str)
                    else None,
                }
            )

        if len(page) < PAGE_SIZE:
            return studios
        offset += PAGE_SIZE


def main():
    user = fetch_json(f"{API_BASE}/users/{USERNAME}")
    profile = user.get("profile") if isinstance(user, dict) else None
    if (
        not isinstance(profile, dict)
        or not isinstance(profile.get("bio"), str)
        or not isinstance(profile.get("status"), str)
    ):
        raise ValueError("Scratch returned an unexpected profile.")

    data = {
        "profile": {
            "bio": profile["bio"],
            "status": profile["status"],
        },
        "studios": fetch_studios(),
    }
    output = REPOSITORY_ROOT / "scratch-data.json"
    output.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Updated profile and {len(data['studios'])} curated studios.")


if __name__ == "__main__":
    main()
