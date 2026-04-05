import { useLocation } from 'react-router-dom'

/**
 * Returns the base path for the current publication context.
 * - '/site'  — the real user's publication
 * - '/demo'  — the marketing demo
 */
export function useBasePath(): string {
  const { pathname } = useLocation()
  return pathname.startsWith('/site') ? '/site' : '/demo'
}
