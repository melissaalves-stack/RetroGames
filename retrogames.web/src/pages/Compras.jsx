import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { comprasApi } from '../services/catalogoService'
import { formatarPreco } from '../utils/formatacao'

const situacoesCliente = { 1: 'Recebido', 2: 'Em preparação', 3: 'Concluído' }

export function Cadastro() {
  const navegar = useNavigate()
  const [erro, definirErro] = useState('')
  const [enviando, definirEnviando] = useState(false)

  async function cadastrar(evento) {
    evento.preventDefault()
    definirErro('')
    definirEnviando(true)
    try {
      await comprasApi.cadastrar(Object.fromEntries(new FormData(evento.currentTarget)))
      navegar('/login?voltarPara=%2Fcarrinho')
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirEnviando(false)
    }
  }

  return (
    <main className="balcao-locadora cadastro-locadora">
      <form className="bilhete-locadora" data-dev="sessao" onSubmit={cadastrar}>
        <h1>Criar conta</h1>
        {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
        <label className="form-label">Nome<input name="nome" className="form-control" autoComplete="name" required maxLength={100} /></label>
        <label className="form-label">E-mail<input name="email" type="email" className="form-control" autoComplete="email" required maxLength={256} /></label>
        <label className="form-label">Senha<input name="senha" type="password" className="form-control" autoComplete="new-password" required minLength={8} maxLength={256} /></label>
        <button className="btn btn-primario" disabled={enviando}>Criar conta</button>
      </form>
    </main>
  )
}

export function Carrinho({ itens, ajustar, limpar, usuario }) {
  const navegar = useNavigate()
  const [erro, definirErro] = useState('')
  const [enviando, definirEnviando] = useState(false)

  async function finalizar() {
    definirErro('')
    definirEnviando(true)
    try {
      const pedido = await comprasApi.pedir(itens.map(({ id, quantidade }) => ({ idJogo: id, quantidade })))
      limpar()
      navegar(`/pedidos/${pedido.id}`)
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirEnviando(false)
    }
  }

  return (
    <main className="balcao-locadora carrinho-locadora" data-dev="pedido">
      <section className="bilhete-locadora">
      <h1>Carrinho</h1>
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      {!itens.length ? <p>Seu carrinho está vazio. <Link to="/catalogo">Ver catálogo</Link></p> : (
        <>
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Jogo</th><th>Quantidade</th><th>Subtotal</th><th>Ações</th></tr></thead>
              <tbody>{itens.map((item) => (
                <tr key={item.id}>
                  <td><Link to={`/jogos/${item.id}`}>{item.nome}</Link></td>
                  <td>
                    <div className="d-flex gap-2 align-items-center">
                      <button className="btn btn-outline-dark" aria-label={`Diminuir quantidade de ${item.nome}`}
                        disabled={enviando || item.quantidade === 1} onClick={() => ajustar(item.id, item.quantidade - 1)}>−</button>
                      {item.quantidade}
                      <button className="btn btn-outline-dark" aria-label={`Aumentar quantidade de ${item.nome}`}
                        disabled={enviando || item.quantidade >= item.estoque} onClick={() => ajustar(item.id, item.quantidade + 1)}>+</button>
                    </div>
                  </td>
                  <td>{formatarPreco(item.quantidade * item.preco)}</td>
                  <td><button className="btn btn-outline-danger" disabled={enviando} onClick={() => ajustar(item.id, 0)}>Remover</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <p className="preco">Total estimado {formatarPreco(itens.reduce((total, item) => total + item.quantidade * item.preco, 0))}</p>
          {usuario ? <button className="btn btn-primario" disabled={enviando} onClick={finalizar}>Finalizar pedido</button> :
            <Link className="btn btn-primario" to="/login?voltarPara=%2Fcarrinho">Entrar para finalizar</Link>}
        </>
      )}
      </section>
    </main>
  )
}

export function Pedidos({ administracao = false }) {
  const [resultado, definirResultado] = useState(null)
  const [erro, definirErro] = useState('')
  const [ocupado, definirOcupado] = useState(false)

  useEffect(() => {
    let ativo = true
    Promise.all(administracao ? [comprasApi.todos(), comprasApi.situacoes()] : [comprasApi.meus(), []])
      .then(([pedidos, situacoes]) => ativo && definirResultado({ pedidos, situacoes }))
      .catch((falha) => ativo && definirErro(falha.message))
    return () => { ativo = false }
  }, [administracao])

  async function alterar(id, situacao) {
    definirErro('')
    definirOcupado(true)
    try {
      await comprasApi.atualizarSituacao(id, situacao)
      definirResultado((atual) => ({ ...atual, pedidos: atual.pedidos.map((pedido) =>
        pedido.id === id ? { ...pedido, idSituacaoPedido: situacao } : pedido) }))
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirOcupado(false)
    }
  }

  return (
    <section>
      <h1>{administracao ? 'Pedidos' : 'Meus pedidos'}</h1>
      {erro && <p role="alert" className="alert alert-danger">{erro}</p>}
      {!resultado && !erro && <p role="status">Carregando pedidos…</p>}
      {resultado?.pedidos.length === 0 && <p>Nenhum pedido encontrado.</p>}
      {!!resultado?.pedidos.length && (
        <div className="table-responsive">
          <table className="table">
            <thead><tr><th>Pedido</th><th>Data</th><th>Total</th><th>Situação</th></tr></thead>
            <tbody>{resultado.pedidos.map((pedido) => (
              <tr key={pedido.id}>
                <td><Link to={`/pedidos/${pedido.id}`}>#{pedido.id}</Link></td>
                <td>{new Date(pedido.data).toLocaleDateString('pt-BR')}</td>
                <td>{formatarPreco(pedido.total)}</td>
                <td>{administracao ? (
                  <select className="form-select" aria-label={`Situação do pedido ${pedido.id}`}
                    disabled={ocupado} value={pedido.idSituacaoPedido} onChange={(evento) => alterar(pedido.id, Number(evento.target.value))}>
                    {resultado.situacoes.map((situacao) => <option key={situacao.id} value={situacao.id}>{situacao.descricao}</option>)}
                  </select>
                ) : situacoesCliente[pedido.idSituacaoPedido]}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export function DetalhePedido() {
  const { id } = useParams()
  const [resultado, definirResultado] = useState(null)

  useEffect(() => {
    let ativo = true
    comprasApi.buscar(id).then(
      (pedido) => ativo && definirResultado({ id, pedido }),
      (erro) => ativo && definirResultado({ id, erro: erro.message }),
    )
    return () => { ativo = false }
  }, [id])

  if (resultado?.id !== id) return <p role="status">Carregando pedido…</p>
  if (resultado.erro) return <p role="alert" className="alert alert-danger">{resultado.erro}</p>
  const { pedido } = resultado
  return (
    <>
      <Link to="/pedidos">← Meus pedidos</Link>
      <h1>Pedido #{pedido.id}</h1>
      <p>{situacoesCliente[pedido.idSituacaoPedido]} · {new Date(pedido.data).toLocaleDateString('pt-BR')}</p>
      <ul>{pedido.itens.map((item) => (
        <li key={item.idJogo}>{item.quantidade} × <Link to={`/jogos/${item.idJogo}`}>Jogo #{item.idJogo}</Link> · {formatarPreco(item.valorUnitario)} por unidade</li>
      ))}</ul>
      <p className="preco">Total {formatarPreco(pedido.total)}</p>
    </>
  )
}
