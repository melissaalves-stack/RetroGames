import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { autenticacaoApi } from '../services/catalogoService'

export default function Login({ definirUsuario, usuario }) {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const [erro, definirErro] = useState('')
  const [enviando, definirEnviando] = useState(false)
  const [senhaVisivel, definirSenhaVisivel] = useState(false)
  const origem = parametros.get('voltarPara')
  const destino = origem?.startsWith('/') && !origem.startsWith('//') && !origem.includes(String.fromCharCode(92))
    ? origem
    : '/catalogo'

  if (usuario) return <Navigate to={destino} replace />

  async function entrar(evento) {
    evento.preventDefault()
    definirErro('')
    definirEnviando(true)
    try {
      const sessao = await autenticacaoApi.entrar(Object.fromEntries(new FormData(evento.currentTarget)))
      definirUsuario(sessao)
      navegar(destino, { replace: true })
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirEnviando(false)
    }
  }

  return (
    <main className="abertura">
      <img className="abertura-vitrine" src="/imagens/vitrine.webp" alt="Cartuchos de Entrega Lunar e Jardim Secreto e disco de Rali da Maré sobre pedestais." />
      <form className="painel-formulario ficha-login" data-dev="sessao" onSubmit={entrar}>
        <h1>Bem-vindo ao <strong>RetroGames</strong></h1>
        {erro && <div role="alert" className="alert alert-danger">{erro}</div>}
        <label className="form-label" htmlFor="email-login">E-mail</label>
        <div className="ficha-campo">
          <span className="ficha-icone ficha-icone-email" aria-hidden="true" />
          <input id="email-login" className="form-control" type="email" name="email" autoComplete="username" required />
        </div>
        <label className="form-label" htmlFor="senha-login">Senha</label>
        <div className="ficha-campo ficha-campo-senha">
          <span className="ficha-icone ficha-icone-cadeado" aria-hidden="true" />
          <input id="senha-login" className="form-control" type={senhaVisivel ? 'text' : 'password'} name="senha" autoComplete="current-password" required />
          <button className="btn ficha-ver-senha" type="button" aria-pressed={senhaVisivel}
            aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => definirSenhaVisivel(!senhaVisivel)}>
            <span aria-hidden="true" />
          </button>
        </div>
        <button className="btn btn-primario" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <div className="ficha-links"><Link to="/cadastrar">Criar conta</Link><Link to="/catalogo">Explorar como visitante</Link></div>
      </form>
    </main>
  )
}
