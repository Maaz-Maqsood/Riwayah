import type { HadithBook } from '../types';

export function filterBooks(books: HadithBook[], search: string) {
  const query = search.trim().toLocaleLowerCase();
  if (!query) return books;
  return books.filter((book) =>
    book.name.toLocaleLowerCase().includes(query),
  );
}
