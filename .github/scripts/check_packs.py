"""Check every pack folder: its files and the metadata block at the top of its README.md.

Run from the repository root: python3 .github/scripts/check_packs.py
Set GITHUB_TOKEN to check that every author is a real GitHub account.
"""
import json, os, pathlib, re, sys, urllib.error, urllib.request

REQUIRED = ["name", "author", "version", "type", "tags", "minecraft", "mtr"]
TYPES = {"vehicles", "eyecandy", "signs", "rails", "other"}
LISTS = {"author", "tags", "minecraft"}
errors = []


def parse_front_matter(text):
    match = re.match(r"﻿?---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(\r?\n|$)", text, re.S)
    if not match:
        return None
    data, list_key = {}, None
    unquote = lambda v: re.sub(r'^(["\'])(.*)\1$', r"\2", v.strip())
    for line in match.group(1).splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        item = re.match(r"^\s*-\s*(.*)$", line)
        if item and list_key:
            data[list_key].append(unquote(item.group(1)))
            continue
        pair = re.match(r"^([A-Za-z][\w-]*)\s*:\s*(.*)$", line)
        if not pair:
            continue
        key, value = pair.group(1).lower(), pair.group(2).strip()
        list_key = None
        if not value:
            data[key], list_key = [], key
        elif value.startswith("[") and value.endswith("]"):
            data[key] = [unquote(v) for v in value[1:-1].split(",") if v.strip()]
        else:
            data[key] = unquote(value)
    return data


def github_user_exists(login):
    request = urllib.request.Request(f"https://api.github.com/users/{login}", headers={"User-Agent": "pack-check"})
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request) as response:
            return json.load(response).get("type") in ("User", "Organization")
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return False
        raise


for folder in sorted(p for p in pathlib.Path("packs").iterdir() if p.is_dir()):
    where = f"packs/{folder.name}"
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", folder.name):
        errors.append(f"{where}: folder name must be lowercase letters, digits and dashes")
    zips = list(folder.glob("*.zip"))
    if len(zips) != 1:
        errors.append(f"{where}: needs exactly one .zip, found {len(zips)}")
    if not any((folder / f"thumbnail.{ext}").exists() for ext in ("png", "jpg", "jpeg", "webp")):
        errors.append(f"{where}: thumbnail.png (or .jpg/.webp) is missing")
    if any(p.is_dir() for p in folder.iterdir()):
        errors.append(f"{where}: subfolders are not allowed")
    readme = folder / "README.md"
    if not readme.exists():
        errors.append(f"{where}: README.md is missing")
        continue
    data = parse_front_matter(readme.read_text(encoding="utf-8"))
    if data is None:
        errors.append(f"{where}/README.md: must start with the metadata block between --- lines (see CONTRIBUTING.md)")
        continue
    for key in REQUIRED:
        if not data.get(key):
            errors.append(f"{where}/README.md: metadata needs '{key}'")
    for key in LISTS:
        if isinstance(data.get(key), str):
            data[key] = [data[key]]
    if data.get("version") and not re.fullmatch(r"\d+\.\d+\.\d+", data["version"]):
        errors.append(f"{where}/README.md: version must look like 1.0.0, not '{data['version']}'")
    if data.get("type") and data["type"] not in TYPES:
        errors.append(f"{where}/README.md: type must be one of {', '.join(sorted(TYPES))}, not '{data['type']}'")
    if data.get("type") == "vehicles":
        for key in ("country", "agency"):
            if not data.get(key):
                errors.append(f"{where}/README.md: a vehicles pack needs '{key}'")
    if data.get("color") and not re.fullmatch(r"#[0-9a-fA-F]{6}", data["color"]):
        errors.append(f"{where}/README.md: color must look like \"#1d5aa6\", not '{data['color']}'")
    if data.get("short") and not re.fullmatch(r"[A-Za-z0-9]{1,5}", data["short"]):
        errors.append(f"{where}/README.md: short must be 1 to 5 letters or digits, not '{data['short']}'")
    for author in data.get("author") or []:
        login = author[1:] if author.startswith("@") else None
        if not login or not re.fullmatch(r"[A-Za-z0-9](-?[A-Za-z0-9])*", login):
            errors.append(f"{where}/README.md: author '{author}' must be a GitHub account written as \"@username\"")
        elif not github_user_exists(login):
            errors.append(f"{where}/README.md: author '{author}' is not a GitHub account")

import subprocess
if subprocess.run([sys.executable, ".github/scripts/make_sitemap.py", "--check"]).returncode:
    errors.append("docs/sitemap.xml is out of date: run python3 .github/scripts/make_sitemap.py and commit it")

if errors:
    print("\n".join("✗ " + e for e in errors))
    sys.exit(1)
print("All packs look right.")
