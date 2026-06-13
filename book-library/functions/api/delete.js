export async function onRequestPost(context) {
  const { request, env } = context;
  const { id } = await request.json();

  const listJson = await env.LIBRARY_KV.get('book_list');
  const books = listJson ? JSON.parse(listJson) : [];
  const book = books.find((b) => b.id === id);

  if (!book) {
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  await env.LIBRARY_BUCKET.delete(book.storageKey);

  const remaining = books.filter((b) => b.id !== id);
  await env.LIBRARY_KV.put('book_list', JSON.stringify(remaining));

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
