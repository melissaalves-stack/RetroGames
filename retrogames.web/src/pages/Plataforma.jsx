import { useEffect, useState } from 'react'
import { errosDosCampos } from '../services/api'
import { listarPlataformas, plataformaApi } from '../services/catalogoService'

const vazio = { nome: '', fabricante: '', anoLancamento: '' }

export default function Plataforma() {
  const [plataformas, definirPlataformas] = useState([])
  const [formulario, definirFormulario] = useState(vazio)
  const [erro, definirErro] = useState('')
  const [campos, definirCampos] = useState({})
  const [ocupado, definirOcupado] = useState(false)

  useEffect(() => {
    listarPlataformas().then(definirPlataformas, (falha) => definirErro(falha.message))
  }, [])

  async function salvar(evento) {
    evento.preventDefault()
    definirOcupado(true)
    definirErro('')
    definirCampos({})
    try {
      const { id, nome, fabricante, anoLancamento } = formulario
      await plataformaApi.salvar({ nome, fabricante, anoLancamento: Number(anoLancamento) }, id)
      definirFormulario(vazio)
      definirPlataformas(await listarPlataformas())
    } catch (falha) {
      definirErro(falha.message)
      definirCampos(errosDosCampos(falha))
    } finally {
      definirOcupado(false)
    }
  }

  async function excluir(plataforma) {
    if (!window.confirm(`Excluir “${plataforma.nome}”?`)) return
    definirOcupado(true)
    definirErro('')
    definirCampos({})
    try {
      await plataformaApi.excluir(plataforma.id)
      if (formulario.id === plataforma.id) definirFormulario(vazio)
      definirPlataformas(await listarPlataformas())
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirOcupado(false)
    }
  }

  return (
    <>
      <h1>Plataformas</h1>
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      <form className="painel-formulario mb-4" onSubmit={salvar}>
        <h2>{formulario.id ? 'Editar plataforma' : 'Nova plataforma'}</h2>
        {[['nome', 'Nome'], ['fabricante', 'Fabricante'], ['anoLancamento', 'Ano de lançamento']].map(([campo, rotulo]) => (
          <label className="form-label" key={campo}>{rotulo}
            <input className="form-control" type={campo === 'anoLancamento' ? 'number' : 'text'} required
              value={formulario[campo]} onChange={(evento) => definirFormulario({ ...formulario, [campo]: evento.target.value })} />
            {campos[campo] && <span className="text-danger d-block">{campos[campo].join(' ')}</span>}
          </label>
        ))}
        <div className="d-flex gap-2">
          <button className="btn btn-primario" disabled={ocupado}>Salvar</button>
          {formulario.id && <button type="button" className="btn btn-outline-dark" onClick={() => definirFormulario(vazio)}>Cancelar</button>}
        </div>
      </form>
      <div className="table-responsive">
        <table className="table">
          <thead><tr><th>Plataforma</th><th>Fabricante</th><th>Ano</th><th>Ações</th></tr></thead>
          <tbody>{plataformas.map((plataforma) => (
            <tr key={plataforma.id}>
              <td>{plataforma.nome}</td><td>{plataforma.fabricante}</td><td>{plataforma.anoLancamento}</td>
              <td className="d-flex flex-wrap gap-2">
                <button className="btn btn-outline-dark" disabled={ocupado} onClick={() => definirFormulario(plataforma)}>Editar</button>
                <button className="btn btn-outline-danger" disabled={ocupado} onClick={() => excluir(plataforma)}>Excluir</button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  )
}
