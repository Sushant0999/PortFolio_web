/**
 * Prefix an internal public-folder path (e.g. "/Sushant_Raj.pdf") with Vite's
 * configured BASE_URL so links work under both subpath (/PortFolio_web/) and root (/) deploys.
 * External URLs (http/https) are returned as-is.
 */
export function withBase(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}
