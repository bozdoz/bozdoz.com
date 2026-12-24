---
created: "2017-11-17"
modified: "2026-12-24"
---

bozdoz.com
==========

[![Build Status](https://img.shields.io/gitlab/pipeline/bozdoz/bozdoz-com)](https://gitlab.com/bozdoz/bozdoz-com)

This site is designed to showcase **my best-loved projects** in web development.

This is a **Universal JavaScript** app: The pages are generated server-side through **Express** with the help of **React Router**; the layout is created with **React** (*of course*), and most of the content is in a simple **MarkDown** and **FrontMatter** format.

### Local development

Use Node.js 24 and npm:

```sh
npm ci
npm test
npm run typecheck
npm run build
npm start
```

`npm start` builds the production bundles and serves the site at `http://localhost:8005/` with a report-only Content Security Policy. The production container enforces the policy.
`npm run build` writes the browser bundle to `public/` and the server bundle to `src/server.min.js`.

### Docker

The production image uses Docker Hardened Images for Node.js 24 and runs as the non-root `node` user. Sign in to `dhi.io` before building, then run `npm run deploy` to build and start the Compose services. Set `PORT` in `.env` to change the host port.

Run `npm audit` to review the full development and production dependency tree, or `npm audit --omit=dev` to review production dependencies only.

### Nice-to-haves (someday):

- Use GraphQL to link project tags and create a tag page 
- Blog structure
- GitHub webhooks
- Change PlainPage; Simplify FrontMatter to Page.js and use more
- Try sharing some of the content of LoadingPage and PageLayout
