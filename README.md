# Council — landing page

Marketing site for [Council](https://github.com/PulsarDynamics/council), a multi-agent orchestration system in Rust and Redis with a native GPU desktop app built on Rune.

It's a static page with no build step and no dependencies: `index.html`, `styles.css`, `main.js` and `favicon.svg`. The colours and type (dark slate, amber, one accent colour per agent, Inter + JetBrains Mono) come from the Council console UI.

## Run locally

```bash
python3 -m http.server 4321
```

Then open <http://localhost:4321>. Use a local server rather than `file://`, because the copy buttons need a secure context to reach the clipboard.

## Deploy

Any static host works: GitHub Pages, Cloudflare Pages, Netlify, Vercel, or an Nginx/Caddy container. Point it at the repo root. There's nothing to build.

## What's on the page

- **Hero console**: a replay of a sample Council session in the console's own layout (agent rail, event stream, progress bar). It loops with a Pause/Play control and stops while it's off screen. With `prefers-reduced-motion: reduce`, or without JavaScript, it shows the full static log instead.
- **How it works**: the starter `goal → plan → spec → result` channel flow.
- **Agents are config**: the real `agents/planner.toml`.
- **Features**, the **built-in tools** and a **quick start** with copy buttons.

Scroll reveals use CSS scroll-driven animations (`animation-timeline: view()`) as progressive enhancement. Browsers without support, and anyone with reduced motion on, just see the content.
