import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { renderMarkdown } from '../src/utils/markdown';
import { serializeInlineJson } from '../src/utils/inlineJson';
import { resolvePagePath } from '../src/utils/pages';

describe('security-sensitive rendering', () => {
  it('removes executable HTML and unsafe link protocols from markdown', () => {
    const html = renderMarkdown(
      '<script>alert(1)</script>\n\n[unsafe](javascript:alert(2))'
    );

    assert.doesNotMatch(html, /<script/i);
    assert.doesNotMatch(html, /alert\(1\)/);
    assert.doesNotMatch(html, /javascript:/i);
    assert.match(html, /unsafe/);
  });

  it('preserves project images while stripping unsafe image attributes', () => {
    const html = renderMarkdown(
      '![Project screenshot](/images/project.jpg)\n\n' +
      '<img src="javascript:alert(1)" onerror="alert(2)" alt="Unsafe">'
    );

    assert.match(html, /<img src="\/images\/project\.jpg" alt="Project screenshot"/);
    assert.doesNotMatch(html, /javascript:|onerror=/i);
  });

  it('escapes script terminators when serializing initial page data', () => {
    const page = { body: '</script><script>alert(1)</script>&' };
    const serialized = serializeInlineJson(page);

    assert.doesNotMatch(serialized, /</);
    assert.deepEqual(JSON.parse(serialized), page);
  });

  it('keeps markdown lookups inside the pages directory', () => {
    assert.match(
      resolvePagePath('index'),
      /[\\/]src[\\/]pages[\\/]index\.md$/
    );
    assert.throws(() => resolvePagePath('../../README'), /Invalid page path/);
  });
});
