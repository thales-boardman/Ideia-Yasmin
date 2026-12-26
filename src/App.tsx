import { useState, useEffect, useRef } from 'react'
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
  label: string
}

const GENRES = ['Romance','Suspense','Drama','Poesia','Filosofia','Biografias','Fantasia','Ficção científica','Literatura brasileira','Psicologia','História','Ciências','Clássicos','Autoconhecimento','Favoritos','Outros']

const initialBooks: Book[] = [
  { id:'1', title:'Dom Casmurro', author:'Machado de Assis', genre:'Clássicos', pages:256, rating:5, cover:'https://covers.openlibrary.org/b/id/8231856-L.jpg', color:'#8b5a3c', label:'Lido' },
  { id:'2', title:'O Pequeno Príncipe', author:'Saint-Exupéry', genre:'Fantasia', pages:96, rating:5, cover:'https://covers.openlibrary.org/b/id/8226191-L.jpg', color:'#6b4a32', label:'Quero ler' },
]

const COPIES = 6

export default function App() {
  const [books, setBooks] = useState<Book[]>(() => {
    try { const d = JSON.parse(localStorage.getItem('yasmin-books') || 'null'); return (d ? d.map((b:any)=>({...b,label:b.label||'Quero ler'})) : initialBooks) }
    catch { return initialBooks }
  })
  const [selected, setSelected] = useState<Book | null>(null)
  const [hovered, setHovered] = useState<Book | null>(null)
  const [spinResult, setSpinResult] = useState<Book | null>(null)
  const [spinning, setSpinning] = useState(false)
  const [spinX, setSpinX] = useState(0)
  const [spinTransition, setSpinTransition] = useState('none')
  const [showForm, setShowForm] = useState(false)
  const [editBook, setEditBook] = useState<Book | null>(null)
  const [diary, setDiary] = useState<Record<string, number>>({})
  const [listas, setListas] = useState<{id:string;nome:string;livros:string[]}[]>(() => {
    try { return JSON.parse(localStorage.getItem('yasmin-listas') || '[]') }
    catch { return [] }
  })
  const [listaNome, setListaNome] = useState('')
  const [fireworks, setFireworks] = useState(false)
  const fwCanvasRef = useRef<HTMLCanvasElement>(null)
  const fwParticlesRef = useRef<any[]>([])
  const fwAnimRef = useRef<number>(0)
  const [view, setView] = useState('home')
  const [form, setForm] = useState({title:'',author:'',pages:'',genre:'Clássicos',rating:'',cover:'',label:'Quero ler'})
  const [searchQuery, setSearchQuery] = useState('')

  const totalPages = books.reduce((s,b)=>s+b.pages,0)
  const paginasLidas = books.filter(b=>b.label==='Lido').reduce((s,b)=>s+b.pages,0)
  const paginasNaoLidas = books.filter(b=>b.label==='Quero ler').reduce((s,b)=>s+b.pages,0)

  const filteredBooks = searchQuery.trim() === '' ? books : books.filter(b =>
    b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.genre.toLowerCase().includes(searchQuery.toLowerCase())
  )

  useEffect(() => {
    localStorage.setItem('yasmin-books', JSON.stringify(books))
  }, [books])
  useEffect(() => {
    localStorage.setItem('yasmin-listas', JSON.stringify(listas))
  }, [listas])
  useEffect(() => {
    if (fireworks) {
      const t = setTimeout(() => setFireworks(false), 3000)
      const canvas = fwCanvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
      const particles: any[] = []
      const colors = ['#A58B68','#54232D','#F3E7D3','#69432E','#48543E','#D4B07A','#E75480','#F1C40F','#FFD700','#FFF']
      const centerX = rect.width / 2
      const centerY = rect.height / 3
      const waves = 3
      for (let w = 0; w < waves; w++) {
        setTimeout(() => {
          const offsetX = (Math.random() - 0.5) * 100
          const offsetY = (Math.random() - 0.5) * 60
          for (let i = 0; i < 40; i++) {
            const angle = (Math.PI * 2 * i) / 40 + (Math.random() * 0.3 - 0.15)
            const speed = 1.5 + Math.random() * 3.5
            particles.push({
              x: centerX + offsetX,
              y: centerY + offsetY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 1,
              life: 1.0,
              color: colors[Math.floor(Math.random() * colors.length)],
              size: 2 + Math.random() * 4,
              delay: w * 0.4
            })
          }
        }, w * 400)
      }
      fwParticlesRef.current = particles
      let frame = 0
      const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillStyle = 'rgba(243, 231, 211, 0.15)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        let active = 0
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]
          if (frame < p.delay * 60) continue
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.2
          p.life -= 0.015
          if (p.life <= 0) { particles.splice(i, 1); continue }
          active++
          ctx.fillStyle = p.color
          ctx.globalAlpha = p.life
          ctx.shadowBlur = 10
          ctx.shadowColor = p.color
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
        }
        ctx.globalAlpha = 1
        frame++
        if (active > 0 && frame < 300) {
          fwAnimRef.current = requestAnimationFrame(draw)
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
        }
      }
      fwAnimRef.current = requestAnimationFrame(draw)
      return () => {
        clearTimeout(t)
        cancelAnimationFrame(fwAnimRef.current)
      }
    }
  }, [fireworks])

  const spin = () => {
    if(spinning || books.length===0) return
    setSpinning(true)
    const candidates = books.filter(b=>b.label==='Quero ler')
    if(candidates.length===0) { setSpinning(false); return }
    const pick = candidates[Math.floor(Math.random()*candidates.length)]
    const idx = books.indexOf(pick)
    // Reset to 0 instantly without transition
    setSpinTransition('none')
    setSpinX(0)
    // After a frame, measure real DOM positions and jump frame by frame
    setTimeout(() => {
      const frame = document.querySelector('.roleta-frame')
      const items = document.querySelectorAll('.roleta-item')
      if (!frame || items.length === 0) return
      const frameRect = frame.getBoundingClientRect()
      const arrowTipX = frameRect.left + frameRect.width / 2
      const middleCopy = Math.floor(COPIES / 2)
      const middleIdx = middleCopy * books.length + idx

      // Collect positions of all books in the middle copy for frame jumps
      const bookPositions: number[] = []
      for (let i = 0; i < books.length; i++) {
        const bookIdx = middleCopy * books.length + i
        const bookRect = items[bookIdx].getBoundingClientRect()
        const bookCenter = bookRect.left + bookRect.width / 2
        bookPositions.push(arrowTipX - bookCenter)
      }

      let currentJump = 0
      const totalJumps = 25
      const jumpInterval = () => {
        const progress = currentJump / totalJumps
        const interval = 40 + progress * 180 // 40ms -> 220ms
        if (currentJump < totalJumps - 1) {
          const randPos = Math.floor(Math.random() * bookPositions.length)
          setSpinX(bookPositions[randPos])
          currentJump++
          setTimeout(jumpInterval, interval)
        } else {
          // Final frame: apply smooth transition and exact target position
          setSpinTransition('transform 0.8s cubic-bezier(0.25, 1, 0.3, 1)')
          const finalItems = document.querySelectorAll('.roleta-item')
          const finalBookRect = finalItems[middleIdx].getBoundingClientRect()
          const finalBookCenter = finalBookRect.left + finalBookRect.width / 2
          const finalTarget = arrowTipX - finalBookCenter
          setSpinX(finalTarget)
          setSpinResult(pick)
          setFireworks(true)
          setSpinning(false)
        }
      }
      jumpInterval()
    }, 50)
  }

  const handleSaveBook = () => {
    if(!form.title) return
    setBooks(prev=>[...prev,{id:String(Date.now()), title:form.title, author:form.author, genre:form.genre, pages:Number(form.pages)||0, rating:Number(form.rating)||0, cover:form.cover, label:form.label, color:'#8b5a3c'}])
    setShowForm(false)
    setForm({title:'',author:'',pages:'',genre:'Clássicos',rating:'',cover:'',label:'Quero ler'})
  }

  return (
    <div className="app">
      <header className="hero">
        <p className="eyebrow">Biblioteca Pessoal</p>
        <h1>MINHA BIBLIOTECA</h1>
        <p className="owner">de <span className="hand">Yasmin Rolim Duarte</span></p>
        <nav className="nav">
          {['Início','Estante','Resenhas','Roleta','Diário','Citações','Favoritos','Listas','Sobre mim'].map(n=>(
            <button key={n} className={view===n?'active':''} onClick={()=>setView(n)}>{n}</button>
          ))}
        </nav>
        <div className="search-bar">
          <input type="text" placeholder="Pesquisar por título, autor, gênero..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} />
        </div>
      </header>

      <main className="main">
        {(view==='Início' || view==='Estante') && (
          <>
        <div className="stats-row">
          <div className="stat"><span className="num">{paginasLidas}</span><span className="lbl">páginas lidas</span></div>
          <div className="stat"><span className="num">{paginasNaoLidas}</span><span className="lbl">páginas não lidas</span></div>
          <div className="stat"><span className="num">{totalPages}</span><span className="lbl">páginas totais</span></div>
          <div className="stat"><span className="num">{books.filter(b=>b.label==='Lido').length}</span><span className="lbl">livros lidos</span></div>
          <div className="stat"><span className="num">{books.filter(b=>b.label==='Quero ler').length}</span><span className="lbl">livros não lidos</span></div>
          <button className="btn" onClick={()=>setShowForm(true)}>+ Adicionar livro</button>
          <button className="btn" onClick={()=>{
            const data = JSON.stringify(books,null,2)
            const blob = new Blob([data],{type:'application/json'})
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url; a.download = 'minha-biblioteca.json'; a.click()
            URL.revokeObjectURL(url)
          }}>Exportar livros</button>
          <button className="btn" onClick={()=>{
            const input = document.createElement('input')
            input.type = 'file'; input.accept = '.json'
            input.onchange = (e:any)=>{
              const file = e.target.files[0]
              if(!file) return
              const reader = new FileReader()
              reader.onload = (ev:any)=>{
                try { setBooks(JSON.parse(ev.target.result)) }
                catch { alert('Arquivo inválido') }
              }
              reader.readAsText(file)
            }
            input.click()
          }}>Importar livros</button>
        </div>

        <div className="cover-band">
          {filteredBooks.map(b=>(
            <div key={b.id} className="cover-item" onClick={()=>setSelected(b)}>
              {b.cover ? <img src={b.cover} alt={b.title}/> : <div className="ph">Sem capa</div>}
            </div>
          ))}
        </div>

        <div className="niches">
          {GENRES.map((g,i)=>{
            const slice = filteredBooks.filter(b=>b.genre===g)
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
          </>
        )}
      </main>

      {view==='Resenhas' && (
        <div className="resenhas">
          {books.map(b=>(
            <div key={b.id} className="resenha-row">
              <div className="resenha-cover" onMouseEnter={()=>setHovered(b)} onMouseLeave={()=>setHovered(null)} onClick={()=>setSelected(b)}>
                {b.cover && <img src={b.cover} alt={b.title}/>}
                <div className="stars">{'★'.repeat(b.rating)+'☆'.repeat(5-b.rating)}</div>
              </div>
              <div className="resenha-info">
                <h3>{b.title}</h3>
                <p className="genre">{b.genre}</p>
                <p className="review">Resenha pessoal: em breve.</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {view==='Roleta' && (
        <div className="roleta">
          <h2>Qual será minha próxima leitura?</h2>
          <div className="roleta-frame">
            <div className={`indicator ${spinResult ? 'selected' : ''}`}>▼</div>
            <div className="roleta-track" style={{transform:`translateX(${spinX}px)`, transition: spinTransition}}>
              {Array.from({length:COPIES}).flatMap((_,copy)=>books.map((b,i)=>(
                <div key={`${copy}-${i}`} className="roleta-item">
                  {b.cover ? <img src={b.cover} alt={b.title} className="roleta-cover"/> : <div className="roleta-cover ph">Sem capa</div>}
                  <span className="roleta-title" title={b.title}>{b.title}</span>
                </div>
              )))}
            </div>
          </div>
          {!spinning && !spinResult && (
            <button className="btn" onClick={spin} disabled={spinning}>Sortear livro</button>
          )}
          {spinResult && (
            <div className="roleta-result">
              {spinResult.cover && <img src={spinResult.cover} alt={spinResult.title} className="result-cover"/>}
              <h3>{spinResult.title}</h3>
              <p>{spinResult.author} · {spinResult.genre}</p>
              <div className="result-actions">
                <button className="btn" onClick={()=>setSelected(spinResult)}>Ver ficha</button>
                <button className="btn" onClick={spin}>Sortear novamente</button>
              </div>
            </div>
          )}
          {fireworks && <div className="fireworks-canvas"><canvas className="fireworks" ref={fwCanvasRef} /></div>}
          <p className="quote">“Quando a indecisão falar mais alto, deixe o acaso escolher a próxima página.”</p>
        </div>
      )}

      {showForm && (
        <div className="modal-backdrop" onClick={()=>setShowForm(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="close" onClick={()=>setShowForm(false)}>×</button>
            <h2>Adicionar livro</h2>
            <input placeholder="Título" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
            <input placeholder="Autor" value={form.author} onChange={e=>setForm({...form,author:e.target.value})}/>
            <input placeholder="Páginas" type="number" value={form.pages} onChange={e=>setForm({...form,pages:e.target.value})}/>
            <select value={form.genre} onChange={e=>setForm({...form,genre:e.target.value})}>
              {GENRES.map(g=>(<option key={g} value={g}>{g}</option>))}
            </select>
            <input placeholder="Avaliação (1-5)" type="number" value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}/>
            <label>Etiqueta</label>
            <select value={form.label} onChange={e=>setForm({...form,label:e.target.value})}>
              <option>Lido</option><option>Lendo</option><option>Quero ler</option><option>Relendo</option><option>Abandonado</option>
            </select>
            <input placeholder="Capa (URL)" value={form.cover} onChange={e=>setForm({...form,cover:e.target.value})}/>
            <button className="btn" onClick={handleSaveBook}>Salvar</button>
          </div>
        </div>
      )}

      {editBook && (
        <div className="modal-backdrop" onClick={()=>setEditBook(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="close" onClick={()=>setEditBook(null)}>×</button>
            <h2>Editar livro</h2>
            <input placeholder="Título" value={editBook.title} onChange={e=>setEditBook({...editBook,title:e.target.value})}/>
            <input placeholder="Autor" value={editBook.author} onChange={e=>setEditBook({...editBook,author:e.target.value})}/>
            <input placeholder="Páginas" type="number" value={editBook.pages} onChange={e=>setEditBook({...editBook,pages:Number(e.target.value)})}/>
            <select value={editBook.genre} onChange={e=>setEditBook({...editBook,genre:e.target.value})}>
              {GENRES.map(g=>(<option key={g} value={g}>{g}</option>))}
            </select>
            <input placeholder="Avaliação (1-5)" type="number" value={editBook.rating} onChange={e=>setEditBook({...editBook,rating:Number(e.target.value)})}/>
            <label>Etiqueta</label>
            <select value={editBook.label} onChange={e=>setEditBook({...editBook,label:e.target.value})}>
              <option>Lido</option><option>Lendo</option><option>Quero ler</option><option>Relendo</option><option>Abandonado</option>
            </select>
            <input placeholder="Capa (URL)" value={editBook.cover} onChange={e=>setEditBook({...editBook,cover:e.target.value})}/>
            <button className="btn" onClick={()=>{
              setBooks(prev=>prev.map(b=>b.id===editBook.id?editBook:b))
              setEditBook(null)
            }}>Salvar</button>
          </div>
        </div>
      )}

      {view==='Citações' && (
        <div className="citacoes">
          <h2>Mural de Citações</h2>
          <p className="muted">Trechos favoritos das leituras.</p>
          {books.filter(b=>b.cover).map(b=>(
            <div key={b.id} className="citacao-card">
              <p className="citacao-text">"{b.title}"</p>
              <p className="citacao-author">— {b.author}</p>
            </div>
          ))}
          {books.length===0 && <p className="muted">Nenhuma citação ainda.</p>}
        </div>
      )}

      {view==='Favoritos' && (
        <div className="favoritos">
          <h2>Quatro Favoritos</h2>
          <p className="muted">Os livros que representam meu gosto literário.</p>
          <div className="fav-grid">
            {books.filter(b=>b.rating===5).slice(0,4).map(b=>(
              <div key={b.id} className="fav-card" onClick={()=>setSelected(b)}>
                {b.cover && <img src={b.cover} alt={b.title}/>}
                <h3>{b.title}</h3>
                <p>{b.author}</p>
              </div>
            ))}
            {books.filter(b=>b.rating===5).length===0 && <p className="muted">Nenhum favorito ainda (avaliação 5 estrelas).</p>}
          </div>
        </div>
      )}

      {view==='Listas' && (
        <div className="listas">
          <h2>Listas Literárias</h2>
          <p className="muted">Crie listas personalizadas de livros.</p>
          <div className="lista-form">
            <input placeholder="Nome da lista" value={listaNome} onChange={e=>setListaNome(e.target.value)}/>
            <button className="btn" onClick={()=>{
              if(!listaNome.trim()) return
              setListas(prev=>[...prev,{id:String(Date.now()),nome:listaNome.trim(),livros:[]}])
              setListaNome('')
            }}>Criar lista</button>
          </div>
          {listas.map(l=>(
            <div key={l.id} className="lista-card">
              <h3>{l.nome}</h3>
              <p className="muted">{l.livros.length} livro(s)</p>
            </div>
          ))}
          {listas.length===0 && <p className="muted">Nenhuma lista criada ainda.</p>}
        </div>
      )}
      {view==='Diário' && (
        <div className="diario">
          <h2>Calendário 2027</h2>
          <p className="muted">Clique em um dia para registrar páginas lidas.</p>
          <div className="calendar">
            {Array.from({length:12}).map((_,m)=>{
              const days = new Date(2027,m+1,0).getDate()
              const first = new Date(2027,m+1,1).getDay()
              return (
                <div key={m} className="month">
                  <h3>{['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'][m]}</h3>
                  <div className="week">{['D','S','T','Q','Q','S','S'].map(d=><span key={d}>{d}</span>)}</div>
                  <div className="days">
                    {Array.from({length:first}).map((_,i)=><span key={`e${i}`} className="empty"/>)}
                    {Array.from({length:days}).map((_,i)=>{
                      const date=`2027-${String(m+1).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`
                      const n = diary[date]
                      return (
                        <button key={date} className={n==null?'day read':n<20?'day yellow':n<=50?'day green':'day pink'} onClick={()=>{
                          const v = Number(prompt(`Páginas lidas em ${date}:`))
                          if(!isNaN(v)) setDiary(prev=>({...prev,[date]:v}))
                        }}>
                          <span className="dn">{i+1}</span>
                          {n ? <span className="pn">{n}</span> : null}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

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
            <button className="btn" onClick={()=>{setEditBook(selected); setSelected(null)}}>Editar</button>
          </div>
        </div>
      )}
    </div>
  )
}
