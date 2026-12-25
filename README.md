# Tracepoint

**Follow the work.**

Tracepoint is smilex’s engineering portfolio. The frontend runs independently of any API. The site includes backend design case studies, an Engineering Lab preview, and a file-based Markdown Journal.

## Run locally

Use Node.js 22 or later. From the repository root:

```sh
cd frontend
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
| `frontend/src/content/projects.ts` | Demo case studies, system flows, and route slugs |
| `frontend/src/content/journal/` | Markdown posts |
| `frontend/src/content/lab.ts` | Planned engineering demonstrations |
| `frontend/src/app` | Routes, metadata, theme styles, and favicon |
| `frontend/src/components` | Shared UI and browser interactions |

The backend is planned alongside the first interactive demonstration. The Experience page can be filled in when the source content is ready.

## Write a Journal post

Create a Markdown file in `frontend/src/content/journal/`. Use lowercase words separated by hyphens for its filename. For example, `my-first-note.md` becomes `/journal/my-first-note`.

```markdown
---
title: "My first engineering note"
summary: "A short description for the Journal index and link previews."
date: 2026-12-25
draft: true
---

## What I tried

Describe the question, what you tested, and what you learned.
```

`title`, `summary`, and `date` are required. Use the publication date in `YYYY-MM-DD` format. The title becomes the page heading, so start body headings at `##`. Posts support standard Markdown and GitHub-flavored tables, task lists, and fenced code blocks. Use Markdown syntax for links and images. To host an image in the project, place it under `frontend/public/journal/` and link to it with an absolute path such as `/journal/my-diagram.png`.

Set `draft: false` to view the post in local development. Before sharing a build, leave `draft: true` on any file you want to keep out of the index and post routes. Drafts still exist in the source tree, so keep private material outside the repository. Published posts are sorted newest first and prerendered by `npm run build`. Rebuild when publishing or updating a post.

Use [Writing a Tracepoint post](frontend/src/content/journal/writing-a-tracepoint-post.md) as a starting point. You can draft or delete that file when you add your own posts.
