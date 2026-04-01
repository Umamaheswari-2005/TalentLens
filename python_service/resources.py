import time
import urllib.parse
from urllib.parse import parse_qs, unquote, urlparse

import requests
from bs4 import BeautifulSoup


API_HEADERS = {"User-Agent": "TalentLens/1.0"}
HTML_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
    )
}


def dedupe_resources(items, limit):
    seen = set()
    output = []

    for item in items:
        link = item.get("link", "").strip()
        if not link or link in seen:
            continue

        seen.add(link)
        output.append(item)

        if len(output) >= limit:
            break

    return output


def extract_real_url(href):
    if "uddg=" in href:
        return unquote(parse_qs(urlparse(href).query).get("uddg", [href])[0])
    return href


def fetch_duckduckgo(query, retries=2):
    results = []

    for _attempt in range(retries):
        try:
            url = (
                "https://api.duckduckgo.com/?q="
                + urllib.parse.quote(query)
                + "&format=json&no_html=1&skip_disambig=1"
            )
            response = requests.get(url, timeout=8, headers=API_HEADERS)
            data = response.json()

            if data.get("AbstractURL") and data.get("AbstractText"):
                results.append({
                    "title": f"{data.get('Heading', query)} - {data.get('AbstractSource', 'Reference')}",
                    "link": data["AbstractURL"],
                    "snippet": data["AbstractText"][:120],
                    "type": "article"
                })

            for item in data.get("RelatedTopics", [])[:2]:
                if isinstance(item, dict) and item.get("FirstURL") and item.get("Text"):
                    results.append({
                        "title": item["Text"][:80],
                        "link": item["FirstURL"],
                        "snippet": item["Text"][:120],
                        "type": "article"
                    })
            break
        except Exception:
            time.sleep(1)

    if len(results) < 2:
        for _attempt in range(retries):
            try:
                response = requests.get(
                    "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote(query),
                    timeout=12,
                    headers=HTML_HEADERS
                )
                soup = BeautifulSoup(response.text, "html.parser")

                for anchor in soup.select("a.result__a")[:10]:
                    real_url = extract_real_url(anchor.get("href", ""))

                    if not real_url.startswith("http"):
                        continue

                    if any(domain in real_url for domain in ["duckduckgo.com", "youtube.com", "youtu.be"]):
                        continue

                    title = anchor.get_text(strip=True)
                    parent = anchor.find_parent(class_="result__body") or anchor.find_parent()
                    snippet_node = parent.find(class_="result__snippet") if parent else None
                    snippet = snippet_node.get_text(strip=True)[:120] if snippet_node else ""

                    if title and not any(existing["link"] == real_url for existing in results):
                        results.append({
                            "title": title,
                            "link": real_url,
                            "snippet": snippet,
                            "type": "article"
                        })

                    if len(results) >= 3:
                        break
                break
            except Exception:
                time.sleep(1)

    for _attempt in range(retries):
        try:
            youtube_query = urllib.parse.quote(f"{query} tutorial youtube")
            response = requests.get(
                f"https://html.duckduckgo.com/html/?q={youtube_query}",
                timeout=12,
                headers={"User-Agent": "Mozilla/5.0"}
            )
            soup = BeautifulSoup(response.text, "html.parser")

            for anchor in soup.select("a.result__a")[:15]:
                real_url = extract_real_url(anchor.get("href", ""))

                if "youtube.com/watch" in real_url or "youtu.be/" in real_url:
                    results.append({
                        "title": "▶ " + anchor.get_text(strip=True),
                        "link": real_url,
                        "snippet": "Video tutorial on YouTube",
                        "type": "video"
                    })
                    break
            break
        except Exception:
            time.sleep(1)

    return dedupe_resources(results, 4)


def fetch_certifications(skill, retries=2):
    results = []
    query = f"{skill} course certification coursera OR udemy OR linkedin learning OR edx"

    for _attempt in range(retries):
        try:
            response = requests.get(
                "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote(query),
                timeout=12,
                headers=HTML_HEADERS
            )
            soup = BeautifulSoup(response.text, "html.parser")

            for anchor in soup.select("a.result__a")[:15]:
                real_url = extract_real_url(anchor.get("href", ""))
                title = anchor.get_text(strip=True)

                if any(provider in real_url.lower() for provider in [
                    "coursera.org",
                    "udemy.com",
                    "linkedin.com/learning",
                    "edx.org",
                    "pluralsight.com",
                    "udacity.com"
                ]):
                    parent = anchor.find_parent(class_="result__body") or anchor.find_parent()
                    snippet_node = parent.find(class_="result__snippet") if parent else None
                    snippet = snippet_node.get_text(strip=True)[:120] if snippet_node else ""

                    if not any(existing["link"] == real_url for existing in results):
                        results.append({
                            "title": "🎓 " + title,
                            "link": real_url,
                            "snippet": snippet,
                            "type": "course"
                        })

                if len(results) >= 2:
                    break

            if results:
                break
        except Exception:
            time.sleep(1)

    return dedupe_resources(results, 2)


def fetch_skill_resources(skill, query):
    live_results = fetch_duckduckgo(f"{query} tutorial learn")
    certifications = fetch_certifications(skill)

    tutorials = [item for item in live_results if item.get("type") == "article"]
    videos = [item for item in live_results if item.get("type") == "video"]

    return {
        "tutorials": dedupe_resources(tutorials, 3),
        "videos": dedupe_resources(videos, 1),
        "certs": dedupe_resources(certifications, 2)
    }


def fetch_all_skill_resources(gaps):
    all_resources = {}

    for gap in gaps:
        skill = gap.get("skill", "").strip()
        if not skill:
            continue

        query = gap.get("search_query") or f"{skill} tutorial"
        all_resources[skill] = fetch_skill_resources(skill, query)
        time.sleep(0.5)

    return all_resources
