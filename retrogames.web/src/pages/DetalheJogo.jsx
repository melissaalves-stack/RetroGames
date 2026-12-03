import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import motivos from '../utils/motivos.json'
import capas from '../utils/capas.json'
import jogarOnline from '../utils/jogarOnline.json'
import InspecaoMidia from '../components/InspecaoMidia'
import { arteJogo } from '../utils/arteJogo'
import { cenarioJogo } from '../utils/cenarioJogo'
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
  const chaveJogo = jogo && `${jogo.nomePlataforma}|${jogo.nome}`
  const capa = capas[chaveJogo]
  const opcaoJogavel = jogarOnline[chaveJogo]
  const arte = jogo && arteJogo(jogo)
  return (
    <main className={`pagina-detalhe estante-detalhe jogo-pagina ${jogo ? `tema-${cenarioJogo(jogo)}` : ''} ${arte ? `arte-${arte.tema}` : ''}`}>
      <div className="jogo-cenario-global" aria-hidden="true">
        <span /><span /><span />
        {motivos[chaveJogo] && <img className="motivo-jogo" src={motivos[chaveJogo]} alt="" />}
      </div>
      <div className="container jogo-conteudo">
        <Link to={local.state?.origem ?? '/catalogo'}>← Voltar ao catálogo</Link>
        {resultado?.id !== id && <p role="status">Carregando jogo…</p>}
        {resultado?.id === id && resultado.erro && <p role="alert">{resultado.erro}</p>}
        {jogo && (
          <>
            <header className="jogo-manchete">
              <p>{jogo.nomePlataforma} · {jogo.anoLancamento}</p>
              <h1>{jogo.nome}</h1>
            </header>
            <div className="detalhe-grade">
              <div className="jogo-vitrine">
                <InspecaoMidia key={id} jogo={jogo} />
                {arte?.personagem && <img className="jogo-personagem" src={`/imagens/personagens/${arte.personagem}`} alt={arte.descricao} draggable="false" />}
                <div className="jogo-creditos">
                  {capa && <a className="jogo-fonte-arte" href={capa.fonte} target="_blank" rel="noreferrer">Fonte da capa ↗</a>}
                  {arte?.fonte && <a className="jogo-fonte-arte" href={arte.fonte} target="_blank" rel="noreferrer">Fonte do personagem ↗</a>}
                </div>
              </div>
              <div className="detalhe-dados" data-dev="compra">
                <h2>Sobre esta edição</h2>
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
                {opcaoJogavel && (
                  <div className="mt-3">
                    <a className="btn btn-contorno w-100" href={opcaoJogavel.url}
                      target="_blank" rel="noopener noreferrer" aria-describedby="edicao-jogavel">
                      Testar jogo no navegador ↗
                    </a>
                    <small id="edicao-jogavel">{opcaoJogavel.edicao} · Site externo: {opcaoJogavel.provedor}</small>
                  </div>
                )}
                {comparacao.includes(jogo.id) && <Link className="d-inline-block mt-2" to="/comparar">Abrir comparação</Link>}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
