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
  relendo: number
  lidoEm2027?: boolean
  createdAt?: number
}

interface DiaRegistro {
  pages: number
  livros: number
}

const GENRES = ['Romance','Suspense','Drama','Poesia','Filosofia','Biografias','Fantasia','Ficção científica','Literatura brasileira','Psicologia','História','Ciências','Clássicos','Autoconhecimento','Favoritos','Outros']

const LABELS = ['Lido','Lendo','Quero ler','Relendo','Abandonado']

const initialBooks: Book[] = [
  { id:'1', title:'Dom Casmurro', author:'Machado de Assis', genre:'Clássicos', pages:256, rating:5, cover:'https://covers.openlibrary.org/b/id/8231856-L.jpg', color:'#8b5a3c', label:'Lido', relendo:0, lidoEm2027:true },
  { id:'2', title:'O Pequeno Príncipe', author:'Saint-Exupéry', genre:'Fantasia', pages:96, rating:5, cover:'https://covers.openlibrary.org/b/id/8226191-L.jpg', color:'#6b4a32', label:'Quero ler', relendo:0 },
]

const COPIES = 6

const lerFoto = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = (ev:any) => {
    const img = new Image()
    img.onload = () => {
      const max = 400
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = reject
    img.src = ev.target.result
  }
  reader.onerror = reject
  reader.readAsDataURL(file)
})

