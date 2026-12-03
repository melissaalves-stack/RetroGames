import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import ModoDev from './components/ModoDev'
import BarraNavegacao from './components/BarraNavegacao'
import Catalogo from './pages/Catalogo'
import DetalheJogo from './pages/DetalheJogo'
import Login from './pages/Login'
import Quiz from './pages/Quiz'
import Comparar from './pages/Comparar'
import { Cadastro, Carrinho, DetalhePedido, Pedidos } from './pages/Compras'
import Jogos from './pages/Jogos'
import Generos from './pages/Generos'
import Plataforma from './pages/Plataforma'
import FormularioJogo from './pages/FormularioJogo'
import { autenticacaoApi } from './services/catalogoService'

function Sessao({ usuario, administrador = false }) {
  const local = useLocation()
  if (usuario === undefined) return <p role="status" className="container py-4">Verificando sessão…</p>
  if (!usuario) return <Navigate to={`/login?voltarPara=${encodeURIComponent(local.pathname + local.search)}`} replace />
  if (administrador && !usuario.ehAdministrador) return <Navigate to="/" replace />

  return (
    <main className={`administracao balcao-locadora ${administrador ? "gestao-locadora" : "pedidos-locadora"}`} data-dev={administrador ? "administracao" : "pedido"}>
      <div className="bilhete-locadora">
      {administrador && <nav className="d-flex gap-3 mb-4" aria-label="Administração">
        <Link to="/admin/jogos">Jogos</Link>
        <Link to="/admin/plataformas">Plataformas</Link>
        <Link to="/admin/generos">Gêneros</Link>
        <Link to="/admin/pedidos">Pedidos</Link>
      </nav>}
      <Outlet />
      </div>
    </main>
  )
}

export default function App() {
  const [usuario, definirUsuario] = useState()
  const [modoDev, definirModoDev] = useState(false)
  const [erro, definirErro] = useState('')
  const [itens, definirItens] = useState([])
  const [comparacao, definirComparacao] = useState([null, null])
  const { pathname, hash } = useLocation()

  useEffect(() => {
    let ativo = true
    const expirar = () => { if (ativo) definirUsuario(null) }
    window.addEventListener('sessao:expirada', expirar)
    autenticacaoApi.eu().then((sessao) => { if (ativo) definirUsuario(sessao) }, expirar)
    return () => {
      ativo = false
      window.removeEventListener('sessao:expirada', expirar)
    }
  }, [])

  useEffect(() => {
    if (hash === '#catalogo') document.getElementById('catalogo')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  async function sair() {
    definirErro('')
    try {
      await autenticacaoApi.sair()
      definirUsuario(null)
    } catch (falha) {
      definirErro(falha.message)
    }
  }

  function adicionar(jogo) {
    definirItens((atuais) => {
      const item = atuais.find((entrada) => entrada.id === jogo.id)
      const quantidade = Math.min(jogo.estoque, (item?.quantidade ?? 0) + 1)
      const dados = { id: jogo.id, nome: jogo.nome, preco: jogo.preco, estoque: jogo.estoque, quantidade }
      return item ? atuais.map((entrada) => entrada.id === jogo.id ? dados : entrada) : [...atuais, dados]
    })
  }

  function alternarComparacao(id) {
    definirComparacao((atuais) => {
      if (atuais.includes(id)) return atuais.map((item) => item === id ? null : item)
      const vaga = atuais.indexOf(null)
      return vaga === -1 ? [atuais[1], id] : atuais.map((item, indice) => indice === vaga ? id : item)
    })
  }

  function ajustar(id, quantidade) {
    definirItens((atuais) => quantidade
      ? atuais.map((item) => item.id === id ? { ...item, quantidade } : item)
      : atuais.filter((item) => item.id !== id))
  }

  return (
    <>
      <BarraNavegacao comparados={comparacao.filter(Boolean).length} usuario={usuario} sair={sair} quantidade={itens.reduce((total, item) => total + item.quantidade, 0)} />
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      <Routes>
        <Route path="/" element={<Login usuario={usuario} definirUsuario={definirUsuario} />} />
        <Route path="/login" element={<Login usuario={usuario} definirUsuario={definirUsuario} />} />
        <Route path="/catalogo" element={<Catalogo comparacao={comparacao} alternarComparacao={alternarComparacao} />} />
        <Route path="/jogos/:id" element={<DetalheJogo adicionar={adicionar} comparacao={comparacao} alternarComparacao={alternarComparacao} />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/comparar" element={<Comparar ids={comparacao} definirIds={definirComparacao} adicionar={adicionar} />} />
        <Route path="/cadastrar" element={<Cadastro />} />
        <Route path="/carrinho" element={<Carrinho itens={itens} ajustar={ajustar} limpar={() => definirItens([])} usuario={usuario} />} />
        <Route element={<Sessao usuario={usuario} />}>
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/pedidos/:id" element={<DetalhePedido />} />
        </Route>
        <Route element={<Sessao usuario={usuario} administrador />}>
          <Route path="/admin/pedidos" element={<Pedidos administracao />} />
          <Route path="/admin/jogos" element={<Jogos />} />
          <Route path="/admin/jogos/novo" element={<FormularioJogo key="novo" />} />
          <Route path="/admin/jogos/:id/editar" element={<FormularioJogo />} />
          <Route path="/admin/plataformas" element={<Plataforma />} />
          <Route path="/admin/generos" element={<Generos />} />
        </Route>
        <Route path="*" element={<main className="container py-5"><h1>Página não encontrada</h1><Link to="/catalogo">Voltar ao catálogo</Link></main>} />
      </Routes>
      <footer className="rodape">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>© {new Date().getFullYear()} RetroGames</span>
          <button type="button" className="btn btn-sm btn-outline-light" aria-pressed={modoDev}
            onClick={() => definirModoDev(!modoDev)}>Modo Dev</button>
        </div>
      </footer>
      {modoDev && <ModoDev fechar={() => definirModoDev(false)} />}
    </>
  )
}
