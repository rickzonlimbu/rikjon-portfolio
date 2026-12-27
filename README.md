# Rikjon Nembang, portfolio

A static site in HTML, CSS and JavaScript. No build step and no libraries.

- `index.html`: all content
- `css/style.css`: colours (at the top, in `:root`), type and layout
- `js/script.js`: hero canvas, theme, menu, scroll effects, interactive demos, reel playback, copy email
- `assets/work`: project images, `assets/reels`: the reel, `assets/company-logos`, `assets/tools`: tool icons, `assets/fonts`

Preview: `python3 -m http.server 8000`, then open http://localhost:8000.
Deploy: push to GitHub; Vercel serves the folder. `vercel.json` maps old addresses such as `/experience` to the page.
