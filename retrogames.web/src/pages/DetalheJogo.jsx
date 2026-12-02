import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import CapaCartucho from '../components/CapaCartucho'
import { tipoMidia } from '../utils/tipoMidia'
import { buscarJogo } from '../services/catalogoService'
import { formatarPreco } from '../utils/formatacao'

function Inspecao({ jogo }) {
  const [angulo, definirAngulo] = useState(0)
  const [aberto, definirAberto] = useState(false)
  const arraste = useRef(null)
  const tipo = tipoMidia(jogo.nomePlataforma)
  const verso = Math.cos(angulo * Math.PI / 180) < 0

  function mover(evento) {
    if (arraste.current?.id !== evento.pointerId) return
    definirAngulo(arraste.current.angulo + (evento.clientX - arraste.current.x) * 0.75)
  }

  function mostrar(anguloNovo, abrir = false) {
    definirAngulo(anguloNovo)
    definirAberto(abrir)
  }

  return (
    <section className="inspecao" aria-label="Inspecionar mídia do jogo">
      <div className="inspecao-palco"
        onPointerDown={(evento) => {
          if (evento.button !== 0) return
          arraste.current = { id: evento.pointerId, x: evento.clientX, angulo }
          evento.currentTarget.setPointerCapture(evento.pointerId)
        }}
        onPointerMove={mover}
        onLostPointerCapture={() => { arraste.current = null }}>
        <div className="inspecao-objeto"
          style={{ transform: `rotateX(9deg) rotateY(${angulo + (verso ? 180 : 0)}deg) rotateZ(-5deg)` }}>
          <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} verso={verso} aberto={aberto && !verso} />
        </div>
      </div>
      <p className="text-center">Arraste para girar</p>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        <button className="btn btn-contorno" onClick={() => mostrar(0)}>Frente</button>
        <button className="btn btn-contorno" onClick={() => mostrar(180)}>Verso</button>
        {tipo.endsWith('ROM') && (
          <button className="btn btn-primario" aria-pressed={aberto} onClick={() => mostrar(0, !aberto)}>
            {aberto ? 'Fechar estojo' : 'Abrir estojo'}
          </button>
        )}
      </div>
    </section>
  )
}

export default function DetalheJogo({ adicionar }) {
  const { id } = useParams()
  const local = useLocation()
  const [resultado, definirResultado] = useState(null)

  useEffect(() => {
    let ativo = true
    buscarJogo(id).then(
      (jogo) => ativo && definirResultado({ id, jogo }),
      (erro) => ativo && definirResultado({ id, erro: erro.message }),
    )
    return () => { ativo = false }
  }, [id])

  const jogo = resultado?.id === id ? resultado.jogo : null
  return (
    <main className="container pagina-detalhe">
      <Link to={local.state?.origem ?? '/#catalogo'}>← Voltar ao catálogo</Link>
      {resultado?.id !== id && <p role="status">Carregando jogo…</p>}
      {resultado?.id === id && resultado.erro && <p role="alert">{resultado.erro}</p>}
      {jogo && (
        <div className="detalhe-grade">
          <Inspecao key={id} jogo={jogo} />
          <div className="detalhe-dados">
            <span>{jogo.nomePlataforma} · {jogo.anoLancamento}</span>
            <h1>{jogo.nome}</h1>
            <p>{jogo.descricao}</p>
            <p className="preco">{formatarPreco(jogo.preco)}</p>
            <dl>
              <dt>Mídia</dt><dd>{tipoMidia(jogo.nomePlataforma)}</dd>
              <dt>Condição</dt><dd>{jogo.descricaoCondicao}</dd>
              <dt>Disponibilidade</dt><dd>{jogo.estoque ? `${jogo.estoque} em estoque` : 'Esgotado'}</dd>
              <dt>Gêneros</dt><dd>{jogo.generos.map((genero) => genero.nome).join(' · ')}</dd>
            </dl>
            {jogo.ativo && jogo.estoque > 0 && (
              <Link className="btn btn-primario" to="/carrinho" onClick={() => adicionar(jogo)}>Adicionar ao carrinho</Link>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
