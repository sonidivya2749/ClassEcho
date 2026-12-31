import os, re, secrets
from urllib.parse import urlparse
from fastapi import HTTPException
from slowapi import Limiter
from slowapi.util import get_remote_address
from dotenv import load_dotenv

load_dotenv()
limiter = Limiter(key_func=get_remote_address)
YOUTUBE_HOSTS = {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"}

def is_youtube_url(url: str) -> bool:
    try:
        p = urlparse(url)
        return p.scheme in ("http", "https") and p.hostname in YOUTUBE_HOSTS and p.port is None and "@" not in p.netloc and "\\" not in url
    except ValueError:
        return False

def valid_id(value: str) -> str:
    if not re.fullmatch(r"[0-9a-f]{8}", value):
        raise HTTPException(status_code=404, detail="Not found")
    return value

def require_admin(admin_sec: str):
    key = os.getenv("ADMIN_SEC")
    if not key or not secrets.compare_digest(admin_sec.encode(), key.encode()):
        raise HTTPException(status_code=401, detail="Unauthorized")
