"""
Google News RSS — PRIMARY source. No API key. No approval.
Searches for India problem signals across multiple queries.
"""
import feedparser
import time
from datetime import datetime


INDIA_PROBLEM_QUERIES = [
    # Health
    "farmer problems india", "rural health india shortage",
    "PHC doctor shortage india", "hospital india poor",
    # Agriculture
    "farmer crisis india", "crop loss india", "drought india",
    "agricultural debt india", "kisan problem",
    # Infrastructure
    "water shortage india village", "road problem rural india",
    "electricity rural india", "sanitation india problem",
    # Economic
    "small business problem india", "MSME india challenge",
    "unemployment india rural", "migration india workers",
    # Education
    "school dropout india", "education access rural india",
    "teacher shortage india",
    # Women / Social
    "women safety india rural", "malnutrition india",
    "anganwadi problem india",
    # Governance
    "government scheme not reaching india",
    "corruption india village", "ration card problem india",
    # State specific
    "Karnataka problem rural", "Bihar problem",
    "UP rural issue", "Odisha tribal",
    "Jharkhand development gap", "Rajasthan water",
]

BASE_URL = "https://news.google.com/rss/search"


def scrape_google_news():
    signals = []
    seen_urls = set()

    for query in INDIA_PROBLEM_QUERIES:
        try:
            url = f"{BASE_URL}?q={query.replace(' ', '+')}&hl=en-IN&gl=IN&ceid=IN:en"
            feed = feedparser.parse(url)

            for entry in feed.entries[:5]:
                link = entry.get('link', '')
                if link in seen_urls:
                    continue
                seen_urls.add(link)

                title = entry.get('title', '')
                summary = entry.get('summary', '')

                signals.append({
                    'source_type': 'google_news',
                    'source_name': 'Google News',
                    'source_url': link,
                    'source_date': datetime.now().date().isoformat(),
                    'title': title,
                    'text': f"{title}\n\n{summary}",
                    'query': query,
                    'score': 0
                })

            time.sleep(0.5)

        except Exception as e:
            print(f"Google News error for '{query}': {e}")

    print(f"Google News: {len(signals)} signals")
    return signals
