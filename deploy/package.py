"""Package the static blog releases as a clock-gated Vercel Node function."""
from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import json
import mimetypes
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import quote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
STAGES = [
    (None, "2026-12-13T23:59:59+01:00"),
    ("2026-12-14T09:00:00+01:00", "2026-12-14T09:00:00+01:00"),
    ("2026-12-14T19:00:00+01:00", "2026-12-14T19:00:00+01:00"),
]
MEDIA = {".png", ".gif", ".mp4", ".woff2"}


def package(target: Path, evening: bool, media_origin: str, repo_url: str | None) -> None:
    if urlsplit(media_origin).scheme != "https":
        raise ValueError("Provide the HTTPS base URL for the published site/assets directory")
    if target.exists() and any(target.iterdir()):
        raise ValueError(f"Choose an empty output directory: {target}")
    (target / "api").mkdir(parents=True)
    (target / "public").mkdir()
    (target / "public/.gitkeep").touch()
    releases, blobs = [], {}
    with tempfile.TemporaryDirectory() as temp:
        for index, (starts, as_of) in enumerate(STAGES if evening else STAGES[:2]):
            site = Path(temp) / str(index)
            command = [sys.executable, str(ROOT / "site/build.py"),
                       "--output", str(site), "--as-of", as_of]
            if repo_url:
                command += ["--repo-url", repo_url]
            subprocess.run(command, check=True, cwd=ROOT)
            urls = {}
            for file in sorted(site.rglob("*")):
                if not file.is_file() or file.name.startswith("."):
                    continue
                url = "/" + file.relative_to(site).as_posix()
                if file.suffix.lower() in MEDIA and url.startswith("/journal-assets/"):
                    entry = {"redirect": media_origin.rstrip("/") + "/" + quote(file.name)}
                else:
                    data = file.read_bytes()
                    ident = hashlib.sha256(data).hexdigest()
                    blobs[ident] = base64.b64encode(data).decode()
                    mime = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
                    if mime.startswith("text/") or mime in {"application/xml","application/json"}:
                        mime += "; charset=utf-8"
                    entry = {"id": ident, "type": mime, "size": len(data)}
                urls[url] = entry
                if url.endswith("/index.html"):
                    directory = url.removesuffix("index.html")
                    urls[directory] = entry
                    if directory != "/":
                        urls[directory[:-1]] = entry
            if "/" not in urls:
                raise RuntimeError("The static build did not produce a home page")
            releases.append({"from": starts, "paths": urls})
    packed = json.dumps({"releases":releases,"blobs":blobs},separators=(",",":")).encode()
    encoded = base64.b64encode(gzip.compress(packed,mtime=0)).decode()
    source = (ROOT / "deploy/serve.cjs").read_text()
    (target / "api/serve.js").write_text(source.replace('"__PACKED_RELEASES__"', json.dumps(encoded)))
    config = {
        "$schema": "https://openapi.vercel.sh/vercel.json",
        "framework": None, "outputDirectory": "public",
        "rewrites": [{"source": "/:rest*", "destination": "/api/serve?__kaoly_path=:rest*"}],
    }
    (target / "vercel.json").write_text(json.dumps(config,indent=2)+"\n")
    print(f"Packaged {len(releases)} release stages in {target}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--public-release", action="store_true", help="Arm the verified evening release")
    parser.add_argument("--repo-url", help="Public source repository URL for the articles")
    parser.add_argument("--media-origin", default="https://cdn.jsdelivr.net/gh/gabe-maxxing/kaoly-crawl-rag@main/site/assets",
                        help="HTTPS base for the public site/assets directory; pin a commit for reproducible deployments")
    args = parser.parse_args()
    package(args.output.resolve(), args.public_release, args.media_origin, args.repo_url)
