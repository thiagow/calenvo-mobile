/** IP do chamador atrás do proxy da Netlify/Vercel. Só serve como chave de rate limit, nunca como identidade. */
export function getClientIp(request: { headers: Headers }): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'
}
