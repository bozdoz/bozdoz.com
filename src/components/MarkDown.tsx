import * as React from 'react';
import { Redirect } from 'react-router';

import { renderMarkdown } from '../utils/markdown';

interface Props {
  content: string;
}

interface State {
  redirect?: string;
}

class MarkDown extends React.Component<Props, State> {
  container: HTMLElement | null;
  constructor(props: Props) {
    super(props);
    this.state = {};
  }

  handleOnClick(href: string) {
    this.setState({
      redirect: href
    });
  }

  componentDidMount() {
    const origin = window.location.origin;

    // The container exists only after the component mounts in a browser.
    if (!this.container) {
      return;
    }

    // change links to use react router
    // or open new tabs
    (this.container.querySelectorAll('a') as any).forEach(
      (a: HTMLAnchorElement) => {
        let url: URL;
        try {
          url = new URL(a.href);
        } catch {
          return;
        }

        if (url.origin === origin && !url.pathname.startsWith('//')) {
          // add redirect handler
          a.addEventListener('click', e => {
            e.preventDefault();
            this.handleOnClick(`${url.pathname}${url.search}${url.hash}`);
          });
        } else {
          // otherwise push to a new tab
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
      }
    );

    // style codeblocks;
    if (typeof (window as any).Prism !== 'undefined') {
      (window as any).Prism.highlightAll();
    }

    // add links to headers
    ['h1', 'h2', 'h3', 'h4', 'h5'].forEach(a => {
      (this.container!.querySelectorAll(a) as any).forEach(
        (header: HTMLElement) => {
          const anchor = document.createElement('a');
          anchor.className = `header-link`;
          anchor.href = `#${header.id}`;
          anchor.innerHTML = '<i class="fa fa-link" aria-hidden="true"></i>';
          header.appendChild(anchor);
        }
      );
    });

    (this.container.querySelectorAll('img') as any).forEach(
      (img: HTMLImageElement) => {
        // copy img alt text to title
        img.title = img.alt;
        // add a class to paragraphs with images for sizing
        if (img.parentElement) {
          img.parentElement.className = 'image';
        }
      }
    );

    // todo: add header links to top of `this.container`
    // as a list of skip-to links
  }

  render() {
    if (this.state.redirect) {
      return <Redirect push to={this.state.redirect} />;
    }
    return (
      <section
        ref={a => {
          this.container = a;
        }}
        className="container markdown"
        dangerouslySetInnerHTML={{
          __html: renderMarkdown(this.props.content)
        }}
      />
    );
  }
}

export default MarkDown;
