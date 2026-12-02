import capas from '../utils/capas.json'
import { tipoMidia } from '../utils/tipoMidia'

export default function CapaCartucho({ nome, nomePlataforma, aberto = false, interativa = false }) {
  const capa = capas[`${nomePlataforma}|${nome}`]?.arquivo
  const tipo = tipoMidia(nomePlataforma)
  const disco = tipo.endsWith('ROM')
  const formato = disco ? (tipo === 'CD-ROM' ? 'cd' : 'dvd')
    : /game boy/i.test(nomePlataforma) ? 'portatil'
      : /nintendo 64/i.test(nomePlataforma) ? 'n64'
        : tipo === 'HuCard' ? 'hucard' : 'cartucho'
  const tom = [...nome].reduce((soma, letra) => (soma * 31 + letra.charCodeAt(0)) % 360, 0)

  return (
    <div className={`midia-palco ${interativa ? "midia-palco-interativo" : "midia-palco-estatico"}`} aria-hidden="true">
      <div className={`midia midia-${formato} ${aberto && disco ? 'midia-aberta' : ''}`} style={{ '--tom-arte': tom }}>
        {interativa && <><div className="midia-verso"><span>{nomePlataforma}</span><strong>{tipo}</strong></div>
        <div className="midia-aresta midia-aresta-esquerda" />
        <div className="midia-aresta midia-aresta-direita" />
        <div className="midia-aresta midia-aresta-topo" />
        <div className="midia-aresta midia-aresta-base" /></>}
        {disco && <div className="midia-bandeja"><div className="midia-disco" /></div>}
        <div className="midia-frente">
          <div className="midia-rotulo">
            {capa ? <img src={capa} alt="" loading="lazy" draggable="false" /> : (
              <><span>{nomePlataforma}</span><strong>{nome}</strong></>
            )}
          </div>
          {disco && aberto && (
            <div className="midia-rotulo midia-rotulo-interno">
              {capa ? <img src={capa} alt="" loading="lazy" draggable="false" /> : (
                <><span>{nomePlataforma}</span><strong>{nome}</strong></>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
