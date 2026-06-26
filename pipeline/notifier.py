"""Optional Telegram error alerts."""
import requests
import os


def send_alert(message):
    token = os.getenv('TELEGRAM_BOT_TOKEN')
    chat_id = os.getenv('TELEGRAM_CHAT_ID')

    if not token or not chat_id:
        return

    try:
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        requests.post(url, json={
            'chat_id': chat_id,
            'text': f"🚨 Bharat Brief Pipeline\n\n{message}",
            'parse_mode': 'HTML',
        }, timeout=10)
    except Exception as e:
        print(f"Telegram alert error: {e}")
