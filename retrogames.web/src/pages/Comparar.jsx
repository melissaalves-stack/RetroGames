import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CapaCartucho from '../components/CapaCartucho'
import { listarCatalogoCompleto } from '../services/catalogoService'
import { formatarPreco, NOME_GENERO_PROFESSOR } from '../utils/formatacao'
import { tipoMidia } from '../utils/tipoMidia'

const linhas = [
  ['Preço', (jogo) => formatarPreco(jogo.preco)],
  ['Plataforma', (jogo) => jogo.nomePlataforma],
  ['Mídia', (jogo) => tipoMidia(jogo.nomePlataforma)],
  ['Condição', (jogo) => jogo.descricaoCondicao],
  ['Gênero', (jogo) => jogo.nomesGeneros.filter((g) => g !== NOME_GENERO_PROFESSOR).join(' · ') || '—'],
  ['Estoque', (jogo) => jogo.estoque || 'Esgotado'],
]

export default function Comparar({ ids, definirIds, adicionar }) {
  const [resultado, definirResultado] = useState(null)

  useEffect(() => {
    let ativo = true
    listarCatalogoCompleto().then(
      (jogos) => ativo && definirResultado({ jogos }),
      (erro) => ativo && definirResultado({ erro: erro.message }),
    )
    return () => { ativo = false }
  }, [])

  const jogos = resultado?.jogos ?? []
  const selecionados = [0, 1].map((indice) => jogos.find((jogo) => jogo.id === ids[indice]))
  const ambos = selecionados.every(Boolean)
  const menorPreco = ambos && selecionados[0].preco !== selecionados[1].preco
    ? [...selecionados].sort((a, b) => a.preco - b.preco)[0]
    : null

  function selecionar(indice, id) {
    definirIds((atuais) => {
      const atualizados = [...atuais]
      atualizados[indice] = Number(id) || null
      return atualizados
    })
  }

  return (
    <main className="container experiencia-pagina comparar-pagina">
      <header className="comparar-cabecalho">
        <h1 className="titulo-secao">Comparar jogos</h1>
        <p>Compare a mídia, a plataforma e o preço antes de comprar.</p>
      </header>
      {!resultado && <p role="status">Carregando catálogo…</p>}
      {resultado?.erro && <p role="alert">{resultado.erro}</p>}
      {resultado?.jogos && (
        <>
          <div className="comparar-vitrine" data-dev="comparacao">
            {selecionados.map((jogo, indice) => (
              <section key={indice} className="comparar-peca" aria-label={`Jogo ${indice + 1}`}>
                <label className="form-label" htmlFor={`comparar-jogo-${indice}`}>Jogo {indice + 1}</label>
                <select id={`comparar-jogo-${indice}`} className="form-select mb-2" value={jogo?.id ?? ''} onChange={(evento) => selecionar(indice, evento.target.value)}>
                    <option value="">Selecione um jogo</option>
                    {jogos.filter((item) => item.id !== selecionados[1 - indice]?.id)
                      .map((item) => <option key={item.id} value={item.id}>{item.nome} · {item.nomePlataforma}</option>)}
                </select>
                {jogo && <Link className="comparar-jogo" to={`/jogos/${jogo.id}`}>
                  <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} aberto />
                  <h2>{jogo.nome}</h2>
                </Link>}
              </section>
            ))}
          </div>
          <div className="table-responsive">
            <table className="table tabela-comparacao">
              <thead><tr><th scope="col">Ficha</th>{selecionados.map((jogo, indice) =>
                <th scope="col" key={indice}>{jogo?.nome ?? `Jogo ${indice + 1}`}</th>
              )}</tr></thead>
            <tbody>
              {linhas.map(([rotulo, renderizar]) => (
                <tr key={rotulo}><th scope="row">{rotulo}</th>{selecionados.map((jogo, indice) => <td key={indice}>{jogo ? renderizar(jogo) : '—'}</td>)}</tr>
              ))}
              <tr><th scope="row">Comprar</th>{selecionados.map((jogo, indice) => (
                <td key={indice}>{jogo?.estoque > 0 && <Link to="/carrinho" className="btn btn-primario" onClick={() => adicionar(jogo)}>Adicionar {jogo.nome}</Link>}</td>
              ))}</tr>
            </tbody>
            </table>
          </div>
        </>
      )}
      {menorPreco && <p>{menorPreco.nome} custa {formatarPreco(Math.abs(selecionados[0].preco - selecionados[1].preco))} a menos. Confira se a plataforma é compatível com seu console.</p>}
    </main>
  )
}
