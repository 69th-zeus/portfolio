# Portfolio · Ayush Kumar Gupta

Live at https://69th-zeus.github.io/portfolio/

A single static page laid out like a film production board: paper, ink and two storyboard pencils.
No framework or build step: `index.html`, `static/css/site.css` and `static/js/site.js`.

## Run locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## What's where

| Path | What |
|---|---|
| `static/img/` | Hero layers, project covers, video posters, resume preview, link-preview card |
| `static/fonts/` | Big Shoulders Display, Hanken Grotesk, Martian Mono (SIL Open Font License), self-hosted |
| `static/videos/` | The pixel-art "An average day" loop |
| `static/Ayush Gupta Resume.*` | The resume the page offers as PDF or DOCX |

Videos play from YouTube and only load when you press play.

## Keyboard

`1`–`7` jump to a chapter, `M` opens chapter select.

## Updating the resume

Replace both files in `static/`, then regenerate `static/img/resume-preview.webp` from page 1 of the PDF,
and update the file sizes shown next to the PDF/DOCX toggle in `index.html`.

Illustrations were made with image models and art-directed by me; I don't claim ownership of them.
