export async function onRequestPost(context) {
  const { request, env } = context;
  const formData = await request.formData();
  const file = formData.get('file');
  const title = formData.get('title');
  const author = formData.get('author') || '';

  if (!file || typeof file === 'string' || !title) {
    return new Response(JSON.stringify({ error: 'Missing file or title' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const id = crypto.randomUUID();
  const storageKey = `books/${id}-${file.name}`;

  await env.LIBRARY_BUCKET.put(storageKey, file.stream(), {
    httpMetadata: { contentType: file.type || 'application/octet-stream' },
  });

  const listJson = await env.LIBRARY_KV.get('book_list');
  const books = listJson ? JSON.parse(listJson) : [];

  books.push({
    id,
    title,
    author,
    filename: file.name,
    size: file.size,
    storageKey,
    uploadedAt: new Date().toISOString(),
  });

  await env.LIBRARY_KV.put('book_list', JSON.stringify(books));

  return new Response(JSON.stringify({ ok: true, id }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
