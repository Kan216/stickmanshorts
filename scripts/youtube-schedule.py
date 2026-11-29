#!/usr/bin/env python3
"""
Upload + schedule rendered videos on YouTube (Data API v3), driven by youtube/schedule.json.

Sign-in (once per container; files are git-ignored in .secrets/):
  1. Put your OAuth "Desktop app" client JSON at .secrets/youtube_client_secret.json
  2. python3 scripts/youtube-schedule.py auth            → prints a Google sign-in URL
     open it, approve; the browser lands on http://localhost/?...code=... (page fails to load — fine)
  3. python3 scripts/youtube-schedule.py auth --code '<that whole URL>'
  (or copy an existing .secrets/youtube_token.json from another machine — then skip 1–3)

  python3 scripts/youtube-schedule.py whoami
  python3 scripts/youtube-schedule.py plan                 # dry run: print every upload + publish time
  python3 scripts/youtube-schedule.py upload               # upload all not yet uploaded (private + publishAt)
  python3 scripts/youtube-schedule.py upload FFCalories    # just one

Each video is uploaded PRIVATE with status.publishAt, so YouTube publishes it at that time.
Successful uploads are logged to youtube/uploads.jsonl and skipped on re-run.
"""
import argparse
import json
import os
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("OAUTHLIB_RELAX_TOKEN_SCOPE", "1")
if not os.environ.get("SSL_CERT_FILE") and Path("/root/.ccr/ca-bundle.crt").exists():
    os.environ["SSL_CERT_FILE"] = "/root/.ccr/ca-bundle.crt"
    os.environ.setdefault("REQUESTS_CA_BUNDLE", "/root/.ccr/ca-bundle.crt")
    os.environ.setdefault("HTTPLIB2_CA_CERTS", "/root/.ccr/ca-bundle.crt")

SECRET = Path(os.environ.get("YT_CLIENT_SECRET", ROOT / ".secrets/youtube_client_secret.json"))
TOKEN = Path(os.environ.get("YT_TOKEN", ROOT / ".secrets/youtube_token.json"))
PENDING = ROOT / ".secrets/youtube_auth_pending.json"
SCHEDULE = ROOT / "youtube/schedule.json"
LOG = ROOT / "youtube/uploads.jsonl"
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube",
]
REDIRECT = "http://localhost"

try:
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import Flow
    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload
except ImportError:
    sys.exit("missing libs: pip install google-api-python-client google-auth-oauthlib")


def cmd_auth(code):
    if not SECRET.exists():
        sys.exit(f"client secret not found: {SECRET}")
    if code is None:
        flow = Flow.from_client_secrets_file(str(SECRET), scopes=SCOPES, redirect_uri=REDIRECT, autogenerate_code_verifier=True)
        url, state = flow.authorization_url(access_type="offline", prompt="consent", include_granted_scopes="true")
        PENDING.parent.mkdir(parents=True, exist_ok=True)
        PENDING.write_text(json.dumps({"state": state, "code_verifier": flow.code_verifier}))
        os.chmod(PENDING, 0o600)
        print(url)
        return
    if not PENDING.exists():
        sys.exit("run `auth` without --code first")
    pending = json.loads(PENDING.read_text())
    if code.startswith("http"):
        q = parse_qs(urlparse(code).query)
        if "error" in q:
            sys.exit(f"Google returned an error: {q['error'][0]}")
        code = q.get("code", [""])[0]
    flow = Flow.from_client_secrets_file(str(SECRET), scopes=SCOPES, redirect_uri=REDIRECT, state=pending["state"])
    flow.code_verifier = pending["code_verifier"]
    flow.fetch_token(code=code)
    TOKEN.write_text(flow.credentials.to_json())
    os.chmod(TOKEN, 0o600)
    PENDING.unlink(missing_ok=True)
    print("signed in")
    cmd_whoami()


def creds():
    if not TOKEN.exists():
        sys.exit("not signed in — see the header of this script")
    c = Credentials.from_authorized_user_file(str(TOKEN), SCOPES)
    if not c.valid:
        if c.expired and c.refresh_token:
            c.refresh(Request())
            TOKEN.write_text(c.to_json())
        else:
            sys.exit("token invalid — run auth again")
    return c


def yt():
    return build("youtube", "v3", credentials=creds(), cache_discovery=False)


