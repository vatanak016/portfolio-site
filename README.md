# Portfolio site

A static portfolio site for GitHub Pages. You don't need a build step or any frameworks. Every project lives in its own folder, so adding project #50 is as easy as adding project #5.

```
portfolio/
├── index.html              Home page (hero, featured, all projects, about)
├── project.html            Detail page for any project: project.html?p=<folder>
├── data/site.json          Your name, intro, links, bio, skills, experience
├── projects/
│   ├── index.json          List of project folders (auto-generated)
│   └── vision-sorting-arm/
│       ├── project.json    Title, date, tags, cover, media list…
│       ├── description.md  The write-up (Markdown)
│       └── cover.svg       Plus any photos / videos
├── assets/css/style.css    All styling (colors at the top)
├── assets/js/              Site code (no need to edit)
└── tools/                  Helper scripts
```

## Put it online (GitHub Pages)

1. On GitHub, create a **public** repository named exactly `vatanak016.github.io`.
2. Upload everything inside this folder (not the folder itself) to the repo, or push it with git:
   ```bash
   git init
   git add .
   git commit -m "Portfolio site"
   git branch -M main
   git remote add origin https://github.com/vatanak016/vatanak016.github.io.git
   git push -u origin main
   ```
3. In the repo, open **Settings → Pages**. Under *Build and deployment*, set Source to **Deploy from a branch**, then pick branch `main` and folder `/ (root)`.
4. After a minute or two, the site is live at **https://vatanak016.github.io**.

Every push after that updates the site automatically.

## Preview on your computer

The pages load their content with `fetch`, so double-clicking `index.html` won't work. Run a tiny server from inside this folder instead:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Add a project

```bash
python3 tools/new_project.py "Line Following Robot"
```

This creates `projects/line-following-robot/` with a `project.json` and `description.md` to fill in, and adds the project to the site. Then:

1. Copy your photos and videos into that folder.
2. Edit `project.json`:

| Field | What it does |
|---|---|
| `title`, `summary` | Shown on cards and at the top of the project page |
| `date` | `"YYYY-MM"`. Projects are sorted newest first |
| `endDate` | Optional, also `"YYYY-MM"` |
| `status` | e.g. `"Completed"`, `"In progress"` |
| `tags` | Used for the filter buttons on the home page |
| `featured` | `true` puts it in the big "Featured work" section |
| `role`, `team`, `context` | Shown in the sidebar on the project page (leave `""` to hide) |
| `cover` | Card and header image. A short `.mp4` also works and autoplays muted |
| `links` | Buttons like `{"label": "Code", "url": "https://github.com/..."}` |
| `media` | Gallery items (see below) |
| `hidden` | `true` hides the project without deleting it |

**Media items** (all paths are relative to the project folder):

```json
"media": [
  { "src": "board.jpg",  "caption": "Final PCB" },
  { "src": "demo.mp4",   "caption": "Demo run", "poster": "demo-poster.jpg" },
  { "youtube": "dQw4w9WgXcQ", "caption": "Full walkthrough" }
]
```

Images open in a full-screen viewer when clicked. You can also put images right inside the write-up with `![caption](photo.jpg)`.

3. Write the story in `description.md`. It supports headings (`##`), lists, **bold**, *italic*, `code`, links, images and code blocks.

If you add or rename a project folder by hand, run `python3 tools/update_index.py`. It rebuilds the list and warns you about missing files or broken JSON.

## Photos and video tips

- Resize photos to about 1600 px wide and save them as JPG or WebP. Phone photos straight from the camera are 3–8 MB each and make the site slow.
- GitHub rejects files over 100 MB, and the whole site should stay under about 1 GB. Keep repo videos short (under ~20 MB). Put long videos on YouTube and use the `youtube` field.
- To compress a video with ffmpeg:
  `ffmpeg -i input.mov -vf scale=1280:-2 -c:v libx264 -crf 26 -preset veryfast -an demo.mp4`
  (Remove `-an` to keep the sound.)

## Personalize

- **Your info:** edit `data/site.json`. Replace the LinkedIn and email placeholders, and drop your resume in as `assets/resume.pdf` (or remove that link).
- **Colors and fonts:** change the variables at the top of `assets/css/style.css`. Dark mode follows the visitor's system setting.
- **Starter projects:** the six included projects have placeholder cover art. Swap in real photos by replacing `cover.svg` (and updating `"cover"` in `project.json` if the file name changes).