export default function App() {
  const [books, setBooks] = useState<Book[]>(() => {
    try { const d = JSON.parse(localStorage.getItem('yasmin-books') || 'null'); return (d ? d.map((b:any)=>({...b,label:b.label||'Quero ler',relendo:b.relendo||0,lidoEm2027:b.lidoEm2027===true})) : initialBooks) }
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
  const [diary, setDiary] = useState<Record<string, DiaRegistro>>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('yasmin-diary') || 'null')
      if (!raw || typeof raw !== 'object') return {}
      return Object.fromEntries(Object.entries(raw).map(([date, value]: [string, any]) => {
        if (typeof value === 'number') return [date, { pages: value, livros: 0 }]
        return [date, { pages: value?.pages || 0, livros: value?.livros || 0 }]
      }))
    } catch { return {} }
  })
  const [diaEdicao, setDiaEdicao] = useState<{ date: string; pages: string; livros: string } | null>(null)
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
  const [form, setForm] = useState({title:'',author:'',pages:'',genre:'Clássicos',rating:'',cover:'',label:'Quero ler',relendo:0,lidoEm2027:false})
  const [formAba, setFormAba] = useState<'pesquisar'|'manual'>('manual')
  const [busca, setBusca] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [resultados, setResultados] = useState<any[]>([])
  const [listaBusca, setListaBusca] = useState('')
  const [sortMode, setSortMode] = useState('recentes')
  const [searchQuery, setSearchQuery] = useState('')
  const [perfil, setPerfil] = useState(() => {
    try { return JSON.parse(localStorage.getItem('yasmin-perfil') || 'null') }
    catch { return null }
  })
  const [editingPerfil, setEditingPerfil] = useState(false)
  const [perfilForm, setPerfilForm] = useState({nome:'',apelido:'',idade:'',cidade:'',generoFavorito:'',livroFavorito:'',citacao:'',bio:'',foto:''})
  const [novaFotoPerfil, setNovaFotoPerfil] = useState<string | null>(null)

  const totalPages = books.reduce((s,b)=>s+b.pages,0)
  const paginasLidas = books.filter(b=>b.label==='Lido').reduce((s,b)=>s+b.pages,0)
  const paginasNaoLidas = books.filter(b=>b.label==='Quero ler').reduce((s,b)=>s+b.pages,0)
  const totalPaginasAno = Object.values(diary).reduce((s,d)=>s+d.pages,0)
  const totalLivrosAno = Object.values(diary).reduce((s,d)=>s+d.livros,0)
  const mesesAno = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
  const diasLidosAno = Object.keys(diary).length
  const totalDias2027 = (() => { let t=0; for(let m=0;m<12;m++) t+=new Date(2027,m+1,0).getDate(); return t })()
  const diasNaoLidosAno = totalDias2027 - diasLidosAno
  const diasOrdenados = Object.keys(diary).sort()
  let maiorSequencia = 0
  let sequenciaAtual = 0
  let ultimoDia: Date | null = null
  for (const dateStr of diasOrdenados) {
    const d = new Date(dateStr)
    if (!ultimoDia) sequenciaAtual = 1
    else {
      const diff = (d.getTime() - ultimoDia.getTime()) / (1000*60*60*24)
      sequenciaAtual = diff === 1 ? sequenciaAtual + 1 : 1
    }
    if (sequenciaAtual > maiorSequencia) maiorSequencia = sequenciaAtual
    ultimoDia = d
  }
  const contagemPorMes: number[] = Array(12).fill(0)
  for (const dateStr of Object.keys(diary)) {
    const m = Number(dateStr.split('-')[1]) - 1
    contagemPorMes[m]++
  }
  const mesMais = mesesAno[contagemPorMes.indexOf(Math.max(...contagemPorMes))]
  const mesMenos = mesesAno[contagemPorMes.indexOf(Math.min(...contagemPorMes))]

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
        bio: perfil.bio || '',
        foto: perfil.foto || ''
      })
    }
  }, [perfil])
  useEffect(() => {
    localStorage.setItem('yasmin-diary', JSON.stringify(diary))
  }, [diary])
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

  const queroLer = books.filter(b=>b.label.trim().toLowerCase() === 'quero ler')

  const spin = () => {
    if (spinning || queroLer.length === 0) return
    setSpinning(true)
    const pick = queroLer[Math.floor(Math.random() * queroLer.length)]
    const idx = queroLer.indexOf(pick)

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
      const bookIdxInMiddle = middleCopy * queroLer.length + idx
      const targetX = targetFor(bookIdxInMiddle)

      const bookPositions: number[] = []
      for (let i = 0; i < queroLer.length; i++) {
        bookPositions.push(targetFor(middleCopy * queroLer.length + i))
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
    setBooks(prev=>[...prev,{id:String(Date.now()), title:form.title, author:form.author, genre:form.genre, pages:Number(form.pages)||0, rating:Number(form.rating)||0, cover:form.cover, label:form.label, relendo:Number(form.relendo)||0, color:'#8b5a3c', createdAt:Date.now(), lidoEm2027:Boolean(form.lidoEm2027)}])
    setShowForm(false)
    setForm({title:'',author:'',pages:'',genre:'Clássicos',rating:'',cover:'',label:'Quero ler',relendo:0,lidoEm2027:false})
    setFormAba('manual')
    setBusca('')
    setResultados([])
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

  const sortBooks = (list: Book[], mode: string) => {
    const copy = [...list]
    switch (mode) {
      case 'az': copy.sort((a,b)=>a.title.localeCompare(b.title,'pt-BR')); break
      case 'za': copy.sort((a,b)=>b.title.localeCompare(a.title,'pt-BR')); break
      case 'recentes': copy.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)); break
      case 'antigos': copy.sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)); break
      case 'favoritos': copy.sort((a,b)=>b.rating-a.rating || a.title.localeCompare(b.title,'pt-BR')); break
      default: copy.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))
    }
    return copy
  }

  const buscarNaPesquisa = async (q: string) => {
    if (!q.trim()) return
    setBuscando(true)
    setResultados([])
    try {
      const tmdbKey = (import.meta.env as any).VITE_TMDB_API_KEY
      if (tmdbKey) {
        const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${tmdbKey}&query=${encodeURIComponent(q)}&language=pt-BR`)
        const data = await res.json()
        setResultados((data.results || []).slice(0,8).map((m:any)=>({
          id:`tmdb-${m.id}`,
          title: m.title || m.original_title || '',
          author: 'Filme / série',
          pages: 0,
          genre: m.genres?.[0]?.name || 'Outros',
          cover: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : ''
        })))
      } else {
        const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=8&fields=title,author_name,first_publish_year,cover_i,number_of_pages_median,subject`
        const res = await fetch(url)
        const data = await res.json()
        const docs = data.docs || []
        setResultados(docs.slice(0,8).map((d:any)=>{
          const subject = d.subject?.[0] || ''
          return {
            id:`ol-${d.key}`,
            title: d.title || '',
            author: d.author_name?.[0] || 'Autor desconhecido',
            pages: d.number_of_pages_median || 0,
            genre: GENRES.includes(subject) ? subject : 'Outros',
            cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : ''
          }
        }))
      }
    } catch {
      setResultados([])
    } finally {
      setBuscando(false)
    }
  }

  const usarResultado = (r: any) => {
    setForm({
      title: r.title || '',
      author: r.author || '',
      pages: r.pages ? String(r.pages) : '',
      genre: r.genre || 'Outros',
      rating: '',
      cover: r.cover || '',
      label: form.label,
      relendo: 0,
      lidoEm2027: false
    })
    setFormAba('manual')
    setResultados([])
  }

  const setRelendoForm = (delta:number) => setForm(f=>({...f, relendo: Math.max(0,(Number(f.relendo)||0)+delta)}))
  const setRelendoEdit = (delta:number) => setEditBook(b=> b ? {...b, relendo: Math.max(0,(Number(b.relendo)||0)+delta)} : b)

  const toggleLista = (id:string) => {
    if (listaAtiva === id) { setListaAtiva(null); setListaBusca('') }
    else { setListaAtiva(id); setListaBusca('') }
  }

  const trocarFotoPerfil = () => {
    if (!novaFotoPerfil) return
    setPerfil((prev: any) => prev ? { ...prev, foto: novaFotoPerfil } : null)
    setNovaFotoPerfil(null)
  }

  const salvarDia = () => {
    if (!diaEdicao) return
    const pages = Number(diaEdicao.pages)
    const livros = Number(diaEdicao.livros)
    if (isNaN(pages) || isNaN(livros)) return
    setDiary(prev => ({ ...prev, [diaEdicao.date]: { pages: Math.max(0, pages), livros: Math.max(0, livros) } }))
    setDiaEdicao(null)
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

        <div className="label-sections">
          {LABELS.map(label => {
            const group = filteredBooks.filter(b=>b.label===label)
            if (group.length === 0) return null
            return (
              <section className="label-group" key={label}>
                <div className="label-group-head">
                  <h3>{label}</h3>
                  <span>{group.length} livro(s)</span>
                </div>
                <div className="carousel">
                  {group.map(b=>(
                    <div key={b.id} className="cover-item" onClick={()=>setSelected(b)}>
                      {b.cover ? <img src={b.cover} alt={b.title}/> : <div className="ph">Sem capa</div>}
                    </div>
                  ))}
                </div>
              </section>
            )
          })}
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

      {editingPerfil && (
        <div className="modal-backdrop" onClick={()=>setEditingPerfil(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="close" onClick={()=>setEditingPerfil(false)}>×</button>
            <h2>Editar Perfil</h2>
            <div className="perfil-form">
              <div className="perfil-campo">
                <label>Nome</label>
                <input value={perfilForm.nome} onChange={e=>setPerfilForm({...perfilForm,nome:e.target.value})}/>
              </div>
              <div className="perfil-campo">
                <label>Apelido</label>
                <input value={perfilForm.apelido} onChange={e=>setPerfilForm({...perfilForm,apelido:e.target.value})}/>
              </div>
              <div className="perfil-campo">
                <label>Idade</label>
                <input type="number" value={perfilForm.idade} onChange={e=>setPerfilForm({...perfilForm,idade:e.target.value})}/>
              </div>
              <div className="perfil-campo">
                <label>Cidade</label>
                <input value={perfilForm.cidade} onChange={e=>setPerfilForm({...perfilForm,cidade:e.target.value})}/>
              </div>
              <div className="perfil-campo">
                <label>Gênero favorito</label>
                <input value={perfilForm.generoFavorito} onChange={e=>setPerfilForm({...perfilForm,generoFavorito:e.target.value})}/>
              </div>
              <div className="perfil-campo">
                <label>Livro favorito</label>
                <input value={perfilForm.livroFavorito} onChange={e=>setPerfilForm({...perfilForm,livroFavorito:e.target.value})}/>
              </div>
              <div className="perfil-campo">
                <label>Citação favorita</label>
                <input value={perfilForm.citacao} onChange={e=>setPerfilForm({...perfilForm,citacao:e.target.value})}/>
              </div>
              <div className="perfil-campo perfil-campo-full">
                <label>Sobre mim</label>
                <textarea value={perfilForm.bio} onChange={e=>setPerfilForm({...perfilForm,bio:e.target.value})} rows={3}/>
              </div>
              <div className="perfil-campo perfil-campo-full">
                <label>Foto de perfil</label>
                <input type="file" accept="image/*" onChange={e=>{
                  const file = e.target.files?.[0]
                  if (!file) return
                  lerFoto(file).then(data=>setPerfilForm({...perfilForm, foto:data})).catch(()=>{})
                }}/>
                {perfilForm.foto && <img className="perfil-foto-preview" src={perfilForm.foto} alt="Prévia da foto"/>}
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn" onClick={()=>{
                setPerfil({
                  nome: perfilForm.nome,
                  apelido: perfilForm.apelido,
                  idade: perfilForm.idade,
                  cidade: perfilForm.cidade,
                  generoFavorito: perfilForm.generoFavorito,
                  livroFavorito: perfilForm.livroFavorito,
                  citacao: perfilForm.citacao,
                  bio: perfilForm.bio,
                  foto: perfilForm.foto
                })
                setEditingPerfil(false)
              }}>Salvar</button>
              <button className="btn-outline" onClick={()=>setEditingPerfil(false)}>Cancelar</button>
            </div>
          </div>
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

      {diaEdicao && (
        <div className="modal-backdrop" onClick={()=>setDiaEdicao(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="close" onClick={()=>setDiaEdicao(null)}>×</button>
            <h2>Registrar dia</h2>
            <p className="muted">{diaEdicao.date}</p>
            <label>Páginas lidas</label>
            <input type="number" min="0" value={diaEdicao.pages} onChange={e=>setDiaEdicao({...diaEdicao, pages:e.target.value})}/>
            <label>Livros lidos</label>
            <input type="number" min="0" value={diaEdicao.livros} onChange={e=>setDiaEdicao({...diaEdicao, livros:e.target.value})}/>
            <div className="modal-actions">
              <button className="btn" onClick={salvarDia}>Salvar</button>
              <button className="btn-outline" onClick={()=>setDiaEdicao(null)}>Cancelar</button>
            </div>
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
          <h2>Resenhas</h2>
          <div className="sort-bar">
            <span>Ordenar</span>
            <select value={sortMode} onChange={e=>setSortMode(e.target.value)}>
              <option value="recentes">Mais recentes</option>
              <option value="antigos">Mais antigos</option>
              <option value="az">A-Z</option>
              <option value="za">Z-A</option>
              <option value="favoritos">Favoritos</option>
            </select>
          </div>
          {sortBooks(books, sortMode).map(b=>(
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
          {books.length===0 && <p className="muted">Nenhum livro para resenhar ainda.</p>}
        </div>
      )}

      {view==='Roleta' && (
        <div className="roleta">
          <h2>Qual será minha próxima leitura?</h2>
            <div className="roleta-frame" ref={frameRef}>
              <div className="roleta-selector"></div>
              <div className="roleta-track" ref={trackRef} style={{transform:`translateX(${spinX}px)`, transition: spinTransition}}>
              {Array.from({length:COPIES}).flatMap((_,copy)=>queroLer.map((b,i)=>(
                <div key={`${copy}-${i}`} className="roleta-item">
                  {b.cover ? <img src={b.cover} alt={b.title} className="roleta-cover"/> : <div className="roleta-cover ph">Sem capa</div>}
                  <span className="roleta-title" title={b.title}>{b.title}</span>
                </div>
              )))}
            </div>
          </div>
          {!spinning && !spinResult && (
            <button className="btn" onClick={spin} disabled={spinning || queroLer.length===0}>Sortear livro</button>
          )}
          {queroLer.length===0 && !spinning && !spinResult && (
            <p className="muted">Marque algum livro como “Quero ler” para poder sortear.</p>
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
            <div className="form-tabs">
              <button className={formAba==='pesquisar'?'active':''} onClick={()=>setFormAba('pesquisar')}>Pesquisar</button>
              <button className={formAba==='manual'?'active':''} onClick={()=>setFormAba('manual')}>Manual</button>
            </div>
            {formAba==='pesquisar' ? (
              <>
                <div className="search-row">
                  <input placeholder="Buscar livros..." value={busca} onChange={e=>setBusca(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') buscarNaPesquisa(busca) }}/>
                  <button className="btn" onClick={()=>buscarNaPesquisa(busca)} disabled={buscando}>{buscando?'Buscando...':'Buscar'}</button>
                </div>
                <div className="search-results">
                  {resultados.map(r=>(
                    <div key={r.id} className="search-result">
                      {r.cover ? <img src={r.cover} alt={r.title}/> : <div className="ph">Sem capa</div>}
                      <div className="search-result-info">
                        <strong>{r.title}</strong>
                        <span>{r.author}</span>
                        {r.pages ? <span>{r.pages} páginas</span> : null}
                      </div>
                      <button className="btn-adicionar" onClick={()=>usarResultado(r)}>Usar</button>
                    </div>
                  ))}
                  {resultados.length===0 && !buscando && <p className="muted">Busque por um título para preencher os dados.</p>}
                </div>
              </>
            ) : (
              <>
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
                <div className="campo-contador">
                  <label>Relendo (vezes)</label>
                  <div className="contador">
                    <button type="button" onClick={()=>setRelendoForm(-1)}>−</button>
                    <span>{Number(form.relendo)||0}</span>
                    <button type="button" onClick={()=>setRelendoForm(1)}>+</button>
                  </div>
                </div>
                <label className="campo-checkbox">
                  <input type="checkbox" checked={Boolean(form.lidoEm2027)} onChange={e=>setForm({...form,lidoEm2027:e.target.checked})}/>
                  Lido em 2027
                </label>
                <button className="btn" onClick={handleSaveBook}>Salvar</button>
              </>
            )}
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
            <div className="campo-contador">
              <label>Relendo (vezes)</label>
              <div className="contador">
                <button type="button" onClick={()=>setRelendoEdit(-1)}>−</button>
                <span>{Number(editBook.relendo)||0}</span>
                <button type="button" onClick={()=>setRelendoEdit(1)}>+</button>
              </div>
            </div>
            <label className="campo-checkbox">
              <input type="checkbox" checked={Boolean(editBook.lidoEm2027)} onChange={e=>setEditBook({...editBook,lidoEm2027:e.target.checked})}/>
              Lido em 2027
            </label>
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
          <div className="sort-bar">
            <span>Ordenar</span>
            <select value={sortMode} onChange={e=>setSortMode(e.target.value)}>
              <option value="recentes">Mais recentes</option>
              <option value="antigos">Mais antigos</option>
              <option value="az">A-Z</option>
              <option value="za">Z-A</option>
              <option value="favoritos">Favoritos</option>
            </select>
          </div>
          {sortBooks(books.filter(b=>b.cover), sortMode).map(b=>(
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
          <div className="sort-bar">
            <span>Ordenar</span>
            <select value={sortMode} onChange={e=>setSortMode(e.target.value)}>
              <option value="recentes">Mais recentes</option>
              <option value="antigos">Mais antigos</option>
              <option value="az">A-Z</option>
              <option value="za">Z-A</option>
              <option value="favoritos">Favoritos</option>
            </select>
          </div>
          <div className="fav-grid">
            {sortBooks(books.filter(b=>b.rating===5), sortMode).slice(0,4).map(b=>(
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
            const livrosBusca = livrosNaoNaLista.filter(b=>b.title.toLowerCase().includes(listaBusca.trim().toLowerCase()))
            const aberta = listaAtiva===l.id
            return (
              <div key={l.id} className="lista-card">
                <div className="lista-header">
                  <h3>{l.nome}</h3>
                  <button className="btn-toggle" onClick={()=>toggleLista(l.id)}>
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
                    <input
                      className="lista-busca"
                      placeholder="Buscar livro por título..."
                      value={listaBusca}
                      onChange={e=>setListaBusca(e.target.value)}
                    />
                    {livrosBusca.length===0 ? (
                      <p className="muted">
                        {listaBusca.trim() ? 'Nenhum livro encontrado.' : 'Todos os livros já estão nesta lista.'}
                      </p>
                    ) : (
                      <div className="lista-add-grid">
                        {livrosBusca.map(b=>(
                          <div key={b.id} className="lista-add-item">
                            {b.cover ? <img src={b.cover} alt={b.title} className="lista-add-cover"/> : <div className="lista-add-cover ph">Sem capa</div>}
                            <span className="lista-add-title">{b.title}</span>
                            <button className="btn-adicionar" onClick={()=>adicionarLivroLista(l.id,b.id)} title="Adicionar">+</button>
                          </div>
                        ))}
                      </div>
                    )}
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
          <p className="muted">Clique em um dia para registrar páginas e livros lidos.</p>
          <div className="diario-resumo">
            <div className="diario-resumo-item">
              <span className="num">{totalLivrosAno}</span>
              <span className="lbl">livros lidos no ano</span>
            </div>
            <div className="diario-resumo-item">
              <span className="num">{totalPaginasAno}</span>
              <span className="lbl">páginas lidas no ano</span>
            </div>
          </div>
          <div className="diario-estatisticas">
            <div className="diario-estat-item">
              <span className="num">{diasLidosAno}</span>
              <span className="lbl">dias lidos</span>
            </div>
            <div className="diario-estat-item">
              <span className="num">{diasNaoLidosAno}</span>
              <span className="lbl">dias não lidos</span>
            </div>
            <div className="diario-estat-item">
              <span className="num">{maiorSequencia}</span>
              <span className="lbl">dias consecutivos</span>
            </div>
            <div className="diario-estat-item">
              <span className="num">{mesMais}</span>
              <span className="lbl">mês mais assistido</span>
            </div>
            <div className="diario-estat-item">
              <span className="num">{mesMenos}</span>
              <span className="lbl">mês menos assistido</span>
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
                      const d = diary[date]
                      const diaObj = new Date(date)
                      const hoje = new Date()
                      hoje.setHours(0,0,0,0)
                      const passou = diaObj < hoje
                      let classe = 'day '
                      if(d==null) {
                        classe += passou ? 'missed' : 'read'
                      } else if(d.pages<20) {
                        classe += 'yellow'
                      } else if(d.pages<=50) {
                        classe += 'green'
                      } else {
                        classe += 'pink'
                      }
                      return (
                        <button key={date} className={classe} onClick={()=>setDiaEdicao({ date, pages: String(d?.pages || ''), livros: String(d?.livros || '') })}>
                          <span className="dn">{i+1}</span>
                          {d ? <span className="pn">{d.pages}</span> : null}
                          {d?.livros ? <span className="pl">{d.livros} livro(s)</span> : null}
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
              <div className="profile-avatar" style={{position:'relative'}}>
                <img src={perfil?.foto || 'https://i.pravatar.cc/300?img=11'} alt={perfil?.nome||'Yasmin Rolim Duarte'}/>
                <label className="btn-trocar-foto" style={{display:'inline-flex'}}>
                  <input type="file" accept="image/*" style={{display:'none'}} onChange={e=>{
                    const file = e.target.files?.[0]
                    if (!file) return
                    lerFoto(file).then(data=>setNovaFotoPerfil(data)).catch(()=>{})
                  }}/>
                  <span>📷</span>
                </label>
                {novaFotoPerfil && <button className="btn" onClick={trocarFotoPerfil} style={{marginTop:'0.5rem',width:'100%',fontSize:'0.75rem',padding:'0.4rem'}}>Aplicar foto</button>}
              </div>
              <div className="profile-name-group">
                <h2 className="profile-name">{perfil?.nome||'Yasmin Rolim Duarte'}</h2>
                <p className="profile-apelido">« {perfil?.apelido||'Yas'} »</p>
              </div>
              <button className="btn-editar-perfil" onClick={()=>{
                setPerfilForm({
                  nome: perfil?.nome||'',
                  apelido: perfil?.apelido||'',
                  idade: perfil?.idade||'',
                  cidade: perfil?.cidade||'',
                  generoFavorito: perfil?.generoFavorito||'',
                  livroFavorito: perfil?.livroFavorito||'',
                  citacao: perfil?.citacao||'',
                  bio: perfil?.bio||'',
                  foto: perfil?.foto||''
                })
                setEditingPerfil(true)
              }}>✎ Editar</button>
            </div>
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
                <img className="profile-fav-cover" src="https://covers.openlibrary.org/b/id/8231856-L.jpg" alt="Dom Casmurro"/>
                <div className="profile-fav-info">
                  <span className="profile-fav-title">{perfil?.livroFavorito||'Dom Casmurro'}</span>
                  <span className="profile-fav-author">{perfil?.generoFavorito?`— ${perfil.generoFavorito}`:'— Machado de Assis'}</span>
                </div>
              </div>
            </div>
            <div className="profile-quote">
              <span className="profile-item-label">Citação favorita</span>
              <p className="profile-quote-text">"{perfil?.citacao||'Os sonhos são a literatura do sono.'}" — {perfil?.nome||'Machado de Assis'}</p>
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
            <div className="profile-placar">
              <span className="profile-item-label">Placar 2027</span>
              <div className="placar-grid">
                <div className="placar-item">
                  <span className="placar-num">{books.filter(b=>b.label==='Lido').length}</span>
                  <span className="placar-lbl">livros lidos</span>
                </div>
                <div className="placar-item">
                  <span className="placar-num">{books.filter(b=>b.lidoEm2027===true).length}</span>
                  <span className="placar-lbl">lidos em 2027</span>
                </div>
                <div className="placar-item">
                  <span className="placar-num">{totalLivrosAno}</span>
                  <span className="placar-lbl">registrados no diário</span>
                </div>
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
