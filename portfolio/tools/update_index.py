#!/usr/bin/env python3
"""Rebuild projects/index.json from the folders in projects/.

Usage:
    python3 tools/update_index.py

Every folder in projects/ that contains a project.json is listed.
The site sorts projects by their "date" field, newest first, so the
order in index.json doesn't matter. Set "hidden": true in a
project.json to keep it off the site without deleting it.
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECTS = os.path.join(ROOT, "projects")


def update():
    slugs, problems = [], []
    for name in sorted(os.listdir(PROJECTS)):
        path = os.path.join(PROJECTS, name, "project.json")
        if not os.path.isfile(path):
            continue
        try:
            with open(path) as f:
                data = json.load(f)
            for key in ("title", "date"):
                if key not in data:
                    problems.append(f"{name}: missing \"{key}\"")
            for m in data.get("media", []):
                src = m.get("src")
                if src and not src.startswith(("http", "/")) and not os.path.exists(os.path.join(PROJECTS, name, src)):
                    problems.append(f"{name}: media file not found: {src}")
            cover = data.get("cover")
            if cover and not cover.startswith(("http", "/")) and not os.path.exists(os.path.join(PROJECTS, name, cover)):
                problems.append(f"{name}: cover file not found: {cover}")
        except json.JSONDecodeError as e:
            problems.append(f"{name}: project.json is not valid JSON ({e})")
            continue
        slugs.append(name)

    with open(os.path.join(PROJECTS, "index.json"), "w") as f:
        json.dump({"projects": slugs}, f, indent=2)
        f.write("\n")
    print(f"index.json lists {len(slugs)} projects.")
    for p in problems:
        print("  warning:", p)


if __name__ == "__main__":
    update()
