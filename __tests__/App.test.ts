import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getPage } from '../src/components/ServerTemplate';
import { list as projectList } from '../src/components/Projects';

const loadPage = (pathname: string) =>
  getPage({ location: { pathname }, staticContext: {} });

describe('Page content lookup', () => {
  it('loads the home page', () => {
    assert.equal(loadPage('/').attributes.header, 'Benjamin J DeLong');
  });

  it('loads static pages', () => {
    assert.equal(loadPage('/about').attributes.title, 'About');
    assert.equal(loadPage('/projects').attributes.title, 'Projects');
    assert.equal(loadPage('/resume').attributes.header, 'Benjamin J DeLong');
    assert.equal(loadPage('/privacy').attributes.title, 'Privacy Policy');
  });

  for (const project of projectList) {
    it(`loads the ${project.text} project`, () => {
      assert.equal(
        loadPage(`/projects/${project.id}`).attributes.title,
        project.text
      );
    });
  }

  for (const pathname of ['/asdf', '/projects/asdf']) {
    it(`falls back for ${pathname}`, () => {
      assert.equal(loadPage(pathname).attributes.status, 404);
    });
  }
});
