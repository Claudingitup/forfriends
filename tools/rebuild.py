#!/usr/bin/env python3
"""Rebuild docs/ after a change, without touching the mods you did not change.

  python3 tools/rebuild.py                          page, text or style changes only
  python3 tools/rebuild.py my-mod=/folder/with/zips  a new mod, or a new version of one

The folder holds the zip(s) named in tools/mods_config.json. Mods you don't name keep the files
that are already in docs/files. Read CLAUDE.md before you add a mod.
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

TOOLS = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(os.path.dirname(TOOLS), "docs")
SITE = "https://claudingitup.github.io/forfriends"


def same_mod(a, b):
    """Equal apart from the build time."""
    strip = lambda d: {**d, "updatedAt": "", "release": {**d["release"], "publishedAt": ""}}
    return strip(a) == strip(b)


def main():
    given = dict(x.split("=", 1) for x in sys.argv[1:])
    cfg = json.load(open(os.path.join(TOOLS, "mods_config.json"), encoding="utf-8"))
    unknown = set(given) - {m["id"] for m in cfg["mods"]}
    if unknown:
        sys.exit(f"Not in tools/mods_config.json: {', '.join(sorted(unknown))}")
    with tempfile.TemporaryDirectory() as tmp:
        out, args = os.path.join(tmp, "out"), []
        for m in cfg["mods"]:
            if not m.get("cleared"):
                continue
            src = given.get(m["id"])
            if not src:
                src = os.path.join(DOCS, "files", *m["release"]["filesDir"].split("/"))
                if not os.path.isdir(src):
                    sys.exit(f"{m['id']}: {m['release']['filesDir']} is not in docs/files yet, run: rebuild.py {m['id']}=FOLDER")
            args += ["--release-root", f"{m['id']}={os.path.abspath(src)}"]
        run = subprocess.run([sys.executable, os.path.join(TOOLS, "build_source.py"), "--site-url", SITE, *args, "--out", out],
                             stdout=subprocess.PIPE, text=True)
        if run.returncode:
            sys.exit(run.returncode)  # docs/ is still as it was
        print("".join(l + "\n" for l in run.stdout.splitlines() if l.startswith(("NOTE", "SKIP"))), end="")
        for m in cfg["mods"]:
            old, new = (os.path.join(d, "mods", m["id"] + ".json") for d in (DOCS, out))
            if os.path.exists(old) and os.path.exists(new) and same_mod(json.load(open(old, encoding="utf-8")), json.load(open(new, encoding="utf-8"))):
                shutil.copyfile(old, new)
        for name in ["mods", "files", "media"] + [m["id"] for m in cfg["mods"]]:
            shutil.rmtree(os.path.join(DOCS, name), ignore_errors=True)
        shutil.copytree(out, DOCS, dirs_exist_ok=True)  # browser tools such as docs/hero-themes stay
    print("docs/ is rebuilt. Look at the page, then check `git status`: only your own mod may have changed.")


if __name__ == "__main__":
    main()
