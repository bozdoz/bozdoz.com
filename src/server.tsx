import * as path from 'path';
import express from 'express';
import * as React from 'react';
import {
  renderToString as render,
  renderToStaticMarkup
} from 'react-dom/server';
import { StaticRouter as Router } from 'react-router-dom';

import ServerTemplate from './components/ServerTemplate';
import Sitemap from './components/Sitemap';
import { getMarkdown } from './utils/pages';

const PORT = Number(process.env.PORT || 8005);
const app = express();
const reportOnly = process.env.APP_ENV === 'development';
const csp = [
  "default-src 'none'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "script-src 'self' https://www.googletagmanager.com",
  "style-src 'self' https://maxcdn.bootstrapcdn.com https://fonts.googleapis.com",
  "font-src 'self' https://maxcdn.bootstrapcdn.com https://fonts.gstatic.com",
  "img-src 'self' https://gravatar.com https://lh3.googleusercontent.com",
  "connect-src 'self' https://www.google-analytics.com"
].join('; ');
const loggedCspDirectives = new Set<string>();

app.disable('x-powered-by');

app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'SAMEORIGIN');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Codex removed the shared Nginx volume to simplify deployments. Serve the
// assets bundled with this app image so they ship with the corresponding HTML.
app.use(
  express.static(path.join(__dirname, '../public'), {
    dotfiles: 'deny',
    index: false
  })
);

// Keep canonical redirects on the same origin.
app.use(function(req, res, next) {
  const _path = req.path;
  if (_path.startsWith('//') || _path.includes('\\')) {
    res.sendStatus(400);
    return;
  }

  if (_path.length > 1 && _path.endsWith('/')) {
    const query = req.url.slice(_path.length);
    res.redirect(301, _path.replace(/\/+$/, '') + query);
  } else {
    next();
  }
});

/** Register routes and start the HTTP server. */
function createApp() {
  if (reportOnly) {
    app.post(
      '/csp-report',
      express.json({ type: 'application/csp-report', limit: '4kb', inflate: false }),
      (req: express.Request, res: express.Response) => {
        const directive: unknown = req.body?.['csp-report']?.['effective-directive'];

        // Log each recognized violation once per process and omit report URLs.
        if (
          typeof directive === 'string' &&
          /^(default-src|base-uri|object-src|frame-ancestors|form-action|script-src(?:-elem|-attr)?|style-src(?:-elem|-attr)?|font-src|img-src|connect-src)$/.test(directive) &&
          !loggedCspDirectives.has(directive)
        ) {
          loggedCspDirectives.add(directive);
          console.warn('CSP report-only violation:', directive);
        }

        res.sendStatus(204);
      },
      ((error, _req, res, _next) => {
        res.sendStatus(error.status || 400);
      }) as express.ErrorRequestHandler
    );
  }

  app.get('/pages/*', function(req, res) {
    res.vary('X-Requested-With');
    res.set('Cache-Control', 'no-store');
    if (!req.xhr) {
      res.sendStatus(404);
      return;
    }

    const page = (req.params as { [key: string]: string })['0'];
    let status = 200;
    let content;

    try {
      content = getMarkdown(page);
    } catch (error) {
      // can't find a file; return 404
      content = getMarkdown('404');
      status = 404;
    }

    res.status(status).json(content);
  });

  app.get('/sitemap.xml', function(req, res) {
    let content = '<?xml version="1.0" encoding="UTF-8"?>';
    content += renderToStaticMarkup(<Sitemap />);
    res
      .header('Content-Type', 'text/xml')
      .status(200)
      .send(content);
  });

  app.get('*', function(req, res) {
    const context: {
      url?: string;
      is404?: boolean;
    } = {};
    let status = 200;
    let content = '<!doctype html>';

    content += render(
      <Router location={req.url} context={context}>
        <ServerTemplate />
      </Router>
    );

    if (context.url) {
      return res.redirect(302, context.url);
    }

    if (reportOnly) {
      res.set('Content-Security-Policy-Report-Only', `${csp}; report-uri /csp-report`);
    } else {
      res.set('Content-Security-Policy', csp);
    }

    if (context.is404) {
      status = 404;
    }

    res.status(status).send(content);
  });

  app.listen(PORT, function() {
    console.log(`Live at http://localhost:${PORT}/`);
  });
}

if (process.env.NODE_ENV === 'production') {
  createApp();
}

export { app, createApp, getMarkdown };
