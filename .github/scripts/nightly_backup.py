#!/usr/bin/env python3
"""RailwayPrep nightly backup: pg_dump (public+auth) -> manifest -> openssl
AES-256 encrypt (owner passphrase) -> private Drive folder -> retention
7 daily + 4 Sunday-weekly + 12 month-first monthly.

Secrets sirf environment (GitHub Secrets) se. Kuch secret print nahi hota.
Retention sirf is script ke banaye pattern (railwayprep-YYYY-MM-DD-HHMM.dump.enc)
par lagti hai — purani/interim file kabhi auto-delete nahi hoti.
Restore: openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in file.enc -out backup.dump
phir pg_restore naye Supabase project me."""
import hashlib, json, os, re, subprocess
from datetime import datetime, timezone, timedelta

IST = timezone(timedelta(hours=5, minutes=30))
now = datetime.now(IST)
stamp = now.strftime("%Y-%m-%d-%H%M")
dump = f"/tmp/railwayprep-{stamp}.dump"
enc = dump + ".enc"

db_url = os.environ["SUPABASE_DB_URL"].strip()

def annotate(msg):
    # GitHub annotation: logs admin-only hain, annotation API se dikhta hai.
    # Sirf sanitized stage/error jata hai — secret value kabhi nahi.
    safe = msg.replace("%", "%25").replace("\r", " ").replace("\n", " | ")[:900]
    print(f"::error title=Nightly Backup::{safe}", flush=True)

# URL ki shape check (host/port/user public hain; password kabhi print nahi)
from urllib.parse import urlparse, unquote
try:
    u = urlparse(db_url)
    shape = (f"scheme={u.scheme} host={u.hostname} port={u.port} "
             f"user={u.username} db={u.path} password_set={bool(u.password)} "
             f"placeholder={'YOUR-PASSWORD' in db_url or 'PASSWORD@' in db_url} "
             f"brackets={'[' in db_url or ']' in db_url} "
             f"inner_space={any(c.isspace() for c in db_url)}")
except Exception as e:
    shape = f"url_parse_error={type(e).__name__}"
print("db_url shape:", shape, flush=True)
print("stage: pg_dump start", flush=True)
r = subprocess.run(["pg_dump", db_url, "-Fc", "-n", "public", "-n", "auth", "-f", dump],
                   capture_output=True, text=True)
if r.returncode:
    # stderr me host/user aa sakta hai, password kabhi nahi (URL print nahi karte)
    print("pg_dump failed:", r.stderr.strip()[-500:], flush=True)
    annotate(f"pg_dump failed | {shape} | {r.stderr.strip()[-500:]}")
    raise SystemExit(1)
print("stage: pg_dump done", os.path.getsize(dump), "bytes", flush=True)

import psycopg2
conn = psycopg2.connect(db_url); cur = conn.cursor()
counts = {}
for schema, table in [("auth", "users"), ("public", "profiles"),
                      ("public", "pass_pro_payments"), ("public", "test_attempts")]:
    cur.execute(f'select count(*) from "{schema}"."{table}"')
    counts[f"{schema}.{table}"] = cur.fetchone()[0]
conn.close()

subprocess.run(["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "200000", "-salt",
                "-in", dump, "-out", enc, "-pass", "env:BACKUP_PASSPHRASE"], check=True)
os.remove(dump)  # khula dump runner par bhi na rahe
manifest = {"backup_time_ist": stamp, "format": "pg_dump custom (public+auth)",
            "encryption": "openssl aes-256-cbc pbkdf2 iter200000, owner passphrase",
            "encrypted_file": os.path.basename(enc), "encrypted_bytes": os.path.getsize(enc),
            "encrypted_sha256": hashlib.sha256(open(enc, "rb").read()).hexdigest(),
            "key_counts": counts}
mpath = f"/tmp/manifest-{stamp}.json"
json.dump(manifest, open(mpath, "w"), indent=1)
print("backup ready", stamp, counts, manifest["encrypted_bytes"], "bytes")

from google.oauth2 import service_account
from google.oauth2.credentials import Credentials as UserCredentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
try:
    print("stage: drive upload start", flush=True)
    _info = json.loads(os.environ["DRIVE_SA_JSON"].strip())
    # Service account ke paas Drive storage quota nahi hota (403) — isliye
    # owner ke OAuth refresh-token wala JSON bhi chalega (file owner = user).
    if _info.get("refresh_token"):
        creds = UserCredentials.from_authorized_user_info(
            _info, scopes=["https://www.googleapis.com/auth/drive"])
    else:
        creds = service_account.Credentials.from_service_account_info(
            _info, scopes=["https://www.googleapis.com/auth/drive"])
    drive = build("drive", "v3", credentials=creds)
    folder = os.environ["DRIVE_BACKUP_FOLDER_ID"]
    for path in (enc, mpath):
        drive.files().create(body={"name": os.path.basename(path), "parents": [folder]},
                             media_body=MediaFileUpload(path), fields="id").execute()
    print("uploaded to Drive folder")
except Exception as e:
    annotate(f"drive stage failed | {type(e).__name__}: {str(e)[:500]}")
    raise

# retention: sirf is script ka pattern; interim/purani file kabhi nahi mitegi
pat = re.compile(r"^railwayprep-\d{4}-\d{2}-\d{2}-\d{4}\.dump\.enc$")
files = drive.files().list(
    q=f"'{folder}' in parents and trashed=false",
    fields="files(id,name,createdTime)", pageSize=200).execute()["files"]
files = [f for f in files if pat.match(f["name"])]
files.sort(key=lambda f: f["createdTime"], reverse=True)
keep, daily, weekly, monthly = set(), 0, 0, 0
for f in files:
    d = datetime.fromisoformat(f["createdTime"].replace("Z", "+00:00")).astimezone(IST)
    if daily < 7:
        keep.add(f["id"]); daily += 1
    elif d.weekday() == 6 and weekly < 4:
        keep.add(f["id"]); weekly += 1
    elif d.day == 1 and monthly < 12:
        keep.add(f["id"]); monthly += 1
for f in files:
    if f["id"] not in keep:
        drive.files().delete(fileId=f["id"]).execute()
        # usi stamp ka manifest bhi hatao
        mname = "manifest-" + f["name"][len("railwayprep-"):-len(".dump.enc")] + ".json"
        for m in drive.files().list(
                q=f"'{folder}' in parents and name='{mname}' and trashed=false",
                fields="files(id)").execute()["files"]:
            drive.files().delete(fileId=m["id"]).execute()
        print("retention deleted", f["name"])
print("retention done, kept", len(keep), "of", len(files), "nightly backups")

