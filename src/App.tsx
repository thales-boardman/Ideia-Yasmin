import { useState } from 'react'
import './App.css'

interface Book {
  id: string
  title: string
  author: string
  genre: string
  pages: number
  rating: number
  cover: string
  color: string
}

const GENRES = ['Romance','Suspense','Drama','Poesia','Filosofia','Biografias','Fantasia','Ficção científica','Literatura brasileira','Psicologia','História','Ciências','Clássicos','Autoconhecimento','Favoritos','Outros']

const initialBooks: Book[] = [
  { id:'1', title:'Dom Casmurro', author:'Machado de Assis', genre:'Clássicos', pages:256, rating:5, cover:'https://covers.openlibrary.org/b/id/8231856-L.jpg', color:'#8b5a3c' },
  { id:'2', title:'O Pequeno Príncipe', author:'Saint-Exupéry', genre:'Fantasia', pages:96, rating:5, cover:'https://covers.openlibrary.org/b/id/8226191-L.jpg', color:'#6b4a32' },
]

export default function App() {
  const [books] = useState<Book[]>(initialBooks)
  const [selected, setSelected] = useState<Book | null>(null)
  const [hovered, setHovered] = useState<Book | null>(null)
  const [view, setView] = useState('home')

  const totalPages = books.reduce((s,b)=>s+b.pages,0)

  return (
    <div className="app">
      <header className="hero">
        <p className="eyebrow">Biblioteca Pessoal</p>
        <h1>MINHA BIBLIOTECA</h1>
        <p className="owner">de <span className="hand">Yasmin Rolim Duarte</span></p>
        <nav className="nav">
          {['Início','Estante','Resenhas','Diário','Sobre mim'].map(n=>(
            <button key={n} className={view===n?'active':''} onClick={()=>setView(n)}>{n}</button>
          ))}
        </nav>
      </header>

      <main className="main">
        <div className="stats-row">
          <div className="stat"><span className="num">{totalPages}</span><span className="lbl">páginas lidas</span></div>
          <div className="stat"><span className="num">{books.length}</span><span className="lbl">livros adicionados</span></div>
        </div>

        <div className="cover-band">
          {books.map(b=>(
            <div key={b.id} className="cover-item" onClick={()=>setSelected(b)}>
              {b.cover ? <img src={b.cover} alt={b.title}/> : <div className="ph">Sem capa</div>}
            </div>
          ))}
        </div>

        <div className="niches">
          {GENRES.map((g,i)=>{
            const slice = books.filter(b=>b.genre===g)
            return (
              <div key={i} className="niche">
                <div className="niche-label">{g}</div>
                <div className="shelf">
                  {slice.map(b=>(
                    <div key={b.id} className="spine" style={{backgroundImage: b.cover?`url(${b.cover})`:undefined, backgroundColor: b.color, height: 80+(b.pages%40)+'px'}}
                      onMouseEnter={()=>setHovered(b)} onMouseLeave={()=>setHovered(null)}
                      onClick={()=>setSelected(b)}>
                      {hovered?.id===b.id && (
                        <div className="preview">
                          {b.cover && <img src={b.cover} alt={b.title}/>}
                          <strong>{b.title}</strong>
                          <span>{'★'.repeat(b.rating)+'☆'.repeat(5-b.rating)}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </main>

      <footer className="footer">
        <p>Entre linhas e existências.</p>
        <p>Minha Biblioteca · Yasmin Rolim Duarte</p>
      </footer>

      {selected && (
        <div className="modal-backdrop" onClick={()=>setSelected(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="close" onClick={()=>setSelected(null)}>×</button>
            {selected.cover && <img className="modal-cover" src={selected.cover} alt={selected.title}/>}
            <h2>{selected.title}</h2>
            <p className="genre">{selected.genre} · {selected.author}</p>
            <p className="stars">{'★'.repeat(selected.rating)+'☆'.repeat(5-selected.rating)}</p>
            <p className="review">Resenha pessoal: em breve.</p>
          </div>
        </div>
      )}
    </div>
  )
}
