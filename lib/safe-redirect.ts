// Placeholder origin, only used to resolve relative paths.
const BASE = 'http://localhost'

/**
 * Returns `target` if it is a path on this site, or `fallback` otherwise.
 *
 * The value is parsed the way a browser would parse it, because checking the
 * prefix is not enough: browsers read `/\evil.com` as `//evil.com`, for example.
 */
export function safeRedirectPath(target: unknown, fallback = '/'): string {
  if (typeof target !== 'string' || !target.startsWith('/')) {
    return fallback
  }

  let url: URL
  try {
    url = new URL(target, BASE)
  } catch {
    return fallback
  }

  // Normalizing can also produce a `//host` path, e.g. from `/.//evil.com`
  if (url.origin !== BASE || url.pathname.startsWith('//')) {
    return fallback
  }

  return `${url.pathname}${url.search}${url.hash}`
}
