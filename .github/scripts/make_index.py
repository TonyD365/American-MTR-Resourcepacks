"""Write docs/packs.json: every pack's files and the history of its zip, so the website needs no GitHub API calls.

Run from the repository root with the full git history (actions/checkout with fetch-depth: 0).
  python3 .github/scripts/make_index.py          write docs/packs.json
  python3 .github/scripts/make_index.py --check  fail if docs/packs.json is out of date
"""
import json, os, re, subprocess, sys

REPO = "https://github.com/TonyD365/World-MTR-Resourcepacks"
OUT = "docs/packs.json"


def history(path):
    """Commits that changed path, newest first, without merge commits (the site names each one by its date)."""
    log = subprocess.run(["git", "log", "--no-merges", "--format=%H%x1f%cI%x1f%an%x1f%B%x1e", "--", path],
                         capture_output=True, text=True, check=True).stdout
    out = []
    for record in log.split("\x1e"):
        if not record.strip():
            continue
        sha, date, author, message = record.strip("\n").split("\x1f", 3)
        if re.match(r"Merge (pull request|branch)", message):
            continue
        out.append(dict(sha=sha, date=date, message=message.strip(), url=f"{REPO}/commit/{sha}", author=author))
    return out


def build():
    packs = []
    for id in sorted(os.listdir("packs")):
        folder = f"packs/{id}"
        if not os.path.isdir(folder):
            continue
        files = sorted(os.listdir(folder))
        zips = [f for f in files if f.lower().endswith(".zip")]
        if not zips:
            continue
        zip_path = f"{folder}/{zips[0]}"
        thumb = next((f for f in files if re.fullmatch(r"thumbnail\.(png|jpe?g|webp)", f, re.I)), None)
        readme = next((f for f in files if f.lower() == "readme.md"), None)
        packs.append(dict(id=id, folder=folder,
                          zip=dict(name=zips[0], path=zip_path, size=os.path.getsize(zip_path)),
                          thumbnail=f"{folder}/{thumb}" if thumb else None,
                          readme=f"{folder}/{readme}" if readme else None,
                          history=history(zip_path)))
    return json.dumps(dict(packs=packs), indent=1, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    text = build()
    if "--check" in sys.argv:
        old = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
        if old != text:
            sys.exit(f"{OUT} is out of date: run python3 .github/scripts/make_index.py")
    else:
        open(OUT, "w", encoding="utf-8").write(text)
        print(f"wrote {OUT}")
