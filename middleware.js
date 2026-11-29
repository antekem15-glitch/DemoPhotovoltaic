export const config = {
  matcher: '/:path*',
}

export default function middleware() {
  return new Response(null, {
    headers: {
      'x-middleware-next': '1',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    },
  })
}