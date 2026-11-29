import { formatarPreco, NOME_GENERO_PROFESSOR } from '../utils/formatacao'
import CapaCartucho from './CapaCartucho'
import SeloCondicao from './SeloCondicao'

function CartaoJogo({ jogo, aoAbrir }) {
  const esgotado = jogo.estoque === 0
  const daColecao = jogo.nomesGeneros.includes(NOME_GENERO_PROFESSOR)
  const generos = jogo.nomesGeneros.filter((g) => g !== NOME_GENERO_PROFESSOR)

  return (
    <article className={`cartao-jogo h-100 ${esgotado ? 'cartao-jogo-esgotado' : ''}`}>
      <button type="button" className="cartao-jogo-botao" onClick={() => aoAbrir(jogo.id)}>
        <div className="position-relative">
          <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} />
          <div className="cartao-jogo-selos">
            <SeloCondicao condicao={jogo.descricaoCondicao} />
            {daColecao && <span className="selo selo-colecao">★ Romário</span>}
          </div>
        </div>

        <div className="cartao-jogo-corpo">
          <span className="cartao-jogo-plataforma">{jogo.nomePlataforma}</span>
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
        </div>
      </button>
    </article>
  )
}

export default CartaoJogo
