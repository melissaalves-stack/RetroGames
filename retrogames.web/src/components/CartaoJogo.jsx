import { Link, useLocation } from 'react-router-dom'
import { formatarPreco, NOME_GENERO_PROFESSOR } from '../utils/formatacao'
import CapaCartucho from './CapaCartucho'
import SeloCondicao from './SeloCondicao'

function CartaoJogo({ jogo, selecionado, alternarComparacao }) {
  const local = useLocation()
  const esgotado = jogo.estoque === 0
  const daColecao = jogo.nomesGeneros.includes(NOME_GENERO_PROFESSOR)
  const generos = jogo.nomesGeneros.filter((g) => g !== NOME_GENERO_PROFESSOR)

  return (
    <article className={`cartao-jogo h-100 ${esgotado ? 'cartao-jogo-esgotado' : ''}`}>
      <Link to={`/jogos/${jogo.id}`} state={{ origem: local.pathname + local.search + (local.pathname === '/catalogo' ? '#catalogo' : '') }} className="cartao-jogo-botao">
        <div className="position-relative">
          <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} />
          <div className="cartao-jogo-selos">
            <SeloCondicao condicao={jogo.descricaoCondicao} />
            {daColecao && <span className="selo selo-colecao">★ Romário</span>}
          </div>
        </div>

        <div className="cartao-jogo-corpo">
          <span className="cartao-jogo-plataforma">{jogo.nomePlataforma} · {jogo.anoLancamento}</span>
          <h3 className="cartao-jogo-nome">{jogo.nome}</h3>

          {generos.length > 0 && <p className="cartao-jogo-generos">{generos.join(' · ')}</p>}

          <div className="cartao-jogo-rodape">
            <span className="preco">{formatarPreco(jogo.preco)}</span>
            {esgotado ? (
              <span className="estoque estoque-zerado">Esgotado</span>
            ) : (
              <span className="estoque">{jogo.estoque} em estoque</span>
            )}
          </div>
          <span className="estante-ver-jogo">Ver jogo →</span>
        </div>
      </Link>
      {alternarComparacao && (
        <button className="btn btn-contorno comparar-cartao" type="button" aria-pressed={selecionado}
          aria-label={`${selecionado ? 'Remover da comparação' : 'Comparar'}: ${jogo.nome}`}
          onClick={() => alternarComparacao(jogo.id)}>{selecionado ? 'Selecionado para comparar' : 'Comparar'}</button>
      )}
    </article>
  )
}

export default CartaoJogo
