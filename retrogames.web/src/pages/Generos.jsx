import { useEffect, useState } from 'react'
import { generoApi, listarGeneros } from '../services/catalogoService'

export default function Generos() {
  const [generos, definirGeneros] = useState([])
  const [editar, definirEditar] = useState(null)
  const [nome, definirNome] = useState('')
  const [erro, definirErro] = useState('')
  const [ocupado, definirOcupado] = useState(false)

  useEffect(() => {
    listarGeneros().then(definirGeneros, (falha) => definirErro(falha.message))
  }, [])

  function preparar(genero = null) {
    definirEditar(genero)
    definirNome(genero?.nome ?? '')
    definirErro('')
  }

  async function executar(operacao) {
    definirErro('')
    definirOcupado(true)
    try {
      await operacao()
      preparar()
      definirGeneros(await listarGeneros())
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirOcupado(false)
    }
  }

  return (
    <>
      <h1>Gêneros</h1>
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      <form className="painel-formulario mb-4" onSubmit={(evento) => {
        evento.preventDefault()
        executar(() => generoApi.salvar({ nome }, editar?.id))
      }}>
        <h2>{editar ? 'Editar gênero' : 'Novo gênero'}</h2>
        <label className="form-label">Nome
          <input className="form-control" value={nome} required maxLength={50} onChange={(evento) => definirNome(evento.target.value)} />
        </label>
        <div className="d-flex gap-2">
          <button className="btn btn-primario" disabled={ocupado}>Salvar</button>
          {editar && <button className="btn btn-outline-dark" type="button" onClick={() => preparar()}>Cancelar</button>}
        </div>
      </form>
      <table className="table">
        <thead><tr><th>Gênero</th><th>Ações</th></tr></thead>
        <tbody>{generos.map((genero) => (
          <tr key={genero.id}>
            <td>{genero.nome}</td>
            <td className="d-flex flex-wrap gap-2">
              <button className="btn btn-outline-dark" disabled={ocupado} onClick={() => preparar(genero)}>Editar</button>
              <button className="btn btn-outline-danger" disabled={ocupado} onClick={() => {
                if (window.confirm(`Excluir “${genero.nome}”?`)) executar(() => generoApi.excluir(genero.id))
              }}>Excluir</button>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </>
  )
}
