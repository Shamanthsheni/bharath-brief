"""
Layer 1.5: Deterministic Pre-Filter (NO API calls)

Reduces raw scraped articles to only those likely to describe real problems,
BEFORE any Gemini API calls are made. This is the first line of defense
against burning API quota on sports scores, celebrity news, stock tickers, etc.

Uses keyword scoring, negative keyword exclusion, and source priority weighting.
Zero cost. Runs in <1 second on 500 articles.
"""
import re

# ── Problem signal keywords (weighted) ──
# Higher weight = stronger signal that this article describes a real problem
PROBLEM_KEYWORDS = {
    # Direct problem language (weight 3)
    'shortage': 3, 'crisis': 3, 'failure': 3, 'deaths': 3, 'died': 3,
    'suicide': 3, 'suicides': 3, 'drought': 3, 'flood': 3, 'famine': 3,
    'starvation': 3, 'malnutrition': 3, 'collapse': 3, 'scam': 3,
    'exploitation': 3, 'trafficking': 3, 'displacement': 3,

    # Systemic issue language (weight 2)
    'problem': 2, 'challenge': 2, 'gap': 2, 'lack': 2, 'inaccessible': 2,
    'struggling': 2, 'broken': 2, 'unaffordable': 2, 'unavailable': 2,
    'delay': 2, 'backlog': 2, 'deficit': 2, 'shortfall': 2,
    'unemployment': 2, 'jobless': 2, 'debt': 2, 'loan': 2,
    'dropout': 2, 'dropouts': 2, 'illiteracy': 2, 'uneducated': 2,
    'corruption': 2, 'bribe': 2, 'mismanagement': 2,
    'pollution': 2, 'contamination': 2, 'toxic': 2,
    'unsafe': 2, 'danger': 2, 'risk': 2, 'vulnerable': 2,
    'neglect': 2, 'abandoned': 2, 'dilapidated': 2,
    'protest': 2, 'agitation': 2, 'strike': 2,

    # Domain context (weight 1)
    'farmer': 1, 'village': 1, 'rural': 1, 'tribal': 1,
    'slum': 1, 'poor': 1, 'poverty': 1, 'marginali': 1,
    'anganwadi': 1, 'asha': 1, 'phc': 1, 'ration': 1,
    'sanitation': 1, 'sewage': 1, 'drainage': 1,
    'water': 1, 'electricity': 1, 'road': 1,
    'hospital': 1, 'school': 1, 'teacher': 1, 'doctor': 1,
    'women': 1, 'child': 1, 'children': 1, 'elderly': 1,
    'migrant': 1, 'worker': 1, 'labour': 1, 'labor': 1,
    'msme': 1, 'small business': 1, 'startup': 1,
}

# ── Negative keywords: articles matching these are almost never about real problems ──
EXCLUSION_KEYWORDS = [
    'cricket', 'ipl', 'bollywood', 'celebrity', 'entertainment',
    'stock market', 'sensex', 'nifty', 'share price', 'ipo',
    'box office', 'trailer', 'movie review', 'song release',
    'match score', 'world cup', 'olympics medal',
    'horoscope', 'astrology', 'zodiac',
    'recipe', 'lifestyle', 'fashion', 'beauty',
    'wedding', 'engagement', 'divorce',
]

# Minimum score threshold for an article to pass the pre-filter
MIN_SCORE_THRESHOLD = 3


def score_article(article):
    """
    Score an article based on keyword matches in title + text.
    Returns integer score (higher = more likely to be a real problem).
    """
    title = (article.get('title') or '').lower()
    text = (article.get('text') or '').lower()
    combined = f"{title} {text}"

    # Check exclusion keywords first (fast reject)
    for excl in EXCLUSION_KEYWORDS:
        if excl in combined:
            return -1

    score = 0

    # Title matches are worth 2x (title is the strongest signal)
    for keyword, weight in PROBLEM_KEYWORDS.items():
        if keyword in title:
            score += weight * 2
        elif keyword in combined:
            score += weight

    # Bonus: source priority (govt signals are pre-validated)
    source_type = article.get('source_type', '')
    if source_type == 'govt_portal':
        score += 5
    elif source_type == 'rss_feed' and article.get('score', 0) >= 8:
        score += 3  # High-priority RSS feeds already pre-scored

    # Bonus: Reddit engagement signals
    if source_type == 'reddit_public':
        upvotes = article.get('score', 0)
        comments = article.get('comments', 0)
        if upvotes > 50:
            score += 2
        if comments > 20:
            score += 1

    return score


def run_prefilter(articles, max_articles=100):
    """
    Score all articles, exclude obvious non-problem content, return
    the top `max_articles` sorted by score.

    This runs BEFORE any API calls, so it's free and fast.
    """
    scored = []
    excluded = 0

    for article in articles:
        s = score_article(article)
        if s < 0:
            excluded += 1
            continue
        if s >= MIN_SCORE_THRESHOLD:
            article['prefilter_score'] = s
            scored.append(article)

    # Sort by score descending — best candidates first
    scored.sort(key=lambda a: a.get('prefilter_score', 0), reverse=True)

    # Cap at max_articles to stay within API budget
    top = scored[:max_articles]

    print(f"  Pre-filter: {len(articles)} raw → {excluded} excluded, "
          f"{len(scored)} scored ≥ {MIN_SCORE_THRESHOLD}, top {len(top)} sent to L2")
    return top
