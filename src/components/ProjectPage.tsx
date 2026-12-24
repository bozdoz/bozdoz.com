import * as React from 'react';
import { Link } from 'react-router-dom';

import NotFoundPage from './NotFoundPage';
import PlainPage from './PlainPage';

/**
 * because project page is an ambiguous match, it requires
 * a lookup first to see if the markdown file can be found;
 * defaults to NotFoundPage
 *
 * @param Object props
 * @return Component NotFoundPage|PlainPage
 */
const ProjectPage = (props: any) => {
  if (
    typeof document !== 'undefined' &&
    document.getElementById('initial-state')?.dataset.notFound === 'true'
  ) {
    return <NotFoundPage {...props} />;
  }

  // server-side render
  if (props.staticContext) {
    // set in ./ServerTemplate.js
    const { page } = props.staticContext;

    if (page.attributes.status === 404) {
      return <NotFoundPage page={page} {...props} />;
    }
  }

  return (
    <PlainPage
      className="project-page"
      breadcrumbs={['Home', '/', 'Projects', '/projects']}
      {...props}
    >
      <div className="container">
        <hr />
        <Link to={`/projects`} className="btn btn-default">
          <i className="fa fa-chevron-left fa-fw color-grey font-sm" />
          &nbsp; Back to Projects
        </Link>
      </div>
    </PlainPage>
  );
};

export default ProjectPage;
