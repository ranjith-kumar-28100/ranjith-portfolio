# Ranjith Kumar G, portfolio

Live at **https://ranjithkumarg.pages.dev**

A static site: plain HTML, CSS and JavaScript, with no framework. An optional Cloudflare Worker lets the Ask box answer with a small open LLM; without it, the Ask box uses keyword search.

## Run it

You need Node 18 or newer. There is nothing to install.

    npm start

Then open http://localhost:3000. Opening `index.html` by double-clicking will not work fully, because browsers block some 3D textures from local files.

## Change the content

Everything you read on the site lives in `content.json`. Edit it, save, and refresh the page: `npm start` rebuilds the site when the file has changed. Before you upload the site, run:

    npm run build

To replace the resume, overwrite `public/resume.pdf`.

The "Edit site" button only appears on the Claude-hosted version, because it relies on Claude to know who the owner is. On your own hosting, use `content.json`.

## Put it online

Upload the `public` folder to any static host.

| Host | How |
|---|---|
| Cloudflare Pages or Netlify | Drag the `public` folder into the dashboard, or connect the repo with build command `npm run build` and output folder `public` |
| Vercel | Import the repo, build command `npm run build`, output folder `public` |
| Azure Static Web Apps | App location `/`, output location `public` |

## Ask box with AI (Cloudflare Workers)

    npx wrangler login
    npm run dev:ai    # local site using the real models (needs the login, uses your free allowance)
    npm run deploy    # builds and publishes the Worker, then the site at ranjithkumarg.pages.dev

How it works: `bge-small-en-v1.5` turns the question into a vector, exact inner-product search (the same ranking as FAISS `IndexFlatIP`) is merged with keyword search, and `gemma-4-26b-a4b-it` writes a short cited answer from the top 5 matches. If the model fails or the free daily allowance runs out, the page falls back to keyword search.

The limit is 10 questions a minute per visitor (`wrangler.jsonc`). Uploading only the `public` folder, as below, gives you the keyword version. Run `npm test` to test the Worker.

## Let visitors send you a message directly

Until this is set up, the contact form opens the visitor's own email app. It is free, with no domain and no paid plan:

1. Sign up at https://resend.com with the same address as `email` in `content.json`. Without a domain, Resend only delivers to the address that owns the account.
2. Create an API key there with "Sending access" only.
3. Run `npm run deploy` once, so the site exists.
4. Run `npx wrangler secret put RESEND_KEY` and paste the key when asked. It works straight away, with no second deploy. Never put the key in a file that you publish.
5. Send yourself a test message from the live site. Check the spam folder the first time.

The form then asks for the visitor's email, so you can just hit reply. The free plan covers 100 emails a day, and each visitor can send at most 3 a minute. Resend calls its shared sender address a testing address, so if you ever get a domain, verify it there and change `from` in `worker/site.mjs`.

## What each file does

| File | Job |
|---|---|
| `content.json` | All the text, links, projects and skills |
| `public/shell.js` | Builds the HTML page from the content |
| `public/app.js` | Page sections, scrolling, the Ask agent, the graph data and the editor |
| `public/world.js` | The 3D world: knowledge graph, particles, and the artwork that moves with depth |
| `public/search.js` | The TF-IDF keyword search, used by the page and the Worker |
| `public/docs.js` | The documents the Ask box searches |
| `public/avatar.js` | The live avatar and its moods |
| `public/avatar.webp` | Small copy of `Codeman_RKG.png`, the one the site loads |
| `public/faces.webp` | The avatar's expressions, made by `art/faces.mjs` |
| `worker/site.mjs` | The AI answers and the contact form (`worker/index.mjs` is the entry point) |
| `public/demos.js` | The four project demos |
| `public/site.css` | All styling |
| `public/icons.js` | Tool and brand icons |
| `public/vendor.js` | three.js and Motion, bundled |
| `public/*.jpg` | Artwork. Each picture has a `_z` depth map |
| `src/vendor.js`, `src/icons.js` | Sources for the bundle and the icons |
| `pages/` | Settings for the public address. Passes `/api/*` on to the Worker |
| `src/skill-icons/` | Icons for skills that the icon packages above do not cover |
| `src/logos/` | Logos of past employers, from their own sites |
| `src/resume.tex` | LaTeX source of `public/resume.pdf` |
| `art/` | Blender scripts that render the artwork |

To rebuild the libraries or icons, run `npm install`, then `npm run build:vendor` or `npm run build:icons`.

## Re-render the artwork (optional)

    pip install bpy pillow
    python art/all.py 0.85 memory repair

The number is the quality from 0.4 (quick preview) to 1. Scene names: solver, memory, repair, router, assistant, copilot, briefing, forecast, attrition, spelling, anomaly. Copy the finished `.jpg` files into `public`.

## Licences of what is included

| Item | Licence |
|---|---|
| three.js, Motion | MIT |
| simple-icons | CC0 |
| devicon, lobehub, Fluent MDL2 icons | MIT |
| Carbon icons, A2A logo | Apache 2.0 |
| Funnel Display, Funnel Sans, JetBrains Mono | SIL Open Font License 1.1 |

Brand logos belong to their owners. Spring values follow the motion tokens published by Animate UI.
