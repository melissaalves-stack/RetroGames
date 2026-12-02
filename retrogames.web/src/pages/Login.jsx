import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { autenticacaoApi } from '../services/catalogoService'

export default function Login({ definirUsuario }) {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const [erro, definirErro] = useState('')
  const [enviando, definirEnviando] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()
    definirErro('')
    definirEnviando(true)
    try {
      const usuario = await autenticacaoApi.entrar(Object.fromEntries(new FormData(evento.currentTarget)))
      definirUsuario(usuario)
      const origem = parametros.get('voltarPara')
      const destino = origem?.startsWith('/') && !origem.startsWith('//') && !origem.includes('\\') ? origem : '/'
      navegar(destino, { replace: true })
    } catch (falha) {
      definirErro(falha.message)
    } finally {
      definirEnviando(false)
    }
  }

  return (
    <main className="container pagina-login">
      <form className="painel-formulario" onSubmit={entrar}>
        <h1>Entrar</h1>
        {erro && <div role="alert" className="alert alert-danger">{erro}</div>}
        <label className="form-label">E-mail
          <input className="form-control" type="email" name="email" autoComplete="username" required />
        </label>
        <label className="form-label">Senha
          <input className="form-control" type="password" name="senha" autoComplete="current-password" required />
        </label>
        <button className="btn btn-primario" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <p className="mt-3 mb-0"><Link to="/cadastrar">Criar conta</Link></p>
      </form>
    </main>
  )
}
