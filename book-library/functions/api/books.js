export async function onRequestGet(context) {
  const { env } = context;
  const listJson = await env.LIBRARY_KV.get('book_list');
  const books = listJson ? JSON.parse(listJson) : [];

  books.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  return new Response(JSON.stringify(books), {
    headers: { 'Content-Type': 'application/json' },
  });
}
