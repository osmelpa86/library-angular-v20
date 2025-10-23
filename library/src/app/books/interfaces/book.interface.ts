export interface Book {
  id: string;
  title: string;
  author: string;
  yearPublication: string;
  publisher: string;
  category: string;
  location: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateBook {
  title: string;
  author: string;
  yearPublication: string;
  publisher: string;
  category: string;
  location: string;
}

export interface UpdateBook extends Partial<CreateBook> {}
