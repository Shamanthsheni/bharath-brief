"""
Reddit public JSON endpoints — no API key needed.
Uses public .json URLs with a descriptive User-Agent.
"""
import requests
from datetime import datetime, timedelta
import time

HEADERS = {
    'User-Agent': 'BharatBrief/1.0 (India problem intelligence; contact@bharatbrief.in)'
}

PUBLIC_SUBREDDITS = [
    'india', 'bangalore', 'mumbai', 'delhi', 'hyderabad',
    'pune', 'Chennai', 'Kerala', 'Karnataka',
    'IndianStartups', 'developersIndia', 'CAIndia',
    'IndiaFacts', 'ruraldevelopment', 'AgricultureIndia',
]

PAIN_KEYWORDS = [
    'problem', 'issue', 'struggle', 'broken', 'no solution',
    'frustrated', 'pathetic', 'terrible', 'nobody solves',
    'why is there no', 'somebody should build',
    'farmer', 'village', 'rural', 'government hospital',
    'water supply', 'electricity', 'school dropout',
    'small business', 'debt', 'unemployment',
]


def scrape_reddit_public():
    signals = []
    seen_ids = set()

    for subreddit in PUBLIC_SUBREDDITS:
        try:
            url = f"https://www.reddit.com/r/{subreddit}/hot.json?limit=25"
            response = requests.get(url, headers=HEADERS, timeout=10)

            if response.status_code != 200:
                time.sleep(2)
                continue

            data = response.json()
            posts = data.get('data', {}).get('children', [])

            for post in posts:
                post_data = post.get('data', {})
                post_id = post_data.get('id', '')

                if post_id in seen_ids:
                    continue
                seen_ids.add(post_id)

                title = post_data.get('title', '')
                selftext = post_data.get('selftext', '')
                text = f"{title} {selftext}"

                if any(kw.lower() in text.lower() for kw in PAIN_KEYWORDS):
                    created = post_data.get('created_utc', 0)
                    post_date = datetime.utcfromtimestamp(created)

                    if post_date < datetime.utcnow() - timedelta(hours=48):
                        continue

                    signals.append({
                        'source_type': 'reddit_public',
                        'source_name': f"r/{subreddit}",
                        'source_url': f"https://reddit.com{post_data.get('permalink', '')}",
                        'source_date': post_date.date().isoformat(),
                        'title': title,
                        'text': f"{title}\n\n{selftext[:2000]}",
                        'score': post_data.get('score', 0),
                        'comments': post_data.get('num_comments', 0)
                    })

            time.sleep(2)

        except Exception as e:
            print(f"Reddit public error r/{subreddit}: {e}")

    print(f"Reddit public: {len(signals)} signals")
    return signals
