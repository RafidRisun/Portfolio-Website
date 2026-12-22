import roles from "./experiences.json";

export interface Experience {
  id: number;
  company: string;
  role: string;
  period: string;
  location?: string;
  website?: string;
  summary?: string;
}

export const experiences: Experience[] = roles;
// Shared by the physical books and the matching keyboard/touch targets.
export const bindings = [
  { color: "#10635b", width: 0.91, offset: -0.018 },
  { color: "#a7442d", width: 0.943, offset: 0.014 },
  { color: "#484581", width: 0.925, offset: -0.008 },
  { color: "#205573", width: 0.985, offset: 0 },
  { color: "#7d3247", width: 0.966, offset: 0.005 },
];
export const booksPerShelf = bindings.length;
export const bookHeight = 0.96 / booksPerShelf;
export const shelfCount = Math.ceil(experiences.length / booksPerShelf);

export function rolesOnShelf(page: number) {
  return experiences.slice(page * booksPerShelf, (page + 1) * booksPerShelf);
}
