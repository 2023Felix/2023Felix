export async function onRequestPost(context) {
  const { request, env } = context;
  const { password } = await request.json();

  if (password !== env.SITE_PASSWORD) {
    return new Response(JSON.stringify({ error: 'Invalid password' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const token = crypto.randomUUID();
  const maxAge = 60 * 60 * 24 * 30;
  await env.LIBRARY_KV.put(`session:${token}`, '1', { expirationTtl: maxAge });

  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': `session=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`,
    },
  });
}
