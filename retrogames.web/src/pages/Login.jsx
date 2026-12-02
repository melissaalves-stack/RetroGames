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
      <img className="abertura-vitrine" src="/imagens/vitrine.webp" alt="Cartuchos e um CD expostos sobre pedestais azuis, vermelhos e amarelos." />
      <form className="painel-formulario ficha-login" data-dev="sessao" onSubmit={entrar}>
        <h1>Bem-vindo ao <strong>RetroGames</strong></h1>
        {erro && <div role="alert" className="alert alert-danger">{erro}</div>}
        <label className="form-label">E-mail
          <input className="form-control" type="email" name="email" autoComplete="username" required />
        </label>
        <label className="form-label" htmlFor="senha-login">Senha</label>
        <div className="input-group">
          <input id="senha-login" className="form-control" type={senhaVisivel ? 'text' : 'password'} name="senha" autoComplete="current-password" required />
          <button className="btn btn-contorno" type="button" onClick={() => definirSenhaVisivel(!senhaVisivel)}>
            {senhaVisivel ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>
        <button className="btn btn-primario" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <div className="ficha-links"><Link to="/cadastrar">Criar conta</Link><Link to="/catalogo">Explorar como visitante</Link></div>
      </form>
    </main>
  )
}
