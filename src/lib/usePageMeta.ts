import { useEffect } from 'react';
import { PROFILE } from '../data/portfolio';

export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title
      ? `${title} | ${PROFILE.name}`
      : `${PROFILE.name} | ${PROFILE.title}`;

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', description);
    }
  }, [title, description]);
}
