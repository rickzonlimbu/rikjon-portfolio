# Rikjon Nembang — Portfolio

A responsive static portfolio built with HTML, CSS and JavaScript.

## Project structure

```text
.
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── client-projects/
│   ├── company-logos/
│   └── toolkit-logos/
├── vercel.json
└── README.md
```

## Preview locally

From this directory, run:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Internet access is needed for Google Fonts, Lucide icons and Instagram embeds.

## Deploy

Push this folder to GitHub and import the repository into Vercel as a static site. No build command is required; use the repository root as the output directory. `vercel.json` rewrites the clean section paths (such as `/experience`) to `index.html`.

Before publishing, confirm the listed role dates, replace the LinkedIn placeholder with the correct profile URL, and verify that project descriptions and tools reflect current work.
