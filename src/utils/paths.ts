/**
 * Resolves root-relative demo & static asset paths against Vite's configured BASE_URL
 * so the app works identically on Express root domains AND GitHub Pages subpaths.
 */
export function resolvePublicUrl(assetPath: string): string {
  if (!assetPath) return assetPath;
  if (/^(https?:|data:|mailto:|tel:)/i.test(assetPath)) {
    return assetPath;
  }
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
