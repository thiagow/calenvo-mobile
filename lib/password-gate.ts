// Puro e sem Node: roda no middleware (edge).

/** APIs que continuam liberadas com senha temporária: autenticação, a própria troca e o que é público. */
const OPEN_API_PREFIXES = [
  '/api/auth',
  '/api/account/password',
  '/api/booking',
  '/api/c',
  '/api/files',
  '/api/internal',
  '/api/stripe/webhook',
  '/api/v1',
  '/api/webhooks',
  '/api/widget',
]

const isUnder = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`)

export type PasswordGate = 'allow' | 'redirect' | 'forbid'

export function passwordGate(pathname: string, mustChangePassword: boolean): PasswordGate {
  if (!mustChangePassword) return 'allow'
  if (isUnder(pathname, '/dashboard')) return 'redirect'
  if (isUnder(pathname, '/api') && !OPEN_API_PREFIXES.some((prefix) => isUnder(pathname, prefix))) return 'forbid'
  return 'allow'
}
