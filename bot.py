#!/usr/bin/env python3
"""Standalone demo Telegram bot. Uses only the Python standard library."""

from __future__ import annotations

import json
import os
import re
import sys
import time
from getpass import getpass
from pathlib import Path
from typing import Any, Optional
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


API_BASE_URL = "https://api.telegram.org"
API_TIMEOUT_SECONDS = 35
LONG_POLL_SECONDS = 25
RETRY_DELAY_SECONDS = 4
TOKEN_PATTERN = re.compile(r"[0-9]+:[A-Za-z0-9_-]{20,}\Z")
START_COMMAND_PATTERN = re.compile(r"/start(?:@[A-Za-z0-9_]+)?\Z", re.IGNORECASE)
WELCOME_TEXT = (
    "\u0412\u0456\u0442\u0430\u0454\u043c\u043e! \u0426\u0435 \u0434\u0435\u043c\u043e \u00ab\u041c\u0456\u0439 \u041f\u0440\u043e\u0432\u0430\u0439\u0434\u0435\u0440\u00bb. "
    "\u041d\u0430\u0442\u0438\u0441\u043d\u0456\u0442\u044c \u00ab\u0421\u043f\u043b\u0430\u0442\u0438\u0442\u0438\u00bb, \u0449\u043e\u0431 \u0432\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u0442\u0435\u0441\u0442\u043e\u0432\u0443 \u043e\u043f\u043b\u0430\u0442\u0443. "
    "\u0420\u0435\u0430\u043b\u044c\u043d\u0438\u0445 \u0441\u043f\u0438\u0441\u0430\u043d\u044c \u043d\u0435\u043c\u0430\u0454."
)


class BotError(RuntimeError):
    """An actionable configuration or Telegram API error."""


def load_local_env(path: Path) -> None:
    """Load KEY=VALUE entries without replacing existing environment values."""
    if not path.is_file():
        return
    for line_number, raw_line in enumerate(path.read_text(encoding="utf-8-sig").splitlines(), 1):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.lower().startswith("export "):
            line = line[7:].lstrip()
        key, separator, value = line.partition("=")
        key = key.strip()
        if not separator or not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", key):
            raise BotError(f"Invalid .env entry on line {line_number}.")
        if key in os.environ:
            continue
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        elif " #" in value:
            value = value.split(" #", 1)[0].rstrip()
        os.environ[key] = value


def build_demo_url(raw_url: str) -> str:
    """Validate the HTTPS Mini App URL and add mode=mini."""
    parsed = urlsplit(raw_url.strip())
    if (
        parsed.scheme.lower() != "https"
        or not parsed.hostname
        or parsed.username
        or parsed.password
        or parsed.fragment
    ):
        raise BotError("Set DEMO_SITE_URL to an HTTPS test site URL without credentials or a fragment.")
    try:
        parsed.port
    except ValueError:
        raise BotError("DEMO_SITE_URL contains an invalid port.") from None

    query = dict(parse_qsl(parsed.query, keep_blank_values=True))
    query["mode"] = "mini"
    return urlunsplit(("https", parsed.netloc, parsed.path or "/", urlencode(query), ""))


def read_config() -> tuple[Optional[str], str]:
    raw_site_url = os.environ.get("DEMO_SITE_URL", "").strip()
    site_url = build_demo_url(raw_site_url) if raw_site_url else None
    token = os.environ.get("TOKEN", "").strip()
    if not token:
        token = getpass("Enter the new demo bot token from BotFather (hidden): ").strip()
    if not TOKEN_PATTERN.fullmatch(token):
        raise BotError("Invalid bot token format in TOKEN.")
    return site_url, token


def telegram_api(token: str, method: str, **payload: Any) -> Any:
    request = Request(
        f"{API_BASE_URL}/bot{token}/{method}",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=API_TIMEOUT_SECONDS) as response:
            body = json.load(response)
    except HTTPError as error:
        raise BotError(f"Telegram {method}: HTTP {error.code}.") from None
    except (TimeoutError, URLError, OSError, ValueError):
        raise BotError(f"Telegram {method}: request failed.") from None

    if not isinstance(body, dict) or not body.get("ok"):
        raise BotError(f"Telegram {method}: request was rejected.")
    return body.get("result")


def configure_bot(api_call: Any, site_url: Optional[str]) -> str:
    identity = api_call("getMe")
    username = identity.get("username", "bot") if isinstance(identity, dict) else "bot"

    webhook = api_call("getWebhookInfo")
    if isinstance(webhook, dict) and webhook.get("url"):
        raise BotError("This bot already has a webhook. Use a separate demo bot; nothing was changed.")

    if site_url:
        web_app = {"url": site_url}
        api_call(
            "setChatMenuButton",
            menu_button={"type": "web_app", "text": "\u0421\u043f\u043b\u0430\u0442\u0438\u0442\u0438", "web_app": web_app},
        )
    api_call(
        "setMyCommands",
        commands=[{"command": "start", "description": "\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u0434\u0435\u043c\u043e \u043e\u043f\u043b\u0430\u0442\u0438"}],
    )
    return username


def handle_update(api_call: Any, update: dict[str, Any], site_url: Optional[str]) -> None:
    message = update.get("message") or {}
    chat = message.get("chat") or {}
    if chat.get("type") != "private":
        return

    parts = (message.get("text") or "").split(maxsplit=1)
    if not parts:
        return
    match = START_COMMAND_PATTERN.fullmatch(parts[0])
    if not match:
        return
    payload: dict[str, Any] = {"chat_id": chat["id"], "text": WELCOME_TEXT}
    if site_url:
        payload["reply_markup"] = {"inline_keyboard": [[{
            "text": "\u0421\u043f\u043b\u0430\u0442\u0438\u0442\u0438",
            "web_app": {"url": site_url},
        }]]}
    api_call("sendMessage", **payload)


def poll_updates(api_call: Any, username: str, site_url: Optional[str]) -> None:
    offset = 0
    print(f"Ready: https://t.me/{username}. The bot responds to /start. Press Ctrl+C to stop.", flush=True)
    while True:
        try:
            updates = api_call(
                "getUpdates",
                offset=offset,
                timeout=LONG_POLL_SECONDS,
                allowed_updates=["message"],
            )
            for update in updates:
                offset = update["update_id"] + 1
                handle_update(api_call, update, site_url)
        except BotError as error:
            print(f"Telegram polling error: {error}", file=sys.stderr, flush=True)
            time.sleep(RETRY_DELAY_SECONDS)


def main() -> None:
    load_local_env(Path(__file__).with_name(".env"))
    site_url, token = read_config()

    def api_call(method: str, **payload: Any) -> Any:
        return telegram_api(token, method, **payload)

    username = configure_bot(api_call, site_url)
    poll_updates(api_call, username, site_url)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("Bot stopped.", flush=True)
    except BotError as error:
        raise SystemExit(str(error)) from None
