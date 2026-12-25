# Tracepoint

**Follow the work.**

Tracepoint is smilex’s engineering portfolio. The frontend runs independently of any API. The site includes route foundations for projects, the Engineering Lab, and the Journal.

## Run locally

Use Node.js 22 or later. From the repository root:

```sh
cd tracepoint/frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To verify a change:

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Make changes

| Location | Responsibility |
| --- | --- |
| `frontend/src/content/profile.ts` | Brand, profile, capabilities, and contact details |
| `frontend/src/content/projects.ts` | Demo project summaries and route slugs |
| `frontend/src/content/lab.ts` | Planned engineering demonstrations |
| `frontend/src/app` | Routes, metadata, theme styles, and favicon |
| `frontend/src/components` | Shared UI and browser interactions |

The Journal route is ready for a future Markdown publishing workflow. The experience and project details can be expanded when the source content is available. The backend is planned alongside the first interactive demonstration.
