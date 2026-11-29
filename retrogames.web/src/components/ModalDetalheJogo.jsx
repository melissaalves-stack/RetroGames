import { useEffect, useState } from 'react'
import { buscarJogo } from '../services/catalogoService'
import { formatarPreco, NOME_GENERO_PROFESSOR } from '../utils/formatacao'
import CapaCartucho from './CapaCartucho'
import SeloCondicao from './SeloCondicao'

function ModalDetalheJogo({ idJogo, aoFechar }) {
  // Guarda o resultado junto com o id pedido: enquanto o id do resultado
  // for diferente do id aberto, o modal está carregando.
  const [resultado, setResultado] = useState({ id: null, jogo: null, erro: null })

  useEffect(() => {
    let ativo = true
    buscarJogo(idJogo)
      .then((jogo) => ativo && setResultado({ id: idJogo, jogo, erro: null }))
      .catch((erro) => ativo && setResultado({ id: idJogo, jogo: null, erro: erro.message }))
    return () => {
      ativo = false
    }
  }, [idJogo])

  // Fecha com Esc e trava a rolagem da página enquanto o modal está aberto.
  useEffect(() => {
    const aoTeclar = (e) => e.key === 'Escape' && aoFechar()
    document.addEventListener('keydown', aoTeclar)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.classList.remove('modal-open')
    }
  }, [aoFechar])

  const carregando = resultado.id !== idJogo
  const { jogo, erro } = resultado

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalhe"
        onClick={(e) => e.target === e.currentTarget && aoFechar()}
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content modal-detalhe">
            <div className="modal-header">
              <h2 className="modal-title" id="titulo-detalhe">
                {carregando ? 'Carregando…' : (jogo?.nome ?? 'Ops!')}
              </h2>
              <button type="button" className="btn-close btn-close-white" aria-label="Fechar" onClick={aoFechar} />
            </div>

            <div className="modal-body">
              {carregando && (
                <div className="text-center py-5">
                  <div className="spinner-border text-neon" role="status">
                    <span className="visually-hidden">Carregando</span>
                  </div>
                </div>
              )}

              {!carregando && erro && <div className="alert alert-danger mb-0">{erro}</div>}

              {!carregando && jogo && (
                <div className="row g-4">
                  <div className="col-md-5">
                    <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} grande />
                  </div>
                  <div className="col-md-7">
                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <SeloCondicao condicao={jogo.descricaoCondicao} />
                      {jogo.generos.map((g) => (
                        <span
                          key={g.id}
                          className={`selo ${g.nome === NOME_GENERO_PROFESSOR ? 'selo-colecao' : 'selo-genero'}`}
                        >
                          {g.nome === NOME_GENERO_PROFESSOR ? `★ ${g.nome}` : g.nome}
                        </span>
                      ))}
                    </div>

                    <p className="modal-detalhe-descricao">{jogo.descricao || 'Sem descrição.'}</p>

                    <dl className="ficha">
                      <dt>Plataforma</dt>
                      <dd>{jogo.nomePlataforma}</dd>
                      <dt>Lançamento</dt>
                      <dd>{jogo.anoLancamento}</dd>
                      <dt>Estoque</dt>
                      <dd className={jogo.estoque === 0 ? 'estoque-zerado' : ''}>
                        {jogo.estoque === 0 ? 'Esgotado' : `${jogo.estoque} unidade(s)`}
                      </dd>
                    </dl>

                    <p className="preco preco-grande mb-0">{formatarPreco(jogo.preco)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ModalDetalheJogo
