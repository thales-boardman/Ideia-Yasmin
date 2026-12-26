export interface Book {
  id: string
  title: string
  author: string
  genre: string
  pages: number
  rating: number
  cover: string
  color: string
  label: string
}

export const initialBooks: Book[] = [
  { id:'1', title:'Dom Casmurro', author:'Machado de Assis', genre:'Clássicos', pages:256, rating:5, cover:'https://covers.openlibrary.org/b/id/8231856-L.jpg', color:'#8b5a3c', label:'Lido' },
  { id:'2', title:'O Pequeno Príncipe', author:'Saint-Exupéry', genre:'Fantasia', pages:96, rating:5, cover:'https://covers.openlibrary.org/b/id/8226191-L.jpg', color:'#6b4a32', label:'Quero ler' },
]

export const STORAGE_KEY = 'yasmin-books'

export function loadBooks(): Book[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialBooks
    const parsed = JSON.parse(raw) as Book[]
    return parsed.map((b:any) => ({...b, label: b.label || 'Quero ler'}))
  } catch {
    return initialBooks
  }
}

export function saveBooks(books: Book[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
}
