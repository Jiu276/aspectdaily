"""Replace broken Unsplash URLs in article-contents.js with reliable picsum.photos URLs."""
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONTENT_PATH = ROOT / "js" / "article-contents.js"
ARTICLES_JSON = ROOT / "data" / "articles.json"

BAD_URLS = set()


def url_works(url: str) -> bool:
    try:
        req = urllib.request.Request(url, method="HEAD")
        with urllib.request.urlopen(req, timeout=15) as resp:
            return resp.status == 200
    except Exception:
        return False


def picsum(article_id: str, index: int) -> str:
    return f"https://picsum.photos/seed/{article_id}-{index}/900/600"


def fix_content_file():
    text = CONTENT_PATH.read_text(encoding="utf-8")
    current_article = None
    img_idx = 0
    out_lines = []

    for line in text.splitlines():
        m = re.match(r"\s*'([a-z0-9-]+)':\s*\{", line)
        if m:
            current_article = m.group(1)
            img_idx = 0

        url_m = re.search(r"(https://images\.unsplash\.com/[^']+)", line)
        if url_m and current_article:
            url = url_m.group(1)
            if not url_works(url):
                new_url = picsum(current_article, img_idx)
                line = line.replace(url, new_url)
                BAD_URLS.add(url)
                print(f"  {current_article}[{img_idx}]: picsum")
            img_idx += 1

        out_lines.append(line)

    CONTENT_PATH.write_text("\n".join(out_lines) + "\n", encoding="utf-8", newline="\r\n")
    print(f"Fixed article-contents.js ({len(BAD_URLS)} broken URLs replaced)")


def fix_articles_json():
    import json

    articles = json.loads(ARTICLES_JSON.read_text(encoding="utf-8"))
    for article in articles:
        url = article.get("image", "")
        if url.startswith("https://images.unsplash.com") and not url_works(url):
            article["image"] = picsum(article["id"], 0)
            print(f"  json {article['id']}: card image -> picsum")

    ARTICLES_JSON.write_text(
        json.dumps(articles, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
        newline="\r\n",
    )
    print("Fixed articles.json")


if __name__ == "__main__":
    print("Checking article-contents.js...")
    fix_content_file()
    print("Checking articles.json...")
    fix_articles_json()
    print("Done.")
