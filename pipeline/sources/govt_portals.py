"""
Government sources — highest credibility signals.
A govt scheme announcement implies the problem it was created to solve.
"""
import feedparser
from datetime import datetime


def scrape_govt_sources():
    signals = []

    # 1. PIB RSS — Press Information Bureau
    try:
        feeds = [
            'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
            'https://pib.gov.in/RssMain.aspx?ModId=7&Lang=1&Regid=3',
        ]
        for feed_url in feeds:
            feed = feedparser.parse(feed_url)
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
    except Exception as e:
        print(f"PIB error: {e}")

    # 2. NITI Aayog publications
    try:
        feed = feedparser.parse('https://www.niti.gov.in/rss.xml')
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
    except Exception as e:
        print(f"NITI error: {e}")

    print(f"Government sources: {len(signals)} signals")
    return signals
