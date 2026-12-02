import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { errosDosCampos } from '../services/api'
import { buscarJogo, jogoApi, listarCondicoes, listarGeneros, listarPlataformas } from '../services/catalogoService'

export default function FormularioJogo() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [dados, definirDados] = useState(null)
  const [erro, definirErro] = useState('')
  const [campos, definirCampos] = useState({})
  const [enviando, definirEnviando] = useState(false)

  useEffect(() => {
    let ativo = true
    Promise.all([listarPlataformas(), listarCondicoes(), listarGeneros(), id && buscarJogo(id)])
      .then(([plataformas, condicoes, generos, jogo]) => ativo && definirDados({ id, plataformas, condicoes, generos, jogo }))
      .catch((falha) => ativo && definirErro(falha.message))
    return () => { ativo = false }
  }, [id])

  async function salvar(evento) {
    evento.preventDefault()
    const formulario = new FormData(evento.currentTarget)
    const entrada = Object.fromEntries(formulario)
    for (const campo of ['anoLancamento', 'preco', 'estoque', 'idPlataforma', 'idCondicaoJogo']) {
      entrada[campo] = Number(entrada[campo])
    }
    entrada.idsGeneros = formulario.getAll('idsGeneros').map(Number)
    definirEnviando(true)
    definirCampos({})
    definirErro('')
    try {
      await jogoApi.salvar(entrada, id)
      navegar('/admin/jogos')
    } catch (falha) {
      definirErro(falha.message)
      definirCampos(errosDosCampos(falha))
    } finally {
      definirEnviando(false)
    }
  }

  if (!dados || dados.id !== id) return <p role={erro ? 'alert' : 'status'}>{erro || 'Carregando…'}</p>

  const { jogo, plataformas, condicoes, generos } = dados
  return (
    <form className="painel-formulario" key={id} onSubmit={salvar}>
      <h1>{id ? 'Editar jogo' : 'Novo jogo'}</h1>
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      {[
        ['nome', 'Nome', 'text'], ['anoLancamento', 'Ano de lançamento', 'number'],
        ['preco', 'Preço', 'number'], ['estoque', 'Estoque', 'number'],
      ].map(([campo, rotulo, tipo]) => (
        <label className="form-label" key={campo}>{rotulo}
          <input className="form-control" name={campo} type={tipo} step={campo === 'preco' ? '0.01' : undefined}
            defaultValue={jogo?.[campo]} required />
          {campos[campo] && <span className="text-danger d-block">{campos[campo].join(' ')}</span>}
        </label>
      ))}
      <label className="form-label">Descrição
        <textarea className="form-control" name="descricao" maxLength={1000} defaultValue={jogo?.descricao} />
      </label>
      {[['idPlataforma', 'Plataforma', plataformas], ['idCondicaoJogo', 'Condição', condicoes]].map(([campo, rotulo, opcoes]) => (
        <label className="form-label" key={campo}>{rotulo}
          <select className="form-select" required name={campo} defaultValue={jogo?.[campo] ?? ''}>
            <option value="">Selecione</option>
            {opcoes.map((opcao) => <option key={opcao.id} value={opcao.id}>{opcao.nome ?? opcao.descricao}</option>)}
          </select>
          {campos[campo] && <span className="text-danger d-block">{campos[campo].join(' ')}</span>}
        </label>
      ))}
      <fieldset className="mb-3">
        <legend>Gêneros</legend>
        <div className="d-flex flex-wrap gap-3">
          {generos.map((genero) => (
            <label key={genero.id}>
              <input className="form-check-input me-1" type="checkbox" name="idsGeneros" value={genero.id}
                defaultChecked={jogo?.generos.some((vinculo) => vinculo.id === genero.id)} />
              {genero.nome}
            </label>
          ))}
        </div>
        {campos.idsGeneros && <span className="text-danger d-block">{campos.idsGeneros.join(' ')}</span>}
      </fieldset>
      <div className="d-flex gap-2">
        <button className="btn btn-primario" disabled={enviando}>Salvar</button>
        <Link to="/admin/jogos" className="btn btn-outline-dark">Cancelar</Link>
      </div>
    </form>
  )
}
