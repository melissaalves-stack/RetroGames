import capas from '../utils/capas.json'

import { tipoMidia } from '../utils/tipoMidia'

export default function CapaCartucho({ nome, nomePlataforma, verso = false, aberto = false }) {
  const capa = capas[`${nomePlataforma}|${nome}`]?.arquivo
  const tipo = tipoMidia(nomePlataforma)
  const disco = tipo.endsWith('ROM')
  const formato = disco ? (tipo === 'CD-ROM' ? 'cd' : 'dvd')
    : /game boy/i.test(nomePlataforma) ? 'portatil'
      : /nintendo 64/i.test(nomePlataforma) ? 'n64'
        : tipo === 'HuCard' ? 'hucard' : 'cartucho'
  const tom = [...nome].reduce((soma, letra) => (soma * 31 + letra.charCodeAt(0)) % 360, 0)

  return (
    <div className="midia-palco" aria-hidden="true">
      <div className={`midia midia-${formato} ${aberto && disco ? 'midia-aberta' : ''}`}
        style={{ '--tom-arte': tom }}>
        {disco && <div className="midia-bandeja"><div className="midia-disco" /></div>}
        <div className="midia-frente">
          <div className={`midia-rotulo ${verso ? 'midia-rotulo-verso' : ''}`}>
            {capa && !verso ? <img src={capa} alt="" loading="lazy" draggable="false" /> : (
              <><span>{nomePlataforma}</span><strong>{verso ? tipo : nome}</strong></>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
