# GeoSuite

[![GeoSuite homepage](assets/preview.jpg)](index.html)

GeoSuite turns comma-separated UTF-8 files into GeoJSON point collections. The parser, preview and download run locally. The page has no backend, analytics, external fonts or API keys.

[Mobile preview](assets/mobile.jpg)

## Local preview

Serve this directory with a static server, for example `python -m http.server 8080 --bind 127.0.0.1`, and open [localhost](http://127.0.0.1:8080/). HTTP allows the browser to load local fonts and WebGL textures under one origin.

## Cloudflare Pages

The site is ready to serve directly from the repository root. Keep the existing static deployment, with no framework preset or build command. The output directory is the root containing `index.html`, `styles.css`, `app.js`, `scene.js`, `glass.js` and `assets/`. No Worker, Pages Function, environment variable or package installation is needed.

The Cloudflare project name, production branch, Git integration and custom domains are managed outside this repository. Verify the target in the Pages dashboard before publishing.

## Interaction

The hero uses a WebGL2 orthographic camera, an alpine relief mesh, procedural contour and street textures, and spring-damped input. Drag or move the pointer to tilt the scene. Scrolling changes the spacing between layers. The four buttons isolate a surface or restore the stack. Reduced-motion preferences disable automatic movement. Canvas 2D provides a fallback.

The terrain, coordinates and route are illustrative. They do not represent a surveyed map or the imported file.

## Conversion checks

- Try the sample and download four points. Central Park should have coordinates `[-73.9654, 40.7829]`.
- Choose a UTF-8 CSV up to 10 MiB with distinct headers. Latitude and longitude are auto-detected or set manually. The preview shows up to four rows and 30 columns. All extra columns are exported as string properties.
- Check that missing and out-of-range coordinates are counted and omitted. Choosing the same column twice or providing no valid points disables download.
- Verify the menu, FAQ and layer controls on mobile and desktop. Disable WebGL or enable reduced motion to check the corresponding fallback.

## Design references

The independently implemented scene draws on the layered motion concepts in [LangCore Live2D Studio](https://github.com/Misakago/langcore-live2d-studio) and the multi-plane parallax approach in [Gemini DemoLab](https://github.com/google-gemini/demolab). No character assets or runtime code from those two projects are included. Manrope is distributed under the [SIL Open Font License](assets/Manrope-OFL.txt).

The earlier landing page snapshot remains in `legacy/` for historical reference.

## Liquid Glass

The layer picker loads the MIT-licensed [original engine](https://github.com/bilalgursen/liquid-glass/blob/main/src/components/liquid-glass/engine.ts) from `assets/liquid-glass.js`. TypeScript types were stripped with Node and the exports wrapped for classic scripts. Keep `assets/liquid-glass.LICENSE.txt` alongside it. The native button adapter in `glass.js` drives a travelling tinted lens with the engine's spring and WebGL2 renderer. It does not require React or the React GlassTabs wrapper. Disable WebGL to test the solid blue fallback.

## Optional development tools on Windows

Run `.\setup-tools.ps1` from this folder with Git, Node 24, npm and access to GitHub and npm. It downloads upstream projects under `$HOME\GeoSuite-Tools`, outside the published site. This runs third-party npm installers and downloads Chromium. Use `-Tool DemoLab`, `-Tool LangCore` or `-Tool Glass` to select one, and `-SkipSkills` to omit project-local Codex helpers. The script does not publish anything.

- **DemoLab** — Open the tools directory as a workspace for `gemini-frontend-design` and `nano-banana-parallax`. The latter's scripts are in `DemoLab\skills\nano-banana-parallax\scripts`. Follow its SKILL.md for image preparation and QA. Generation needs Gemini credentials kept outside this site.
- **LangCore** — Run `npm run dev` inside the LangCore checkout to preview the separate avatar studio. Its `nb3-live2d-studio` guide covers rigging. Keep its AGPL code and separately licensed character assets out of the site.
- **Glass** — The optional checkout contains the React component sources and the `liquid-glass` guide. See [installation](https://liquidglass.onemorethink.dev/docs/installation) for React projects. This static website already includes the engine.
