"""
GDELT Project — Best free global news intelligence.
No API key needed. Perfect for India coverage.
"""
import requests
from datetime import datetime
import time

GDELT_API = "https://api.gdeltproject.org/api/v2/doc/doc"

INDIA_QUERIES = [
    "India farmer problem",
    "India rural healthcare shortage",
    "India water crisis village",
    "India infrastructure gap",
    "India MSME struggling",
    "India education dropout",
    "India women safety rural",
    "India sanitation problem",
    "India tribal development",
    "India migrant worker problem",
]

INDIA_THEMES = [
    "HEALTH_PANDEMIC", "ECON_BANKRUPTCY", "ECON_FOODPRICES",
    "WATER_SECURITY", "ENV_DROUGHT", "NATURAL_DISASTER",
    "UNEMPLOYMENT", "POVERTY", "RURAL", "AGRICULTURE",
    "EDUCATION", "INFRASTRUCTURE", "CORRUPTION",
]


HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
}


def scrape_gdelt():
    signals = []
    seen_urls = set()

    for query in INDIA_QUERIES:
        try:
            params = {
                'query': f"{query} sourcelang:english",
                'mode': 'artlist',
                'maxrecords': 25,
                'format': 'json',
                'timespan': '1d',
                'sort': 'hybridrel',
            }

            response = requests.get(GDELT_API, params=params, headers=HEADERS, timeout=15)
            if response.status_code != 200:
                print(f"GDELT returned status code {response.status_code} for query: {query}")
                time.sleep(5)
                continue

            data = response.json()
            articles = data.get('articles', [])

            for article in articles:
                url = article.get('url', '')
                if url in seen_urls:
                    continue
                seen_urls.add(url)

                signals.append({
                    'source_type': 'gdelt',
                    'source_name': f"GDELT: {article.get('domain', 'News')}",
                    'source_url': url,
                    'source_date': datetime.now().date().isoformat(),
                    'title': article.get('title', ''),
                    'text': f"{article.get('title', '')}\n\nSource: {article.get('domain', '')}",
                    'query': query,
                    'score': 0
                })

            time.sleep(5)

        except Exception as e:
            print(f"GDELT error for '{query}': {e}")
            time.sleep(5)

    print(f"GDELT: {len(signals)} signals")
    return signals


def scrape_gdelt_themes():
    """Get articles by GDELT themes — very targeted"""
    signals = []

    for theme in INDIA_THEMES[:5]:
        try:
            params = {
                'query': f"india theme:{theme}",
                'mode': 'artlist',
                'maxrecords': 10,
                'format': 'json',
                'timespan': '1d',
                'sort': 'hybridrel',
            }
            response = requests.get(GDELT_API, params=params, headers=HEADERS, timeout=15)
            if response.status_code == 200:
                data = response.json()
                for article in data.get('articles', []):
                    signals.append({
                        'source_type': 'gdelt',
                        'source_name': f"GDELT ({theme})",
                        'source_url': article.get('url', ''),
                        'source_date': datetime.now().date().isoformat(),
                        'title': article.get('title', ''),
                        'text': article.get('title', ''),
                        'query': theme,
                        'score': 0
                    })
            else:
                print(f"GDELT theme returned status code {response.status_code} for theme: {theme}")
            time.sleep(5)
        except Exception as e:
            print(f"GDELT theme error {theme}: {e}")
            time.sleep(5)

    return signals
