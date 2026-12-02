import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import InspecaoMidia from '../components/InspecaoMidia'
import { tipoMidia } from '../utils/tipoMidia'
import { buscarJogo } from '../services/catalogoService'
import { formatarPreco } from '../utils/formatacao'

export default function DetalheJogo({ adicionar, comparacao, alternarComparacao }) {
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
    <main className="container pagina-detalhe estante-detalhe">
      <Link to={local.state?.origem ?? '/catalogo'}>← Voltar ao catálogo</Link>
      {resultado?.id !== id && <p role="status">Carregando jogo…</p>}
      {resultado?.id === id && resultado.erro && <p role="alert">{resultado.erro}</p>}
      {jogo && (
        <div className="detalhe-grade">
          <InspecaoMidia key={id} jogo={jogo} />
          <div className="detalhe-dados" data-dev="compra">
            <span>{jogo.nomePlataforma} · {jogo.anoLancamento}</span>
            <h1>{jogo.nome}</h1>
            <p>{jogo.descricao}</p>
            <p className="preco">{formatarPreco(jogo.preco)} <small className="preco-demonstracao">Preço de demonstração</small></p>
            <dl>
              <dt>Mídia</dt><dd>{tipoMidia(jogo.nomePlataforma)}</dd>
              <dt>Condição</dt><dd>{jogo.descricaoCondicao}</dd>
              <dt>Disponibilidade</dt><dd>{jogo.estoque ? `${jogo.estoque} em estoque` : 'Esgotado'}</dd>
              <dt>Gêneros</dt><dd>{jogo.generos.map((genero) => genero.nome).join(' · ')}</dd>
            </dl>
            {jogo.ativo && jogo.estoque > 0 && (
              <Link className="btn btn-primario" to="/carrinho" onClick={() => adicionar(jogo)}>Adicionar ao carrinho</Link>
            )}
            <button type="button" className="btn btn-contorno w-100 mt-2" aria-pressed={comparacao.includes(jogo.id)}
              onClick={() => alternarComparacao(jogo.id)}>
              {comparacao.includes(jogo.id) ? 'Remover da comparação' : 'Selecionar para comparar'}
            </button>
            {comparacao.includes(jogo.id) && <Link className="d-inline-block mt-2" to="/comparar">Abrir comparação</Link>}
          </div>
        </div>
      )}
    </main>
  )
}
