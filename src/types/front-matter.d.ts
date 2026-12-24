declare module 'front-matter' {
  interface FrontMatterResult<T> {
    attributes: T;
    body: string;
    frontmatter: string;
  }

  function frontMatter<T = Record<string, unknown>>(
    source: string
  ): FrontMatterResult<T>;

  export = frontMatter;
}
