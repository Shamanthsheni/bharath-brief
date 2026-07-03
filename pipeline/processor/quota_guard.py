"""
Quota Guard — tracks daily Gemini API calls and prevents exceeding the free tier.

The free tier allows ~1,500 RPD across all Flash models. This module:
1. Tracks calls made during this pipeline run
2. Checks against the daily cap before each call
3. Provides a summary at end of run

This is NOT persistent across runs (daily quota resets at midnight PT anyway).
It's a safety net within a single pipeline execution.
"""

# Conservative cap: 80% of the 500 RPD limit for gemini-3.1-flash-lite on this key
DAILY_CAP = 400

_calls_made = 0
_calls_failed = 0


def check_quota(layer_name=""):
    """Return True if we can make another call, False if quota exhausted."""
    global _calls_made
    if _calls_made >= DAILY_CAP:
        print(f"  ⛔ QUOTA GUARD: {_calls_made}/{DAILY_CAP} calls used. "
              f"Refusing {layer_name} call to stay within free tier.")
        return False
    return True


def record_call(success=True):
    """Record that an API call was made."""
    global _calls_made, _calls_failed
    _calls_made += 1
    if not success:
        _calls_failed += 1


def get_usage():
    """Return current usage stats."""
    return {
        'calls_made': _calls_made,
        'calls_failed': _calls_failed,
        'calls_remaining': max(0, DAILY_CAP - _calls_made),
        'cap': DAILY_CAP,
    }


def print_summary():
    """Print quota usage summary."""
    usage = get_usage()
    print(f"  Quota usage: {usage['calls_made']}/{usage['cap']} calls "
          f"({usage['calls_remaining']} remaining, {usage['calls_failed']} failed)")
