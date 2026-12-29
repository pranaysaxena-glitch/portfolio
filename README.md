# Pranay Saxena — Spatial Portfolio

A responsive, immersive portfolio built with HTML5, CSS3 and vanilla JavaScript. The interface uses CSS perspective, layered architecture, scroll storytelling and pointer-driven parallax without external frameworks or a backend.

## Run locally

From this directory, start a static server:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Project files

- `index.html` — semantic scenes, navigation, project links and contact details.
- `style.css` — responsive visual environment, 2.5D structures, transitions and reduced-motion styles.
- `script.js` — pointer parallax, scroll progress, scene navigation state and interactive technology markers.
- `resume.txt` — downloadable résumé assembled only from information in the portfolio.
- `images/profile.png` — profile portrait used in the About scene.

## Interaction and accessibility

- Mouse and pen pointer movement gently shifts environmental depth layers and nearby typography.
- Scrolling moves the camera through a continuous environmental backdrop; scene content transitions with CSS scroll timelines where supported and an `IntersectionObserver` fallback elsewhere.
- Technology markers support pointer and keyboard interaction.
- Pointer effects and motion are reduced or disabled for touch devices and when `prefers-reduced-motion` is enabled.
- All essential content and navigation remain available without JavaScript.

The reference site is used for broad interaction and spatial storytelling inspiration only; this design and its visual assets are original to this portfolio.
