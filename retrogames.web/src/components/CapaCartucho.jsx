import { corDaPlataforma, siglaDoJogo } from '../utils/formatacao'

// Capa ilustrada no formato de cartucho, já que a API não tem imagem dos jogos.
function CapaCartucho({ nome, nomePlataforma, grande = false }) {
  return (
    <div
      className={`capa-cartucho ${grande ? 'capa-cartucho-grande' : ''}`}
      style={{ '--cor-plataforma': corDaPlataforma(nomePlataforma) }}
      aria-hidden="true"
    >
      <div className="capa-cartucho-etiqueta">
        <span className="capa-cartucho-sigla">{siglaDoJogo(nome)}</span>
        <span className="capa-cartucho-plataforma">{nomePlataforma}</span>
      </div>
    </div>
  )
}

export default CapaCartucho
