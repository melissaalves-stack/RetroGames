import { useRef, useState } from 'react'
import CapaCartucho from './CapaCartucho'
import { cenarioJogo } from '../utils/cenarioJogo'
import { tipoMidia } from '../utils/tipoMidia'

export default function InspecaoMidia({ jogo, compacto = false, capa }) {
  const [angulo, definirAngulo] = useState(-16)
  const [aberto, definirAberto] = useState(false)
  const arraste = useRef(null)
  const disco = tipoMidia(jogo.nomePlataforma).endsWith('ROM')

  function mover(evento) {
    if (arraste.current?.id !== evento.pointerId) return
    definirAngulo(arraste.current.angulo + (evento.clientX - arraste.current.x) * 0.75)
  }

  function girarComTeclado(evento) {
    if (evento.key !== 'ArrowLeft' && evento.key !== 'ArrowRight') return
    evento.preventDefault()
    definirAngulo((atual) => atual + (evento.key === 'ArrowLeft' ? -25 : 25))
  }

  return (
    <section className={`inspecao ${compacto ? 'inspecao-compacta' : ''}`} aria-label="Inspecionar mídia do jogo" data-dev="midia">
      <div className={`inspecao-cenario cenario-${cenarioJogo(jogo)} ${capa ? "cenario-com-capa" : ""}`}>
        {capa && <figure className="inspecao-arte">
          <img src={capa.arquivo} alt={`Arte da capa de ${jogo.nome}`} draggable="false" />
        </figure>}
        <span className="inspecao-pedestal" aria-hidden="true" />
        <div className="inspecao-palco"
          role="group" aria-label="Arraste ou use as setas para girar" tabIndex={0}
          onKeyDown={girarComTeclado}
          onPointerDown={(evento) => {
            if (evento.button !== 0 || arraste.current) return
            arraste.current = { id: evento.pointerId, x: evento.clientX, angulo }
            evento.currentTarget.setPointerCapture(evento.pointerId)
          }}
          onPointerMove={mover}
          onLostPointerCapture={(evento) => {
            if (arraste.current?.id === evento.pointerId) arraste.current = null
          }}>
          <div className="inspecao-objeto" style={{ transform: `rotateX(8deg) rotateY(${angulo}deg) rotateZ(-4deg)` }}>
            <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} aberto={aberto} interativa />
          </div>
        </div>
      </div>
      <div className="inspecao-controles">
        <span>↔ Arraste para girar</span>
        {disco && (
          <button className="btn btn-contorno" aria-pressed={aberto} onClick={() => {
            definirAngulo(-12)
            definirAberto(!aberto)
          }}>{aberto ? 'Fechar estojo' : 'Abrir estojo'}</button>
        )}
      </div>
    </section>
  )
}
