import { Link } from 'react-router-dom'

export default function BarraNavegacao({ usuario, sair, quantidade, comparados }) {
  return (
    <nav className="barra-navegacao">
      <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
        <Link className="logo" to="/">RetroGames</Link>
        <div className="d-flex flex-wrap gap-3 align-items-center">
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/catalogo?colecao=romario">Coleção Romário</Link>
          <Link to="/quiz">Quiz</Link>
          <Link to="/comparar">Comparar{comparados > 0 ? ` (${comparados})` : ''}</Link>
          <Link to="/carrinho">Carrinho ({quantidade})</Link>
          {usuario && <Link to="/pedidos">Meus pedidos</Link>}
          {usuario?.ehAdministrador && <Link to="/admin/jogos">Administração</Link>}
          {usuario
            ? <button className="btn btn-contorno" onClick={sair}>Sair</button>
            : <Link className="btn btn-contorno" to="/login">Entrar</Link>}
        </div>
      </div>
    </nav>
  )
}
