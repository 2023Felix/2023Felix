export async function onRequestGet(context) {
  const { env, params } = context;
  const id = params.id;

  const listJson = await env.LIBRARY_KV.get('book_list');
  const books = listJson ? JSON.parse(listJson) : [];
  const book = books.find((b) => b.id === id);

  if (!book) {
    return new Response('Not found', { status: 404 });
  }

  const object = await env.LIBRARY_BUCKET.get(book.storageKey);
  if (!object) {
    return new Response('File not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Content-Disposition', `attachment; filename="${encodeURIComponent(book.filename)}"`);

  return new Response(object.body, { headers });
}
