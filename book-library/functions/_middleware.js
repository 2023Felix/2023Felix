const PUBLIC_PATHS = new Set(['/login.html', '/style.css', '/app.js', '/api/login']);

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  if (PUBLIC_PATHS.has(url.pathname)) {
    return next();
  }

  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/session=([^;]+)/);
  const token = match ? match[1] : null;

  const valid = token ? await env.LIBRARY_KV.get(`session:${token}`) : null;

  if (!valid) {
    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return Response.redirect(`${url.origin}/login.html`, 302);
  }

  return next();
}
