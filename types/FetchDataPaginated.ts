export type FetchDataPaginated<T> = {
  data: { [key: string]: T[] };
  nextCursor?: number;
};
