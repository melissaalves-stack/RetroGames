import { useState } from 'react'

function FiltrosCatalogo({ filtro, plataformas, generos, condicoes, colecao, aoFiltrar }) {
  // O texto da busca só é aplicado ao enviar o formulário, para não
  // chamar a API a cada tecla digitada.
  const [textoBusca, setTextoBusca] = useState(filtro.busca)

  const [precoMaximo, definirPrecoMaximo] = useState(filtro.precoMaximo)
  const temFiltro = filtro.busca || filtro.idPlataforma || filtro.idGenero || filtro.idCondicaoJogo || filtro.precoMaximo

  function enviarBusca(evento) {
    evento.preventDefault()
    aoFiltrar({ busca: textoBusca.trim(), precoMaximo })
  }

  function limpar() {
    setTextoBusca('')
    definirPrecoMaximo('')
    aoFiltrar({ busca: '', idPlataforma: '', idGenero: '', idCondicaoJogo: '', precoMaximo: '' })
  }

  return (
    <form className={`filtros ${colecao ? "filtros-colecao" : ""}`} onSubmit={enviarBusca} data-dev="filtros">
      <div>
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

      <div>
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

      {!colecao && <div>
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
      </div>}

      <div>
        <label htmlFor="condicao" className="form-label">Condição</label>
        <select id="condicao" className="form-select" value={filtro.idCondicaoJogo}
          onChange={(evento) => aoFiltrar({ idCondicaoJogo: evento.target.value })}>
          <option value="">Todas</option>
          {condicoes.map((condicao) => <option key={condicao.id} value={condicao.id}>{condicao.descricao}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="preco-maximo" className="form-label">Preço máximo (R$)</label>
        <input id="preco-maximo" className="form-control" type="number" min="0" step="0.01"
          placeholder="Sem limite" value={precoMaximo} onChange={(evento) => definirPrecoMaximo(evento.target.value)} />
      </div>

      <div>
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
