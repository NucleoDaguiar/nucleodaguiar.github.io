"""Refresh the three public thumbnails shown under the Instagram profile link."""

import base64
import json
import os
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


def public_posts(media):
    posts = []
    for post in sorted(media, key=lambda item: item["timestamp"], reverse=True):
        link = post.get("permalink", "")
        image = post.get("thumbnail_url") if post.get("media_type") == "VIDEO" else post.get("media_url")
        parsed_link = urlparse(link)
        if not image or parsed_link.scheme != "https" or parsed_link.hostname != "www.instagram.com":
            continue
        if urlparse(image).scheme != "https":
            continue
        caption = " ".join((post.get("caption") or "").split())
        posts.append({"url": link, "image": image, "caption": caption[:140]})
        if len(posts) == 3:
            break
    return posts


def publish(posts, token):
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

    file_url = f"{api}/contents/posts.json"
    raw = json.dumps(posts, ensure_ascii=False, indent=2).encode()
    body = {"message": "Atualiza publicações públicas do Instagram", "branch": branch,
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
    token = os.environ.get("INSTAGRAM_ACCESS_TOKEN")
    if not token:
        print("Integração pendente: configure a autorização da conta no segredo INSTAGRAM_ACCESS_TOKEN.")
        return
    graph = "https://graph.facebook.com/v27.0"
    accounts = request(f"{graph}/me/assigned_instagram_accounts?fields=id,username", token)
    account = next(
        (item for item in accounts["data"] if item.get("username", "").lower() == "ereniz.psi"),
        None,
    )
    if account is None:
        raise SystemExit("O token não dá acesso ao perfil @ereniz.psi.")
    account_id = account["id"]
    if not str(account_id).isdigit():
        raise SystemExit("A Meta retornou um identificador de perfil inválido.")
    query = urlencode({
        "fields": "caption,media_type,media_url,thumbnail_url,permalink,timestamp",
        "limit": 12,
    })
    result = request(f"{graph}/{account_id}/media?{query}", token)
    publish(public_posts(result["data"]), os.environ["GH_TOKEN"])


if __name__ == "__main__":
    try:
        main()
    except HTTPError as error:
        raise SystemExit(f"A sincronização falhou (HTTP {error.code}). Verifique a autorização e as permissões.")
