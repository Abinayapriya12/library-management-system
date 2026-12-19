export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  category: string | null;
  published_year: number | null;
  quantity: number;
  available_copies: number;

}

export interface BookFormData {
  title: string;
  author: string;
  isbn: string;
  category: string;
  published_year: string;
  quantity: string;
  available_copies: string;
}
