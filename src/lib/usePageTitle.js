import { useEffect } from 'react';

const SITE_TITLE = 'SevaPoint — Digital Service Centre';

/** Sets the browser tab title (and meta description, if given) for the current page. */
export default function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | SevaPoint` : SITE_TITLE;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [title, description]);
}
