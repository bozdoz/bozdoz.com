import * as React from 'react';

import NavHeader from './NavHeader';
import Nav from './Nav';
import NavFooter from './NavFooter';

const Layout = ({ children }: { children: JSX.Element[] }) => (
  <div id="page-container">
    <a className="skip-link" href="#main">
      Skip to main content
    </a>
    <nav id="nav">
      <div id="nav-top">
        <NavHeader />
        <Nav />
      </div>
      <NavFooter />
    </nav>
    <main id="main" tabIndex={-1}>
      {children}
    </main>
  </div>
);

export default Layout;
