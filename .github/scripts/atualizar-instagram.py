"""Refresh the three active Stories shown under the Instagram profile link."""

import base64
import json
import os
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen


def request(url, token, body=None, method=None):
    headers = {"Authorization": f"Bearer {token}", "Accept": "application/json"}
    payload = None
    if body is not None:
        payload = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    with urlopen(Request(url, data=payload, headers=headers, method=method), timeout=20) as response:
        return json.load(response)


def active_stories(media, now):
    stories = []
    for item in media:
        url = item.get("media_url", "")
        kind = item.get("media_type", "")
        timestamp = item.get("timestamp")
        if urlparse(url).scheme != "https" or kind not in {"IMAGE", "VIDEO"} or not timestamp:
            continue
        published = datetime.fromisoformat(timestamp)
        expires = published + timedelta(hours=24)
        if published <= now < expires:
            stories.append((published, {"media": url, "type": kind, "expires": expires.isoformat()}))
    stories.sort(key=lambda story: story[0], reverse=True)
    return [story for _, story in stories[:3]]


def publish(stories, token):
    branch = "instagram-feed"
    api = "https://api.github.com/repos/" + os.environ["GITHUB_REPOSITORY"]
    try:
        request(f"{api}/git/ref/heads/{branch}", token)
    except HTTPError as error:
        if error.code != 404:
            raise
        request(f"{api}/git/refs", token, {
            "ref": f"refs/heads/{branch}",
            "sha": os.environ["GITHUB_SHA"],
        })

    file_url = f"{api}/contents/stories.json"
    raw = json.dumps(stories, ensure_ascii=False, indent=2).encode()
    body = {"message": "Atualiza Stories ativos do Instagram", "branch": branch,
            "content": base64.b64encode(raw).decode()}
    try:
        current = request(f"{file_url}?ref={branch}", token)
        if base64.b64decode(current["content"]) == raw:
            return
        body["sha"] = current["sha"]
    except HTTPError as error:
        if error.code != 404:
            raise
    request(file_url, token, body, method="PUT")


def main():
    token = os.environ.get("META_STORIES_ACCESS_TOKEN")
    account_id = os.environ.get("INSTAGRAM_STORIES_ACCOUNT_ID", "")
    if not token or not account_id:
        print("Integração pendente: configure a autorização do Facebook e o ID profissional do Instagram.")
        return
    if not account_id.isdecimal():
        raise SystemExit("O identificador profissional do Instagram deve ser numérico.")
    graph = "https://graph.facebook.com/v26.0"
    account = request(f"{graph}/{account_id}?fields=username", token)
    if account.get("username", "").lower() != "ereniz.psi":
        raise SystemExit("A conta autorizada precisa ser @ereniz.psi.")
    query = urlencode({"fields": "media_type,media_url,timestamp", "limit": 100})
    result = request(f"{graph}/{account_id}/stories?{query}", token)
    publish(active_stories(result["data"], datetime.now(timezone.utc)), os.environ["GH_TOKEN"])


if __name__ == "__main__":
    try:
        main()
    except HTTPError as error:
        raise SystemExit(f"A sincronização falhou (HTTP {error.code}). Verifique a autorização e as permissões.")
