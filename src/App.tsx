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
  const [detailBook, setDetailBook] = useState<Book | null>(null)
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
  const [listaAtiva, setListaAtiva] = useState<string | null>(null)
  const [confetti, setConfetti] = useState(false)
  const confCanvasRef = useRef<HTMLCanvasElement>(null)
  const confAnimRef = useRef<number>(0)
  const frameRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [metaAnual, setMetaAnual] = useState<number>(() => {
    try { return Number(localStorage.getItem('yasmin-meta-anual') || '12') }
    catch { return 12 }
  })
  const [editingMeta, setEditingMeta] = useState(false)
  const [view, setView] = useState('Início')
  const [form, setForm] = useState({title:'',author:'',pages:'',genre:'Clássicos',rating:'',cover:'',label:'Quero ler'})
  const [searchQuery, setSearchQuery] = useState('')
  const [perfil, setPerfil] = useState(() => {
    try { return JSON.parse(localStorage.getItem('yasmin-perfil') || 'null') }
    catch { return null }
  })
  const [perfilForm, setPerfilForm] = useState({nome:'',apelido:'',idade:'',cidade:'',generoFavorito:'',livroFavorito:'',citacao:'',bio:''})
  const [livroFavoritoCustom, setLivroFavoritoCustom] = useState('')
  const [citacaoCustom, setCitacaoCustom] = useState('')

  const totalPages = books.reduce((s,b)=>s+b.pages,0)
  const paginasLidas = books.filter(b=>b.label==='Lido').reduce((s,b)=>s+b.pages,0)
  const paginasNaoLidas = books.filter(b=>b.label==='Quero ler').reduce((s,b)=>s+b.pages,0)
  const livroFavoritoObj = books.find(b=>b.title === perfil?.livroFavorito)
  const citacaoObj = books.find(b=>b.title === perfil?.citacao)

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
    localStorage.setItem('yasmin-meta-anual', String(metaAnual))
  }, [metaAnual])
  useEffect(() => {
    localStorage.setItem('yasmin-perfil', JSON.stringify(perfil))
  }, [perfil])
  useEffect(() => {
    if (perfil) {
      setPerfilForm({
        nome: perfil.nome || '',
        apelido: perfil.apelido || '',
        idade: perfil.idade || '',
        cidade: perfil.cidade || '',
        generoFavorito: perfil.generoFavorito || '',
        livroFavorito: perfil.livroFavorito || '',
        citacao: perfil.citacao || '',
        bio: perfil.bio || ''
      })
    }
  }, [perfil])
  useEffect(() => {
    if (confetti) {
      const t = setTimeout(() => setConfetti(false), 5000)
      const canvas = confCanvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const W = window.innerWidth
      const H = window.innerHeight
      canvas.width = W
      canvas.height = H
      const pieces: any[] = []
      const colors = [
        '#FF4D94','#FFD166','#06D6A0','#EF476F','#118AB2','#B5E48C','#8E44AD',
        '#FFF','#FF69B4','#00FFFF','#FFD700','#FF1493','#00BFFF','#32CD32',
        '#FF6347','#BA55D3','#20B2AA','#FFA500','#DC143C','#00CED1','#FF69B4'
      ]
      const origins = [
        {x:W*0.25, y:H*0.3}, {x:W*0.5, y:H*0.25}, {x:W*0.75, y:H*0.3},
        {x:W*0.35, y:H*0.45}, {x:W*0.65, y:H*0.45}
      ]
      for (let i = 0; i < 240; i++) {
        const o = origins[Math.floor(Math.random()*origins.length)]
        pieces.push({
          x: o.x + (Math.random() - 0.5) * 120,
          y: o.y + (Math.random() - 0.5) * 80,
          vx: (Math.random() - 0.5) * 22,
          vy: -8 - Math.random() * 18,
          rot: Math.random() * 360,
          vrot: (Math.random() - 0.5) * 30,
          life: 1.0,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 5 + Math.random() * 12,
          shape: Math.random() > 0.5 ? 'rect' : 'circle'
        })
      }
      let frame = 0
      const draw = () => {
        ctx.clearRect(0, 0, W, H)
        ctx.fillStyle = 'rgba(23,21,17,.25)'
        ctx.fillRect(0, 0, W, H)
        let active = 0
        for (let i = pieces.length - 1; i >= 0; i--) {
          const p = pieces[i]
          p.x += p.vx
          p.y += p.vy
          p.vy += 0.4
          p.rot += p.vrot
          p.life -= 0.015
          if (p.life <= 0) { pieces.splice(i, 1); continue }
          active++
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate((p.rot * Math.PI) / 180)
          ctx.globalAlpha = p.life
          ctx.fillStyle = p.color
          ctx.shadowBlur = 14
          ctx.shadowColor = p.color
          if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
          else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill() }
          ctx.restore()
          ctx.shadowBlur = 0
        }
        ctx.globalAlpha = 1
        frame++
        if (active > 0 && frame < 520) {
          confAnimRef.current = requestAnimationFrame(draw)
        } else {
          ctx.clearRect(0, 0, W, H)
        }
      }
      confAnimRef.current = requestAnimationFrame(draw)
      return () => {
        clearTimeout(t)
        cancelAnimationFrame(confAnimRef.current)
      }
    }
  }, [confetti])

  const spin = () => {
    if (spinning || books.length === 0) return
    setSpinning(true)
    const candidates = books.filter((b) => b.label === 'Quero ler')
    if (candidates.length === 0) { setSpinning(false); return }
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    const idx = books.indexOf(pick)

    setSpinTransition('none')
    setSpinX(0)

    setTimeout(() => {
      const frame = frameRef.current
      const track = trackRef.current
      if (!frame || !track) { setSpinning(false); return }
      const covers = track.querySelectorAll('.roleta-cover')
      const frameRect = frame.getBoundingClientRect()
      const frameCenter = frameRect.left + frameRect.width / 2

      const coverCenterAt = (globalIndex: number) => {
        const rect = covers[globalIndex]?.getBoundingClientRect()
        if (!rect) return 0
        return rect.left + rect.width / 2
      }

      const targetFor = (globalIndex: number) => frameCenter - coverCenterAt(globalIndex)

      const middleCopy = Math.floor(COPIES / 2)
      const bookIdxInMiddle = middleCopy * books.length + idx
      const targetX = targetFor(bookIdxInMiddle)

      const bookPositions: number[] = []
      for (let i = 0; i < books.length; i++) {
        bookPositions.push(targetFor(middleCopy * books.length + i))
      }

      let currentJump = 0
      const totalJumps = 20

      const jump = () => {
        if (currentJump < totalJumps - 1) {
          const randPos = Math.floor(Math.random() * bookPositions.length)
          setSpinX(bookPositions[randPos])
          currentJump++
          const interval = 30 + currentJump * 10
          setTimeout(jump, interval)
        } else {
          setSpinTransition('transform 0.6s ease-out')
          setSpinX(targetX)
          setTimeout(() => {
            setSpinResult(pick)
            setConfetti(true)
            setSpinning(false)
          }, 600)
        }
      }
      jump()
    }, 50)
  }

  const handleSaveBook = () => {
    if(!form.title) return
    setBooks(prev=>[...prev,{id:String(Date.now()), title:form.title, author:form.author, genre:form.genre, pages:Number(form.pages)||0, rating:Number(form.rating)||0, cover:form.cover, label:form.label, color:'#8b5a3c'}])
    setShowForm(false)
    setForm({title:'',author:'',pages:'',genre:'Clássicos',rating:'',cover:'',label:'Quero ler'})
  }

  const adicionarLivroLista = (listaId: string, livroId: string) => {
    setListas(prev=>prev.map(l=>{
      if(l.id!==listaId) return l
      if(l.livros.includes(livroId)) return l
      return {...l,livros:[...l.livros,livroId]}
    }))
  }

  const removerLivroLista = (listaId: string, livroId: string) => {
    setListas(prev=>prev.map(l=>{
      if(l.id!==listaId) return l
      return {...l,livros:l.livros.filter(id=>id!==livroId)}
    }))
  }

  const excluirLivro = (id: string) => {
    if(!confirm('Tem certeza que deseja excluir este livro?')) return
    setBooks(prev=>prev.filter(b=>b.id!==id))
    setEditBook(null)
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
        {(view==='Início') && (
          <>
        <div className="stats-row">
          <div className="stat"><span className="num">{paginasLidas}</span><span className="lbl">páginas lidas</span></div>
          <div className="stat"><span className="num">{paginasNaoLidas}</span><span className="lbl">páginas não lidas</span></div>
          <div className="stat"><span className="num">{totalPages}</span><span className="lbl">páginas totais</span></div>
          <div className="stat"><span className="num">{books.filter(b=>b.label==='Lido').length}</span><span className="lbl">livros lidos</span></div>
          <div className="stat"><span className="num">{books.filter(b=>b.label==='Quero ler').length}</span><span className="lbl">livros não lidos</span></div>
        </div>
        <div className="library-actions">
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

        <div className="meta-row">
          <div className="meta-card">
            <div className="meta-header">
              <h3>Meta anual de leitura</h3>
              {editingMeta ? (
                <div className="meta-edit">
                  <input type="number" value={metaAnual} onChange={e=>setMetaAnual(Math.max(1,Number(e.target.value)||1))} min="1"/>
                  <button className="btn-salvar-meta" onClick={()=>setEditingMeta(false)}>Salvar</button>
                </div>
              ) : (
                <button className="btn-editar-meta" onClick={()=>setEditingMeta(true)}>Editar meta</button>
              )}
            </div>
            <div className="meta-progress-wrap">
              <div className="meta-progress-bar">
                <div className="meta-progress-fill" style={{width:`${Math.min((books.filter(b=>b.label==='Lido').length)/metaAnual)*100,100}%`}}></div>
              </div>
              <div className="meta-numbers">
                <span>{books.filter(b=>b.label==='Lido').length} de {metaAnual} livros</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lendo-agora">
          <h3>Lendo agora</h3>
          <div className="lendo-grid">
            {books.filter(b=>b.label==='Lendo').map(b=>(
              <div key={b.id} className="lendo-card" onClick={()=>{setDetailBook(b); setView('Detalhe')}}>
                {b.cover ? <img src={b.cover} alt={b.title} className="lendo-cover"/> : <div className="lendo-cover ph">Sem capa</div>}
                <h4>{b.title}</h4>
                <p>{b.author}</p>
              </div>
            ))}
            {books.filter(b=>b.label==='Lendo').length===0 && <p className="muted">Nenhum livro marcado como lendo no momento.</p>}
          </div>
        </div>

        <div className="cover-band">
          {filteredBooks.map(b=>(
            <div key={b.id} className="cover-item" onClick={()=>setSelected(b)}>
              {b.cover ? <img src={b.cover} alt={b.title}/> : <div className="ph">Sem capa</div>}
            </div>
          ))}
        </div>
          </>
        )}

        {(view==='Estante') && (
          <>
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
                            onClick={()=>{setDetailBook(b); setView('Detalhe')}}>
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

      {view==='Editar Perfil' && (
        <div className="sobre">
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                <img src="https://i.pravatar.cc/300?img=11" alt={perfil?.nome||'Editar Perfil'}/>
              </div>
              <div className="profile-name-group">
                <h2 className="profile-name">Editar Perfil</h2>
                <p className="profile-apelido">Atualize seus dados</p>
              </div>
              <button className="btn-back" onClick={()=>setView('Sobre mim')}>← Voltar</button>
            </div>
            <form className="perfil-form" onSubmit={e=>{
              e.preventDefault();
              setPerfil({
                nome: perfilForm.nome,
                apelido: perfilForm.apelido,
                idade: perfilForm.idade,
                cidade: perfilForm.cidade,
                generoFavorito: perfilForm.generoFavorito,
                livroFavorito: perfilForm.livroFavorito || livroFavoritoCustom,
                citacao: perfilForm.citacao || citacaoCustom,
                bio: perfilForm.bio
              });
              setView('Sobre mim');
            }}>
              <label>Nome</label>
              <input value={perfilForm.nome} onChange={e=>setPerfilForm({...perfilForm,nome:e.target.value})}/>
              <label>Apelido</label>
              <input value={perfilForm.apelido} onChange={e=>setPerfilForm({...perfilForm,apelido:e.target.value})}/>
              <label>Idade</label>
              <input type="number" value={perfilForm.idade} onChange={e=>setPerfilForm({...perfilForm,idade:e.target.value})}/>
              <label>Cidade</label>
              <input value={perfilForm.cidade} onChange={e=>setPerfilForm({...perfilForm,cidade:e.target.value})}/>
              <label>Gênero favorito</label>
              <input value={perfilForm.generoFavorito} onChange={e=>setPerfilForm({...perfilForm,generoFavorito:e.target.value})}/>
              <label>Livro favorito</label>
              <select className="perfil-select" value={perfilForm.livroFavorito} onChange={e=>{
                const val = e.target.value
                if(val === '__custom__') {
                  setLivroFavoritoCustom('')
                  setPerfilForm({...perfilForm, livroFavorito:''})
                } else {
                  setLivroFavoritoCustom('')
                  setPerfilForm({...perfilForm, livroFavorito:val})
                }
              }}>
                <option value="">Selecione um livro da estante...</option>
                {books.map(b=>(
                  <option key={b.id} value={b.title}>{b.title} — {b.author}</option>
                ))}
                <option value="__custom__">Digite outro título...</option>
              </select>
              {perfilForm.livroFavorito === '' && livroFavoritoCustom !== '' && (
                <input placeholder="Digite o livro favorito" value={livroFavoritoCustom} onChange={e=>setLivroFavoritoCustom(e.target.value)}/>
              )}
              <label>Citação favorita</label>
              <select className="perfil-select" value={perfilForm.citacao} onChange={e=>{
                const val = e.target.value
                if(val === '__custom__') {
                  setCitacaoCustom('')
                  setPerfilForm({...perfilForm, citacao:''})
                } else {
                  setCitacaoCustom('')
                  setPerfilForm({...perfilForm, citacao:val})
                }
              }}>
                <option value="">Escolha uma citação da estante...</option>
                {books.map(b=>(
                  <option key={b.id} value={b.title}>"{b.title}"</option>
                ))}
                <option value="__custom__">Digite outra citação...</option>
              </select>
              {perfilForm.citacao === '' && citacaoCustom !== '' && (
                <input placeholder="Digite a citação favorita" value={citacaoCustom} onChange={e=>setCitacaoCustom(e.target.value)}/>
              )}
              <label>Sobre mim</label>
              <textarea value={perfilForm.bio} onChange={e=>setPerfilForm({...perfilForm,bio:e.target.value})} rows={4} style={{resize:'none'}}/>
              <div className="modal-actions" style={{justifyContent:'space-between', marginTop:'1.5rem'}}>
                <button className="btn" type="button" onClick={()=>setView('Sobre mim')}>Cancelar</button>
                <button className="btn" type="submit">Salvar alterações</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {view==='Detalhe' && detailBook && (
        <div className="detail-page">
          <button className="btn-back" onClick={()=>{setView('Estante'); setDetailBook(null)}}>← Voltar para a estante</button>
          <div className="detail-card">
            <div className="detail-cover">
              {detailBook.cover ? <img src={detailBook.cover} alt={detailBook.title}/> : <div className="detail-cover-ph">Sem capa</div>}
            </div>
            <h2 className="detail-title">{detailBook.title}</h2>
            <p className="detail-author">por {detailBook.author}</p>
            <p className="detail-genre">{detailBook.genre}</p>
            <p className="detail-pages">{detailBook.pages} páginas</p>
            <p className="detail-rating">{'★'.repeat(detailBook.rating)+'☆'.repeat(5-detailBook.rating)} ({detailBook.rating}/5)</p>
            <p className="detail-label">{detailBook.label}</p>
          </div>
        </div>
      )}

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
            <div className="roleta-frame" ref={frameRef}>
              <div className="roleta-selector"></div>
              <div className="roleta-track" ref={trackRef} style={{transform:`translateX(${spinX}px)`, transition: spinTransition}}>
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
          {confetti && <div className="confetti-canvas"><canvas className="confetti" ref={confCanvasRef} /></div>}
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
            <button className="btn-excluir" onClick={()=>excluirLivro(editBook.id)}>Excluir livro</button>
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
          {listas.length===0 && <p className="muted">Nenhuma lista criada ainda.</p>}
          {listas.map(l=>{
            const livrosLista = books.filter(b=>l.livros.includes(b.id))
            const livrosNaoNaLista = books.filter(b=>!l.livros.includes(b.id))
            const aberta = listaAtiva===l.id
            return (
              <div key={l.id} className="lista-card">
                <div className="lista-header">
                  <h3>{l.nome}</h3>
                  <button className="btn-toggle" onClick={()=>setListaAtiva(aberta?null:l.id)}>
                    {aberta?'Fechar':'Editar livros'}
                  </button>
                </div>
                <p className="muted">{l.livros.length} livro(s)</p>
                {livrosLista.length>0 && (
                  <div className="lista-capa-row">
                    {livrosLista.slice(0,5).map(b=>(
                      <div key={b.id} className="lista-capa-wrap">
                        <img src={b.cover} alt={b.title} className="lista-capa-mini" title={b.title}/>
                        <div className="lista-preview">
                          {b.cover ? <img src={b.cover} alt={b.title}/> : <div className="lista-preview-ph">Sem capa</div>}
                          <strong>{b.title}</strong>
                          <span>{b.author}</span>
                        </div>
                      </div>
                    ))}
                    {livrosLista.length>5 && <span className="lista-capa-mais">+{livrosLista.length-5}</span>}
                  </div>
                )}
                {aberta && (
                  <div className="lista-books">
                    {livrosLista.length===0 ? (
                      <p className="muted">Nenhum livro nesta lista ainda.</p>
                    ) : (
                      <>
                        <p className="muted" style={{marginBottom:'0.6rem'}}>Livros na lista:</p>
                        <div className="lista-livros-grid">
                          {livrosLista.map(b=>(
                            <div key={b.id} className="lista-livro-item">
                              {b.cover ? <img src={b.cover} alt={b.title} className="lista-livro-cover"/> : <div className="lista-livro-cover ph">Sem capa</div>}
                              <span className="lista-livro-title">{b.title}</span>
                              <button className="btn-remover" onClick={()=>removerLivroLista(l.id,b.id)} title="Remover">×</button>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    <hr className="lista-divider"/>
                    <p className="muted" style={{marginBottom:'0.6rem'}}>Adicionar livro:</p>
                    <div className="lista-add-grid">
                      {livrosNaoNaLista.length===0 ? (
                        <p className="muted">Todos os livros já estão nesta lista.</p>
                      ) : (
                        livrosNaoNaLista.map(b=>(
                          <div key={b.id} className="lista-add-item">
                            {b.cover ? <img src={b.cover} alt={b.title} className="lista-add-cover"/> : <div className="lista-add-cover ph">Sem capa</div>}
                            <span className="lista-add-title">{b.title}</span>
                            <button className="btn-adicionar" onClick={()=>adicionarLivroLista(l.id,b.id)} title="Adicionar">+</button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      {view==='Diário' && (
        <div className="diario">
          <h2>Calendário 2027</h2>
          <p className="muted">Clique em um dia para registrar páginas lidas.</p>
          <div className="diario-stats">
            <div className="diario-stat">
              <span className="diario-stat-label">Livros lidos em 2026</span>
              <span className="diario-stat-value">{books.filter(b=>b.label==='Lido').length}</span>
            </div>
            <div className="diario-stat">
              <span className="diario-stat-label">Dias lidos</span>
              <span className="diario-stat-value">{Object.keys(diary).length}</span>
              <span className="diario-stat-sub">(conta dias com leitura)</span>
            </div>
            <div className="diario-stat">
              <span className="diario-stat-label">Dias não lidos</span>
              <span className="diario-stat-value">{365 - Object.keys(diary).length}</span>
              <span className="diario-stat-sub">(dias sem leitura)</span>
            </div>
            <div className="diario-stat">
              <span className="diario-stat-label">Dias consecutivos</span>
              <span className="diario-stat-value">{(() => {
                const dias = Object.keys(diary).map(d => new Date(d)).sort((a,b) => a.getTime()-b.getTime())
                let max = 0, atual = 0
                for (let i = 0; i < dias.length; i++) {
                  if (i === 0 || dias[i].getTime() - dias[i-1].getTime() === 86400000) { atual++; max = Math.max(max, atual) }
                  else { atual = 1 }
                }
                return max
              })()}</span>
            </div>
            <div className="diario-stat">
              <span className="diario-stat-label">Mês mais lido</span>
              <span className="diario-stat-value">{(() => {
                const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
                const contagem = Array(12).fill(0)
                Object.keys(diary).forEach(d => { contagem[new Date(d).getMonth()]++ })
                const max = Math.max(...contagem)
                return meses[contagem.indexOf(max)]
              })()}</span>
            </div>
            <div className="diario-stat">
              <span className="diario-stat-label">Mês que leu menos</span>
              <span className="diario-stat-value">{(() => {
                const meses = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
                const contagem = Array(12).fill(0)
                Object.keys(diary).forEach(d => { contagem[new Date(d).getMonth()]++ })
                const min = Math.min(...contagem)
                return meses[contagem.indexOf(min)]
              })()}</span>
            </div>
          </div>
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
                      const diaObj = new Date(date)
                      const hoje = new Date()
                      hoje.setHours(0,0,0,0)
                      const passou = diaObj < hoje
                      let classe = 'day '
                      if(n==null) {
                        classe += passou ? 'missed' : 'read'
                      } else if(n<20) {
                        classe += 'yellow'
                      } else if(n<=50) {
                        classe += 'green'
                      } else {
                        classe += 'pink'
                      }
                      return (
                        <button key={date} className={classe} onClick={()=>{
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

      {view==='Sobre mim' && (
        <div className="sobre">
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                <img src="https://i.pravatar.cc/300?img=11" alt={perfil?.nome||'Yasmin Rolim Duarte'}/>
              </div>
              <div className="profile-name-group">
                <h2 className="profile-name">{perfil?.nome||'Yasmin Rolim Duarte'}</h2>
                <p className="profile-apelido">« {perfil?.apelido||'Yas'} »</p>
              </div>
            </div>
            <button className="btn-editar-perfil" onClick={()=>{
              const favAtual = perfil?.livroFavorito || ''
              const favNaEstante = books.some(b=>b.title === favAtual)
              setLivroFavoritoCustom(favNaEstante || !favAtual ? '' : favAtual)
              const citAtual = perfil?.citacao || ''
              const citNaEstante = books.some(b=>b.title === citAtual)
              setCitacaoCustom(citNaEstante || !citAtual ? '' : citAtual)
              setPerfilForm({
                nome: perfil?.nome||'',
                apelido: perfil?.apelido||'',
                idade: perfil?.idade||'',
                cidade: perfil?.cidade||'',
                generoFavorito: perfil?.generoFavorito||'',
                livroFavorito: favNaEstante ? favAtual : '',
                citacao: citNaEstante ? citAtual : '',
                bio: perfil?.bio||''
              })
              setView('Editar Perfil')
            }}>✎ Editar perfil</button>
            <div className="profile-meta">
              <div className="profile-item">
                <span className="profile-item-label">Idade</span>
                <span className="profile-item-value">{perfil?.idade||'24'} anos</span>
              </div>
              <div className="profile-item">
                <span className="profile-item-label">Cidade</span>
                <span className="profile-item-value">{perfil?.cidade||'São Paulo, SP'}</span>
              </div>
              <div className="profile-item">
                <span className="profile-item-label">Gênero favorito</span>
                <span className="profile-item-value">{perfil?.generoFavorito||'Ficção científica'}</span>
              </div>
              <div className="profile-item">
                <span className="profile-item-label">Livros lidos</span>
                <span className="profile-item-value">{books.filter(b=>b.label==='Lido').length}</span>
              </div>
              <div className="profile-item">
                <span className="profile-item-label">Estrelas doadas</span>
                <span className="profile-item-value">{books.reduce((s,b)=>s+b.rating,0)}★</span>
              </div>
            </div>
            <div className="profile-fav-book">
              <span className="profile-item-label">Livro favorito</span>
              <div className="profile-fav-wrap">
                <img className="profile-fav-cover" src={livroFavoritoObj?.cover||'https://covers.openlibrary.org/b/id/8231856-L.jpg'} alt={livroFavoritoObj?.title||'Dom Casmurro'}/>
                <div className="profile-fav-info">
                  <span className="profile-fav-title">{perfil?.livroFavorito||livroFavoritoObj?.title||'Dom Casmurro'}</span>
                  <span className="profile-fav-author">{livroFavoritoObj?`— ${livroFavoritoObj.author}`:'— Machado de Assis'}</span>
                </div>
              </div>
            </div>
            <div className="profile-quote">
              <span className="profile-item-label">Citação favorita</span>
              <p className="profile-quote-text">"{perfil?.citacao||'Os sonhos são a literatura do sono.'}" — {citacaoObj?.author || perfil?.nome || 'Machado de Assis'}</p>
            </div>
            <div className="profile-bio">
              <span className="profile-item-label">Sobre mim</span>
              <p className="profile-bio-text">{perfil?.bio||'Apaixonada por histórias que guardam segredos entre as linhas. Leitora voraz, colecionadora de edições antigas e acredita que todo livro tem uma página que muda a vida.'}</p>
            </div>
            <div className="profile-stats">
              <div className="profile-stat">
                <span className="profile-stat-num">{totalPages}</span>
                <span className="profile-stat-lbl">páginas lidas</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat-num">{books.length}</span>
                <span className="profile-stat-lbl">livros na estante</span>
              </div>
              <div className="profile-stat">
                <span className="profile-stat-num">{books.filter(b=>b.label==='Quero ler').length}</span>
                <span className="profile-stat-lbl">na fila de leitura</span>
              </div>
            </div>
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
