import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export const renderMarkdown = (content: string) => {
  const html = marked.parse(content, { async: false });

  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    allowProtocolRelative: false,
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      '*': Array.from(
        new Set([...(sanitizeHtml.defaults.allowedAttributes['*'] || []), 'class'])
      )
    },
    transformTags: {
      a: (tagName, attributes) => ({
        tagName,
        attribs: {
          ...attributes,
          ...(attributes.target === '_blank'
            ? { rel: 'noopener noreferrer' }
            : {})
        }
      })
    }
  });
};
