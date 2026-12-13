#!/usr/bin/env python3
"""Create a new project folder and register it on the site.

Usage:
    python3 tools/new_project.py "My Project Title"

This makes projects/my-project-title/ with a project.json and a
description.md for you to fill in, then rebuilds projects/index.json.
Put photos and videos in the same folder and list them under "media".
"""
import datetime, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from update_index import update  # noqa: E402

if len(sys.argv) < 2:
    sys.exit(__doc__)

title = " ".join(sys.argv[1:]).strip()
slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
folder = os.path.join(ROOT, "projects", slug)
if os.path.exists(folder):
    sys.exit(f"projects/{slug} already exists.")
os.makedirs(folder)

project = {
    "title": title,
    "date": datetime.date.today().strftime("%Y-%m"),
    "status": "In progress",
    "summary": "One sentence about what this project is.",
    "tags": ["Tag 1", "Tag 2"],
    "featured": False,
    "role": "",
    "team": "",
    "context": "",
    "cover": "cover.jpg",
    "links": [{"label": "Code", "url": "https://github.com/vatanak016/REPO"}],
    "media": [
        {"src": "photo-1.jpg", "caption": "Describe this photo"},
        {"src": "demo.mp4", "caption": "Short demo video"},
        {"youtube": "VIDEO_ID", "caption": "Longer video hosted on YouTube"},
    ],
}
with open(os.path.join(folder, "project.json"), "w") as f:
    json.dump(project, f, indent=2)
    f.write("\n")

with open(os.path.join(folder, "description.md"), "w") as f:
    f.write(f"""## Overview

What is {title}, and why did you build it?

## How it works

- Key part 1
- Key part 2

## Results

What did you measure or show? Keep each claim at the scope you can back up.
""")

update()
print(f"Created projects/{slug}/  ->  edit project.json and description.md, then add your media files.")
