# Grand Birthday Website for Mom

A warm, smooth-scrolling, interactive birthday celebration website built with pure HTML, CSS, and JavaScript (no build step or dependencies needed).

## Included Features
- **Grand Welcome Entrance** — Full-screen invitation overlay with live theme picking, confetti burst, and optional custom background music (`music/song.mp3`).
- **4 Switchable Celebration Themes** — *Champagne Ivory*, *Blossom Rose*, *Midnight Gala*, and *Sunset Marigold*.
- **Smooth Scrolling & Transitions** — Top scroll-progress ribbon, subtle hero parallax, scroll-triggered reveals, and active section highlights.
- **Photo Placeholders (Upload Anytime)** — Click or drag & drop photos directly into the Hero Portrait, Story Chapters, or Memory Carousel slides. Uploaded photos are compressed and saved in your browser's `localStorage`.
- **Interactive Memory Carousel** — Smooth center-focused sliding gallery with swipe/arrow controls, dots, auto-slide toggle, lightbox viewer, and **+ Add Memory Slide**.
- **5 Celebration Mini-Tasks + Grand Surprise Letter** — Light & blow out the cake candles, pop 5 praise balloons, unwrap a golden promise gift box, send roses/chocolates/cake & petals, and pin a birthday wish to unlock the wax-sealed surprise letter & fireworks finale.
- **Wish Wall & Live Card Theme Composer** — Guests can customize wish cards (Gold Foil, Rose Silk, Marigold, Midnight Star), pick a sticker, preview live, and browse wishes in either Wall Grid or Card Carousel view.
- **Personalize Modal & Export** — Click **Customize** in the header to change Mom's name, milestone headline, date subtitle, and surprise letter. Use **Export Wishes (JSON)** in the footer to save everyone's messages.

## How to Use
1. Open `index.html` in any modern browser (or use Live Server in VS Code).
2. Add your chosen song as `music/song.mp3` so the **Enter with Music** and `♪` toggle buttons play it on loop.
3. Click **Customize** to enter her name and personal message.
4. Click any photo placeholder to upload your photos directly in the browser (or drag and drop image files onto the frames).

### Optional: Hardcoding Permanent Photos in `photos/`
If you want photos bundled permanently inside the site for everyone visiting a deployed URL:
1. Copy your images into the `photos/` folder (for example, `photos/hero.jpg`, `photos/story-1.jpg`, `photos/mem-1.jpg`).
2. Add `<img src="photos/hero.jpg" alt="Mom portrait" />` inside the matching `.photo-slot` element in `index.html` (and add the class `has-photo`), or preload `state.photos` in `script.js`.
