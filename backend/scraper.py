import requests
from bs4 import BeautifulSoup

def scrape_wikipedia(url):
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/120.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "en-US,en;q=0.9",
    }

    response = requests.get(url, headers=headers, timeout=10)
    if response.status_code == 403:
        raise Exception("403 Forbidden: Wikipedia blocked the request. Try another URL or check headers.")
    response.raise_for_status()

    soup = BeautifulSoup(response.text, "html.parser")
    title_el = soup.find("h1", {"id": "firstHeading"})
    title = title_el.text.strip() if title_el else "Untitled"

    content_div = soup.find("div", {"id": "mw-content-text"})
    if not content_div:
        return title, ""

    paragraphs = content_div.find_all("p")
    text = "\n".join([p.get_text(strip=True) for p in paragraphs if p.get_text(strip=True)])
    return title, text
