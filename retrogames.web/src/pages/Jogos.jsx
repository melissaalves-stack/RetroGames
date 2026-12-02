import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Paginacao from '../components/Paginacao'
import { jogoApi, listarJogos } from '../services/catalogoService'
import { formatarPreco } from '../utils/formatacao'

export default function Jogos() {
  const [busca, definirBusca] = useState('')
  const [pagina, definirPagina] = useState(1)
  const [resultado, definirResultado] = useState(null)
  const [erro, definirErro] = useState('')
  const [revisao, definirRevisao] = useState(0)

  useEffect(() => {
    let ativo = true
    listarJogos({ busca, pagina, tamanhoPagina: 12, incluirInativos: true })
      .then((dados) => ativo && definirResultado(dados))
      .catch((falha) => ativo && definirErro(falha.message))
    return () => { ativo = false }
  }, [busca, pagina, revisao])

  async function desativar(jogo) {
    if (!window.confirm(`Desativar “${jogo.nome}”?`)) return
    definirErro('')
    try {
      await jogoApi.desativar(jogo.id)
      definirRevisao((valor) => valor + 1)
    } catch (falha) {
      definirErro(falha.message)
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center">
        <h1>Jogos</h1>
        <Link className="btn btn-primario" to="novo">Novo jogo</Link>
      </div>
      <label className="form-label">Buscar jogo
        <input className="form-control" value={busca} onChange={(evento) => {
          definirBusca(evento.target.value)
          definirPagina(1)
        }} />
      </label>
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      {!resultado && !erro && <p role="status">Carregando…</p>}
      {resultado && (
        <>
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Jogo</th><th>Plataforma</th><th>Preço</th><th>Situação</th><th>Ações</th></tr></thead>
              <tbody>{resultado.itens.map((jogo) => (
                <tr key={jogo.id}>
                  <td>{jogo.nome}</td><td>{jogo.nomePlataforma}</td><td>{formatarPreco(jogo.preco)}</td>
                  <td>{jogo.ativo ? 'Ativo' : 'Inativo'}</td>
                  <td className="d-flex flex-wrap gap-2">
                    <Link className="btn btn-outline-dark" to={`${jogo.id}/editar`}>Editar</Link>
                    <button className="btn btn-outline-danger" disabled={!jogo.ativo} onClick={() => desativar(jogo)}>Desativar</button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {resultado.itens.length === 0 && <p>Nenhum jogo encontrado.</p>}
          <Paginacao pagina={resultado.pagina} totalPaginas={resultado.totalPaginas} aoMudar={definirPagina} />
        </>
      )}
    </>
  )
}
