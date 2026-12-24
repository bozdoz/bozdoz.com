import * as React from 'react';

import MarkDown from './MarkDown';
import TagList from './TagList';
import PageLayout from './PageLayout';
import LoadingPage from './LoadingPage';

const cache: { [page: string]: FrontMatterObject } = {};

/**
 * Gets markdown formatted page content from server
 *
 * @param page Markdown page path
 * @param request AbortController for cancelling the fetch
 */
const getPage = async (page: string, request: AbortController) => {
  if (cache[page]) {
    return cache[page];
  }

  const pagePath = page
    .split('/')
    .filter(Boolean)
    .map(segment => encodeURIComponent(segment))
    .join('/');
  const response = await fetch(`/pages/${pagePath}`, {
    headers: {
      'X-Requested-With': 'XMLHttpRequest'
    },
    signal: request.signal
  });

  if (!response.ok) {
    throw new Error(`Page request failed with status ${response.status}`);
  }

  const data: FrontMatterObject = await response.json();
  cache[page] = data;
  return data;
};

interface FrontMatterAttributes {
  link: string;
  description: string;
  show_description: boolean;
  tags: string[];
  subtitle: string;
}

interface FrontMatterObject {
  body: string;
  attributes: FrontMatterAttributes;
}

interface Props {
  page: FrontMatterObject;
  staticContext?: {
    page: FrontMatterObject;
  };
  source: string;
  className?: string;
  title: string;
}

interface State {
  page: FrontMatterObject | null;
}

class FrontMatter extends React.Component<Props, State> {
  req: AbortController | null;

  constructor(props: Props) {
    super(props);

    let page = props.page || null;

    if (props.staticContext) {
      // server-side rendering already has it
      page = props.staticContext.page;
    } else if (typeof document !== 'undefined') {
      const script = document.getElementById('initial-state');
      if (script?.textContent) {
        page = JSON.parse(script.textContent);
        script.remove();
        cache[props.source] = page;
      }
    }

    this.state = { page };
  }

  componentDidMount() {
    // no page
    if (!this.state.page) {
      this.req = new AbortController();

      getPage(this.props.source, this.req)
        .then((page: FrontMatterObject) => this.setState({ page }))
        .catch((error: Error) => {
          if (error.name !== 'AbortError') {
            console.error(error);
          }
        });
    }
  }

  componentWillUnmount() {
    // abort ajax request
    if (this.req) {
      this.req.abort();
    }
  }

  render() {
    const { page } = this.state;

    // no page while ajax retrieves
    // between client routes
    if (page === null) {
      return <LoadingPage className={this.props.className} />;
    }

    const { body, attributes } = page;

    const { link, description, show_description, tags } = attributes;

    let { subtitle } = attributes;

    if (subtitle && typeof link === 'string' && /^https?:\/\//i.test(link)) {
      subtitle = (
        <a target="_blank" href={link} rel="noreferrer">
          {subtitle}
        </a>
      ) as any;
    }

    return (
      <PageLayout {...attributes} subtitle={subtitle} {...this.props}>
        {description &&
          show_description !== false && (
            <div className="page-description">
              <p>{description}</p>
            </div>
          )}
        {tags && <TagList tags={tags} />}
        {body && <MarkDown content={body} />}
        {this.props.children}
      </PageLayout>
    );
  }
}

export default FrontMatter;
