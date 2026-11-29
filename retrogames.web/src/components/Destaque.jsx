function Destaque({ aoVerColecao, colecaoDisponivel }) {
  return (
    <header className="destaque" id="topo">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-7 text-center text-lg-start">
            <p className="destaque-sobretitulo">Loja de games retrô · desde 1980</p>
            <h1 className="destaque-titulo">
              Volte <br className="d-none d-sm-block" />
              ao <span className="text-neon">jogo</span>
            </h1>
            <p className="destaque-texto">
              Cartuchos originais de Atari, NES, Master System e muito mais. Testados, limpos e
              prontos para mais uma partida.
            </p>
            <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start">
              <a href="#catalogo" className="btn btn-neon btn-lg">Ver catálogo</a>
              {colecaoDisponivel && (
                <button type="button" className="btn btn-contorno btn-lg" onClick={aoVerColecao}>
                  ★ Coleção Romário
                </button>
              )}
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block">
            <div className="fliperama" aria-hidden="true">
              <div className="fliperama-topo">NOSTALBIT</div>
              <div className="fliperama-tela">
                <span className="fliperama-placar">1UP 000000</span>
                <span className="fliperama-moeda">INSERT COIN</span>
              </div>
              <div className="fliperama-controles">
                <span className="fliperama-alavanca" />
                <span className="fliperama-botao fliperama-botao-a" />
                <span className="fliperama-botao fliperama-botao-b" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Destaque
