"""
Shared Gemini API call wrapper with exponential backoff for 429 rate-limit errors.
Uses the new google.genai SDK (google-genai package, NOT google-generativeai).
Used by all pipeline layers to ensure no articles are silently dropped due to
transient rate limiting.
"""
import time

# google-genai raises google.genai.errors.APIError (status_code 429) on rate limits
try:
    from google.genai import errors as genai_errors
    _RateLimitError = genai_errors.APIError
except ImportError:
    _RateLimitError = Exception  # Fallback


def _is_retriable(e):
    """Return True if this exception is a 429 or 503 (retriable server error)."""
    if isinstance(e, _RateLimitError):
        code = getattr(e, 'code', None) or getattr(e, 'status_code', None)
        if code in (429, 503):
            return True
        msg = str(e)
        if '429' in msg or '503' in msg or 'RESOURCE_EXHAUSTED' in msg or 'UNAVAILABLE' in msg:
            return True
    return False


def call_with_retry(client, model_name, prompt, max_retries=4, initial_wait=15):
    """
    Call Gemini's generate_content with exponential backoff on 429 errors.

    Args:
        client: google.genai.Client instance
        model_name: string model ID (e.g. 'gemini-2.5-flash-lite-preview-06-17')
        prompt: string prompt to send

    Retry schedule (with initial_wait=15):
      Attempt 1: immediate
      Attempt 2: wait 15s
      Attempt 3: wait 30s
      Attempt 4: wait 60s
      Attempt 5: wait 120s (then give up)

    Returns the response object, or raises the exception after all retries fail.
    """
    last_exception = None

    for attempt in range(max_retries + 1):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
            )
            return response
        except Exception as e:
            if _is_retriable(e):
                last_exception = e
                if attempt < max_retries:
                    wait = initial_wait * (2 ** attempt)
                    print(f"  ⚠ retriable error (attempt {attempt + 1}/{max_retries + 1}). "
                          f"Waiting {wait}s before retry... ({type(e).__name__})")
                    time.sleep(wait)
                else:
                    print(f"  ✗ retriable error — all {max_retries + 1} attempts exhausted.")
                    raise
            else:
                # Non-rate-limit errors — don't retry, surface immediately
                raise

    raise last_exception  # Should not reach here, but safety net
