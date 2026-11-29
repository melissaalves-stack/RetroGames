function BarraNavegacao() {
  return (
    <nav className="navbar navbar-expand barra-navegacao sticky-top">
      <div className="container">
        <a className="navbar-brand logo" href="#topo">
          <span className="logo-moeda" aria-hidden="true" />
          <span>
            Nostal<span className="text-neon">Bit</span>
          </span>
        </a>
        <ul className="navbar-nav ms-auto gap-3">
          <li className="nav-item">
            <a className="nav-link" href="#catalogo">Catálogo</a>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default BarraNavegacao
