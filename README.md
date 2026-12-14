# Portfolio · Ayush Kumar Gupta

Live at https://69th-zeus.github.io/portfolio/

A single static page with a woodblock-inspired forest diorama, optional Web Audio soundtrack and project showcases.
No build step: publish the repository root to GitHub Pages.

## Run locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## What's where

| Path | What |
|---|---|
| `static/img/` | Hero layers, project covers, video posters, resume preview, link-preview card |
| `static/fonts/` | Big Shoulders, Manrope, Hanken Grotesk, Martian Mono (SIL Open Font License), self-hosted |
| `static/js/knight.js` | A painted relief model using locally hosted Three.js r169 (MIT) |
| `static/videos/` | The pixel-art "An average day" loop |
| `static/Ayush Gupta Resume.*` | The resume the page offers as PDF or DOCX |

The forest uses compressed layers and a painted knight. On fine-pointer devices with WebGL 2, Three.js loads after the page and adds depth using `relief.png`. The model renders on demand and is skipped for reduced motion and data saving.

Project videos load from YouTube on click. The About loop loads when viewed.

The moon in the Painterly Knight project backdrop uses a color-graded spherical projection of the [three.js example moon texture](https://github.com/mrdoob/three.js/blob/dev/examples/textures/planets/moon_1024.jpg).

## Keyboard

`1`–`7` jump to a chapter, `M` opens chapter select.

## Updating the resume

Replace both files in `static/`, then regenerate `static/img/resume-preview.webp` from page 1 of the PDF,
and update the file sizes shown next to the PDF/DOCX toggle in `index.html`.

Illustrations were made with image models and art-directed by me; I don't claim ownership of them.