def cmd_whoami():
    r = yt().channels().list(part="snippet,statistics", mine=True).execute()
    items = r.get("items", [])
    if not items:
        sys.exit("this Google account has no YouTube channel")
    ch = items[0]
    print(f"channel: {ch['snippet']['title']}  (id {ch['id']}, {ch['statistics'].get('subscriberCount', '?')} subscribers)")


def uploaded():
    if not LOG.exists():
        return {}
    out = {}
    for line in LOG.read_text().splitlines():
        if line.strip():
            r = json.loads(line)
            out[r["id"]] = r
    return out


def body_for(v):
    title = v["title"]
    if v["format"] == "short" and "#shorts" not in title.lower():
        title = f"{title} #Shorts"
    tags_line = " ".join("#" + h.lstrip("#") for h in v.get("hashtags", [])[:15])
    desc = v["description"].rstrip() + "\n\nFollow Chalk Talk for more numbers on the board.\n\n" + tags_line
    return {
        "snippet": {"title": title[:100], "description": desc[:5000], "tags": v.get("tags", [])[:30], "categoryId": v.get("categoryId", "27")},
        "status": {"privacyStatus": "private", "publishAt": v["publishAt"], "selfDeclaredMadeForKids": False, "embeddable": True},
    }


def thumbnail(v):
    if "thumbnailAt" not in v:
        return None
    out = ROOT / "out" / f"{v['id']}-thumb.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(v["thumbnailAt"]), "-i", str(ROOT / "out" / f"{v['id']}.mp4"),
                    "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "2", str(out)], check=True)
    return out


def cmd_plan_or_upload(only, dry):
    sched = json.loads(SCHEDULE.read_text())
    done = uploaded()
    now = datetime.now(timezone.utc)
    vids = [v for v in sched["videos"] if not only or v["id"] in only]
    if not vids:
        sys.exit(f"no such id in schedule: {only}")
    api = None if dry else yt()
    for v in sorted(vids, key=lambda x: x["publishAt"]):
        f = ROOT / "out" / f"{v['id']}.mp4"
        when = datetime.fromisoformat(v["publishAt"].replace("Z", "+00:00"))
        flag = "UPLOADED " + done[v["id"]]["url"] if v["id"] in done else ("missing file!" if not f.exists() else "ready")
        if when <= now:
            flag += "  ⚠ publishAt is in the past"
        b = body_for(v)
        print(f"{v['publishAt']}  {v['id']:<20} {b['snippet']['title'][:60]:<60} {flag}")
        if dry or v["id"] in done:
            continue
        if not f.exists():
            print("   skipped: render first")
            continue
        if when <= now:
            print("   skipped: move publishAt into the future")
            continue
        req = api.videos().insert(part="snippet,status", body=b,
                                  media_body=MediaFileUpload(str(f), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True))
        resp, tries = None, 0
        while resp is None:
            try:
                st, resp = req.next_chunk()
            except HttpError as e:
                if e.resp.status in (500, 502, 503, 504) and tries < 5:
                    tries += 1
                    time.sleep(2 ** tries)
                    continue
                raise
        vid = resp["id"]
        url = f"https://youtube.com/shorts/{vid}" if v["format"] == "short" else f"https://youtu.be/{vid}"
        st = resp["status"]
        print(f"   ✅ {url}  privacy={st.get('privacyStatus')} publishAt={st.get('publishAt')} uploadStatus={st.get('uploadStatus')}")
        th = thumbnail(v)
        if th:
            try:
                api.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(th), mimetype="image/jpeg")).execute()
                print("   thumbnail set")
            except HttpError as e:
                print(f"   ⚠ thumbnail not set ({e.resp.status}) — channel may need phone verification")
        LOG.parent.mkdir(exist_ok=True)
        with LOG.open("a") as fh:
            fh.write(json.dumps({"id": v["id"], "videoId": vid, "url": url, "publishAt": v["publishAt"],
                                 "uploadedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}) + "\n")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("auth")
    a.add_argument("--code")
    sub.add_parser("whoami")
    p = sub.add_parser("plan")
    p.add_argument("ids", nargs="*")
    u = sub.add_parser("upload")
    u.add_argument("ids", nargs="*")
    x = ap.parse_args()
    if x.cmd == "auth":
        cmd_auth(x.code)
    elif x.cmd == "whoami":
        cmd_whoami()
    else:
        cmd_plan_or_upload(x.ids, x.cmd == "plan")


if __name__ == "__main__":
    main()
