# Form in Motion — 3D Furniture Website Design

**Interactive design prototype only.** This portfolio study explores motion, typography and product discovery for a fictional metal furniture studio. It does not process orders, send enquiries, confirm manufacturing specifications or offer shipping services.

Explore a four-scene scroll sequence, 41 Three.js models, shared transitions between cards and product views, a dimension planner and a globe with illustrative routes. Briefs download as text to the visitor’s device. All form data stays in the browser.

## Run locally

Use Node.js 22 or later. Run the following commands from the repository root.

```sh
npm ci --prefix Studio/MotionLab
node build.cjs
```

Open `dist/index.html` in a WebGL 2 browser. The build includes local assets and font licences. Reduced motion and static fallback images are supported.

## Hosting

Vercel builds the standalone file and publishes only `dist`. The design uses hash routes so product links can be refreshed directly.

## Review

See [the page guide](Studio/MotionLab/Review.md) and [third-party licences](Studio/MotionLab/Licenses.txt). The optional Chromium checks in Studio/MotionLab use Playwright and a local Windows browser path.
