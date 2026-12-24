import * as fs from 'fs';
import * as path from 'path';
import fm from 'front-matter';

const pageDirectoryCandidates = [
  path.resolve(__dirname, '../pages'),
  path.resolve(__dirname, 'pages')
];
const pageDirectory = pageDirectoryCandidates.find(candidate =>
  fs.existsSync(candidate)
);

if (!pageDirectory) {
  throw new Error('Could not find the pages directory');
}

const realPageDirectory = fs.realpathSync(pageDirectory);

const isOutsideDirectory = (directory: string, candidate: string) => {
  const relative = path.relative(directory, candidate);
  return (
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  );
};

export const resolvePagePath = (source: string) => {
  const relativeSource = source.replace(/^[/\\]+/, '');
  const candidate = path.resolve(realPageDirectory, `${relativeSource}.md`);

  if (isOutsideDirectory(realPageDirectory, candidate)) {
    throw new Error('Invalid page path');
  }

  const realCandidate = fs.realpathSync(candidate);
  if (isOutsideDirectory(realPageDirectory, realCandidate)) {
    throw new Error('Invalid page path');
  }

  return realCandidate;
};

export const getMarkdown = (source: string): any => {
  return fm(fs.readFileSync(resolvePagePath(source), 'utf8'));
};
