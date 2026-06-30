"""
Shared Gemini API call wrapper with exponential backoff for 429 rate-limit errors.
Used by all pipeline layers to ensure no articles are silently dropped due to
transient rate limiting.
"""
import time
import google.generativeai as genai


# google.generativeai raises google.api_core.exceptions.ResourceExhausted on 429
try:
    from google.api_core.exceptions import ResourceExhausted
except ImportError:
    ResourceExhausted = Exception  # Fallback if import structure changes


def call_with_retry(model, prompt, max_retries=4, initial_wait=15):
    """
    Call Gemini's generate_content with exponential backoff on 429 errors.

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
            response = model.generate_content(prompt)
            return response
        except ResourceExhausted as e:
            last_exception = e
            if attempt < max_retries:
                wait = initial_wait * (2 ** attempt)
                print(f"  ⚠ 429 rate limited (attempt {attempt + 1}/{max_retries + 1}). "
                      f"Waiting {wait}s before retry...")
                time.sleep(wait)
            else:
                print(f"  ✗ 429 rate limited — all {max_retries + 1} attempts exhausted.")
                raise
        except Exception as e:
            # Non-rate-limit errors (malformed response, network, etc.) — don't retry
            raise

    raise last_exception  # Should not reach here, but safety net
