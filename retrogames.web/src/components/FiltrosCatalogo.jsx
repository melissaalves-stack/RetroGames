import { useState } from 'react'

function FiltrosCatalogo({ filtro, plataformas, generos, aoFiltrar }) {
  // O texto da busca só é aplicado ao enviar o formulário, para não
  // chamar a API a cada tecla digitada.
  const [textoBusca, setTextoBusca] = useState(filtro.busca)

  const temFiltro = filtro.busca || filtro.idPlataforma || filtro.idGenero

  function enviarBusca(evento) {
    evento.preventDefault()
    aoFiltrar({ busca: textoBusca.trim() })
  }

  function limpar() {
    setTextoBusca('')
    aoFiltrar({ busca: '', idPlataforma: '', idGenero: '' })
  }

  return (
    <form className="filtros row g-3 align-items-end" onSubmit={enviarBusca}>
      <div className="col-12 col-lg-5">
        <label htmlFor="busca" className="form-label">Buscar</label>
        <div className="input-group">
          <input
            id="busca"
            type="search"
            className="form-control"
            placeholder="Nome do jogo"
            value={textoBusca}
            onChange={(e) => setTextoBusca(e.target.value)}
          />
          <button type="submit" className="btn btn-primario">Buscar</button>
        </div>
      </div>

      <div className="col-6 col-lg-3">
        <label htmlFor="plataforma" className="form-label">Plataforma</label>
        <select
          id="plataforma"
          className="form-select"
          value={filtro.idPlataforma}
          onChange={(e) => aoFiltrar({ idPlataforma: e.target.value })}
        >
          <option value="">Todas</option>
          {plataformas.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </div>

      <div className="col-6 col-lg-3">
        <label htmlFor="genero" className="form-label">Gênero</label>
        <select
          id="genero"
          className="form-select"
          value={filtro.idGenero}
          onChange={(e) => aoFiltrar({ idGenero: e.target.value })}
        >
          <option value="">Todos</option>
          {generos.map((g) => (
            <option key={g.id} value={g.id}>{g.nome}</option>
          ))}
        </select>
      </div>

      <div className="col-12 col-lg-1">
        <button
          type="button"
          className="btn btn-contorno w-100"
          onClick={limpar}
          disabled={!temFiltro}
          title="Limpar filtros"
        >
          Limpar
        </button>
      </div>
    </form>
  )
}

export default FiltrosCatalogo
