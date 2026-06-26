"""
Direct RSS feeds from trusted India sources.
All free, no approval, high quality signals.
"""
import feedparser
from datetime import datetime
import time

RSS_SOURCES = [
    ('IndiaSpend', 'https://www.indiaspend.com/feed/', 'high'),
    ('The Wire', 'https://thewire.in/feed', 'high'),
    ('Gaon Connection', 'https://www.gaonconnection.com/feed', 'high'),
    ('Down to Earth', 'https://www.downtoearth.org.in/rss/all', 'high'),
    ('Village Square', 'https://villagesquare.in/feed/', 'high'),
    ('Mongabay India', 'https://india.mongabay.com/feed/', 'medium'),
    ('Inc42', 'https://inc42.com/feed/', 'medium'),
    ('YourStory', 'https://yourstory.com/feed', 'medium'),
    ('MediaNama', 'https://medianama.com/feed/', 'medium'),
    ('Scroll', 'https://scroll.in/feed', 'medium'),
    ('The Print', 'https://theprint.in/feed/', 'medium'),
    ('PIB', 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3', 'high'),
    ('MyGov Blog', 'https://blog.mygov.in/feed/', 'medium'),
]

PROBLEM_KEYWORDS = [
    'shortage', 'crisis', 'failure', 'lack', 'inaccessible',
    'struggling', 'problem', 'challenge', 'gap', 'delay',
    'rural', 'farmer', 'village', 'poor', 'marginali',
    'corruption', 'broken', 'unaffordable', 'unavailable',
    'unemployment', 'debt', 'drought', 'disease', 'dropout',
    'malnutrition', 'sanitation', 'water crisis', 'no access',
]


def scrape_rss_feeds():
    signals = []
    seen_urls = set()

    for source_name, feed_url, priority in RSS_SOURCES:
        try:
            feed = feedparser.parse(feed_url)
            limit = 20 if priority == 'high' else 10

            for entry in feed.entries[:limit]:
                url = entry.get('link', '')
                if url in seen_urls:
                    continue
                seen_urls.add(url)

                title = entry.get('title', '')
                summary = entry.get('summary', '')
                text = f"{title} {summary}"

                if any(kw.lower() in text.lower() for kw in PROBLEM_KEYWORDS):
                    base_score = 8 if priority == 'high' else 5
                    signals.append({
                        'source_type': 'rss_feed',
                        'source_name': source_name,
                        'source_url': url,
                        'source_date': datetime.now().date().isoformat(),
                        'title': title,
                        'text': f"{title}\n\n{summary[:2000]}",
                        'score': base_score,
                        'comments': 0
                    })

            time.sleep(0.3)

        except Exception as e:
            print(f"RSS error {source_name}: {e}")

    print(f"RSS feeds: {len(signals)} signals")
    return signals
