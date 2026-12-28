# Tracepoint

**Follow the work.**

Tracepoint is smilex’s engineering portfolio. The frontend runs independently of the optional contact API. The site includes backend design case studies, an Engineering Lab preview, and a file-based Markdown Journal.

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

## Preview on a phone

To open the dev site from another device on your LAN, add the exact hostname or IP address you use on that device to `frontend/.env.local` and restart `npm run dev`. Use a comma-separated list if you need more than one address.

```dotenv
TRACEPOINT_DEV_HOSTS=192.168.1.4
```

Then visit the address and port shown by the dev server, such as `http://192.168.1.4:3000`.

## Deploy

Choose a managed Next.js host or a Node.js 22+ host. Use `frontend` as the project root, with `npm ci` to install dependencies and `npm run build` to build. A Node.js host starts the app with `npm start`. The standalone frontend requires no database. To enable the contact form, deploy the [backend](backend/README.md) separately and configure the frontend connection.

Set `SITE_URL` in the production environment before building. Use the final public origin, such as `https://portfolio.example.com`. See [`.env.example`](frontend/.env.example). Keep the setting consistent between build and runtime. Rebuild when changing the domain, publishing a post, or updating page content.

Leave `SITE_URL` blank in local and preview environments. Those builds emit `noindex`, disallow crawling in `/robots.txt`, and serve an empty sitemap. Production URLs use the configured origin for canonicals, link previews, and `/sitemap.xml`. The Experience placeholder carries `noindex` and stays out of the sitemap until it has publication-ready content. Update its `index` setting in `frontend/src/lib/metadata.ts` when publishing that page.

After deploying, open `/robots.txt`, `/sitemap.xml`, and `/social-card.png` on the public domain. Check that the sitemap lists the canonical URLs for the homepage, projects, and published Journal posts and that it contains the final domain.

## Make changes

| Location | Responsibility |
| --- | --- |
| `frontend/src/content/profile.ts` | Brand, profile, capabilities, and contact details |
| `frontend/src/content/projects.ts` | Demo case studies, system flows, and route slugs |
| `frontend/src/content/journal/` | Markdown posts |
| `frontend/src/content/lab.ts` | Planned engineering demonstrations |
| `frontend/src/app` | Routes, metadata, theme styles, and favicon |
| `frontend/src/components` | Shared UI and browser interactions |

The Go backend in [`backend/`](backend/README.md) stores contact messages and Journal comments in PostgreSQL. The private owner dashboard at `/admin` provides the inbox, comment moderation, and private Journal draft previews. The Experience page can be filled in when the source content is ready.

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

Keep `draft: true` while writing. Sign in at [the local owner dashboard](http://localhost:3000/admin) and open **Drafts** to preview the post. The preview reads the Markdown file, so refresh after saving your edits. The public Journal, homepage, and sitemap list published posts. When the post is ready, set `draft: false` to publish it. Drafts still exist in the source tree, so keep private material outside the repository. Published posts are sorted newest first and prerendered by `npm run build`. Rebuild when publishing or updating a post.

Use [Writing a Tracepoint post](frontend/src/content/journal/writing-a-tracepoint-post.md) as a starting point. You can draft or delete that file when you add your own posts.
