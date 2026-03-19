export function validateApiSecret(request: Request): boolean {
  const secret = request.headers.get('x-api-secret')
  return !!secret && secret === process.env.API_SECRET
}
