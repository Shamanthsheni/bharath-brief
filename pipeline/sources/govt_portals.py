"""
Government sources — highest credibility signals.
A govt scheme announcement implies the problem it was created to solve.
"""
import feedparser
from datetime import datetime
import requests

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}


def scrape_govt_sources():
    signals = []

    # 1. PIB RSS — Press Information Bureau
    try:
        feeds = [
            'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
            'https://pib.gov.in/RssMain.aspx?ModId=7&Lang=1&Regid=3',
        ]
        for feed_url in feeds:
            try:
                res = requests.get(feed_url, headers=HEADERS, timeout=15)
                if res.status_code != 200:
                    print(f"PIB returned status code {res.status_code} for feed: {feed_url}")
                    continue
                feed = feedparser.parse(res.text)
                for entry in feed.entries[:15]:
                    title = entry.get('title', '')
                    summary = entry.get('summary', '')
                    signals.append({
                        'source_type': 'govt_portal',
                        'source_name': 'PIB (Press Information Bureau)',
                        'source_url': entry.get('link', ''),
                        'source_date': datetime.now().date().isoformat(),
                        'title': f"[GOVT SIGNAL] {title}",
                        'text': (
                            f"Government announcement: {title}\n\n{summary}\n\n"
                            f"NOTE FOR AI: This is a government scheme/policy announcement. "
                            f"Extract the UNDERLYING PROBLEM this scheme was created to solve. "
                            f"That is the startup opportunity."
                        ),
                        'score': 10,
                        'comments': 0
                    })
            except Exception as fe:
                print(f"PIB single feed error: {fe}")
    except Exception as e:
        print(f"PIB error: {e}")

    # 2. NITI Aayog publications
    try:
        res = requests.get('https://www.niti.gov.in/rss.xml', headers=HEADERS, timeout=15)
        if res.status_code == 200:
            feed = feedparser.parse(res.text)
            for entry in feed.entries[:10]:
                signals.append({
                    'source_type': 'govt_portal',
                    'source_name': 'NITI Aayog',
                    'source_url': entry.get('link', ''),
                    'source_date': datetime.now().date().isoformat(),
                    'title': entry.get('title', ''),
                    'text': f"{entry.get('title', '')} {entry.get('summary', '')}",
                    'score': 9,
                    'comments': 0
                })
        else:
            print(f"NITI Aayog returned status code {res.status_code}")
    except Exception as e:
        print(f"NITI error: {e}")

    print(f"Government sources: {len(signals)} signals")
    return signals
