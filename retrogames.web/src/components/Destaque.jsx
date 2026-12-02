function Destaque({ aoVerColecao, colecaoDisponivel }) {
  return (
    <header className="destaque" id="topo">
      <div className="container destaque-grade">
        <div className="destaque-conteudo">
          <p className="destaque-sobretitulo">Locadora de videogames</p>
          <h1 className="destaque-titulo">RetroGames</h1>
          <p className="destaque-texto">Explore jogos clássicos em mídia física e veja cada cartucho ou disco de perto.</p>
          <div className="d-flex flex-wrap gap-3">
            <a href="#catalogo" className="btn btn-primario">Explorar catálogo →</a>
            {colecaoDisponivel && <button className="btn btn-contorno" onClick={aoVerColecao}>Coleção Romário</button>}
          </div>
        </div>
        <div className="destaque-cena">
          <img src="/imagens/fliperama.webp" alt="Um cartucho de tênis coloca uma ficha no fliperama da locadora." />
          <span className="destaque-faixa" aria-hidden="true" />
        </div>
      </div>
    </header>
  )
}

export default Destaque
