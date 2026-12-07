export interface Movie {
  id: string;
  title: string;
  description: string;
  genre: string;
  releaseYear: number;
  posterBase64: string;
  actors: string[];
  createdAt?: any;
}
