# Form in Motion — 3D Furniture Website Design

Design prototype only. No sales or live enquiries. Open Showroom.html locally with WebGL 2. Fonts, artwork, models and scripts are embedded. No server is needed for review. The brand name, model geometry, dimensions and international routes are illustrative. The workshop must confirm feasibility and pricing. Project briefs download on the device. There is no outbound email or customer database.

## Page guide

- #/ opens the four-scene showroom and a selection of furniture.
- #/catalogue includes 41 concepts, category filters, search and pagination.
- #/piece/9 opens the Vault bookshelf. Use the same address format for pieces 1 through 41. Rotate a piece and choose a preview finish before adding it to the brief.
- #/size-planner lets you experiment with the proportions of a console, desk or shelving.
- #/workshop explains three ways to shape a steel structure, then follows four stages from idea to handover.
- #/questions filters design and order enquiries. #/worldwide shows the interactive globe.
- #/project shows a single project draft. Download it before closing or refreshing the page.

## Design system

Manrope sets the interface, headings and text. Instrument Serif italic marks a short phrase in display headings. The core surfaces use warm paper (#F6F3EC), linen (#E9E3D8) and charcoal (#24211E). Copper (#8C452A) marks selected controls and small labels on paper. Light metal highlights appear on dark surfaces. The workshop coil changes geometry within one finish. Product finishes are independent of interface colours.

## Source

Run npm ci followed by node build.cjs to regenerate Showroom.html. Layout and navigation use layout.html, after.html and after.js. Shared typography, page layouts and palette are in system.css. Stage and workshop animation are in stage.js and motion.js. Product geometry and finish rendering use pieces.js, geometry.js and designs.js. Run node review9.cjs for browser checks. The scripts expect a Windows Playwright Chromium path. Adjust that executable path if necessary. Third-party credits are in Licenses.txt.

## References

- [OFFFICE furniture presentation](https://webgpu.com/showcase/offfice-furniture-studio-portfolio-webgl/) informed the use of rotating products and minimal navigation.
- [Igloo Inc.](https://www.igloo.inc/) informed the idea of a journey through changing environments.
- [Awwwards presentation with furniture catalogue examples](https://assets.awwwards.com/awards/gallery/2020/09/live-presentation-jonas-bruno.pdf#page=10) informed the contrast between large editorial type and a practical index.

No reference site imagery or model assets were used. The catalogue uses the 41 product records supplied for this project. The short names and models are illustrative. Confirm all geometry, materials and claims with the workshop before publishing.

