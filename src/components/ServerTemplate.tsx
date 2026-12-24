import * as React from 'react';
import { Route } from 'react-router-dom';

import { GA_TRACKING_ID } from '../data/site_variables';
import { getMarkdown } from '../utils/pages';
import { serializeInlineJson } from '../utils/inlineJson';

import App from './App';
import Head from './Head';

const env = process.env.NODE_ENV;

const InitialHTML = ({ page }: { page: { attributes: { status?: number } } }) => (
  <script
    id="initial-state"
    type="application/json"
    data-not-found={page.attributes.status === 404 ? 'true' : undefined}
    dangerouslySetInnerHTML={{ __html: serializeInlineJson(page) }}
  />
);

export const getPage = ({
  location,
  staticContext
}: {
  location: { pathname: string };
  staticContext?: any;
}) => {
  let page;
  const source = location.pathname === '/' ? 'index' : location.pathname;

  try {
    page = getMarkdown(source);
  } catch (error) {
    page = getMarkdown('404');
  }
  if (staticContext) {
    staticContext.page = page;
  }

  if (!page.attributes) {
    page.attributes = {};
  }
  return page;
};

const ServerTemplate = () => (
  <html lang="en" dir="ltr">
    <Route
      render={props => {
        const page = getPage(props);
        const atts = page.attributes;
        return (
          <Head {...atts}>
            <InitialHTML page={page} />
          </Head>
        );
      }}
    />
    <body>
      <div id="page">
        <App />
      </div>
      {env === 'production' && (
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
        />
      )}
      <script src="/js/main.js" />
      <script src="/js/prism.js" defer />
    </body>
  </html>
);

export default ServerTemplate;
