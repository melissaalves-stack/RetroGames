import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CartaoJogo from '../components/CartaoJogo'
import { listarCatalogoCompleto } from '../services/catalogoService'
import { tipoMidia } from '../utils/tipoMidia'

const perguntas = [
  { titulo: 'O que você quer jogar hoje?', opcoes: [
    ['Aventura', (jogo) => jogo.nomesGeneros.some((g) => ['Aventura', 'RPG'].includes(g))],
    ['Desafio', (jogo) => jogo.nomesGeneros.some((g) => ['Ação', 'Luta', 'Corrida'].includes(g))],
    ['Relaxar', (jogo) => jogo.nomesGeneros.some((g) => ['Plataforma', 'Estratégia', 'Quebra-cabeça'].includes(g))],
  ] },
  { titulo: 'Qual mídia você quer na coleção?', opcoes: [
    ['Cartucho', (jogo) => !tipoMidia(jogo.nomePlataforma).endsWith('ROM')],
    ['Disco', (jogo) => tipoMidia(jogo.nomePlataforma).endsWith('ROM')],
    ['Tanto faz', null],
  ] },
  { titulo: 'De qual época?', opcoes: [
    ['Anos 80 ou antes', (jogo) => jogo.anoLancamento < 1990],
    ['Anos 90 em diante', (jogo) => jogo.anoLancamento >= 1990],
    ['Qualquer época', null],
  ] },
  { titulo: 'Quanto você quer gastar?', opcoes: [
    ['Até R$ 100', (jogo) => jogo.preco <= 100],
    ['Até R$ 200', (jogo) => jogo.preco <= 200],
    ['Sem limite', null],
  ] },
]

export default function Quiz() {
  const [respostas, definirRespostas] = useState([])
  const [resultado, definirResultado] = useState(null)
  const [tentativa, definirTentativa] = useState(0)

  useEffect(() => {
    let ativo = true
    listarCatalogoCompleto().then(
      (jogos) => ativo && definirResultado({ jogos, tentativa }),
      (erro) => ativo && definirResultado({ erro: erro.message, tentativa }),
    )
    return () => { ativo = false }
  }, [tentativa])

  const etapa = respostas.length
  const pergunta = perguntas[etapa]
  const dados = resultado?.tentativa === tentativa ? resultado : null
  const criterios = respostas.filter(Boolean)
  const orcamento = respostas[3]
  const indicacoes = (dados?.jogos ?? [])
    .filter((jogo) => jogo.estoque > 0 && (!orcamento || orcamento(jogo)))
    .map((jogo) => ({ jogo, pontos: criterios.filter((criterio) => criterio(jogo)).length }))
    .sort((a, b) => b.pontos - a.pontos || a.jogo.preco - b.jogo.preco)
    .slice(0, 3)

  return (
    <main className="experiencia-pagina quiz-pagina">
      <header className="quiz-cabecalho" data-dev="quiz">
        <h1 className="titulo-secao">Qual é o seu jogo perfeito?</h1>
        <p>Quatro escolhas para descobrir o que jogar.</p>
        <ol className="quiz-etapas" aria-label="Etapas do quiz">
          {['Estilo', 'Mídia', 'Época', 'Orçamento'].map((rotulo, indice) =>
            <li key={rotulo} aria-current={indice === etapa ? 'step' : undefined}>{rotulo}</li>)}
        </ol>
      </header>
      {pergunta ? (
        <section className="fliperama-quiz" aria-labelledby="pergunta-quiz">
          <img className="quiz-gabinete" src="/imagens/gabinete-quiz.webp" alt="" />
          <div className="tela-quiz">
            <div className="quiz-progresso">
              <span aria-hidden="true">{perguntas.map(({ titulo }, indice) => <i key={titulo} className={indice <= etapa ? 'aceso' : ''} />)}</span>
              <p aria-live="polite">{etapa + 1} de {perguntas.length}</p>
            </div>
            <h2 id="pergunta-quiz">{pergunta.titulo}</h2>
            {pergunta.opcoes.map(([rotulo, criterio]) => (
              <button key={rotulo} type="button" onClick={() => definirRespostas([...respostas, criterio])}>{rotulo}</button>
            ))}
          </div>
          <div className="quiz-controles-fisicos">
            {pergunta.opcoes.map(([rotulo, criterio]) => (
              <button key={rotulo} type="button" aria-label={`Selecionar pelo botão do fliperama: ${rotulo}`}
                title={rotulo} onClick={() => definirRespostas([...respostas, criterio])} />
            ))}
          </div>
          {etapa > 0 && <button className="btn btn-contorno botao-voltar-quiz" onClick={() => definirRespostas(respostas.slice(0, -1))}>Voltar uma pergunta</button>}
        </section>
      ) : (
        <section className="container quiz-resultado mt-4">
          <h2>Jogos que combinam com você</h2>
          {!dados && <p role="status">Buscando no catálogo…</p>}
          {dados?.erro && <><p role="alert">{dados.erro}</p><button className="btn btn-contorno" onClick={() => definirTentativa(tentativa + 1)}>Tentar novamente</button></>}
          {dados?.jogos && !indicacoes.length && <p>Nenhum jogo em estoque dentro desse orçamento.</p>}
          <div className="row g-3 mb-4">
            {indicacoes.map(({ jogo }) => <div key={jogo.id} className="col-md-4"><CartaoJogo jogo={jogo} /></div>)}
          </div>
          <button className="btn btn-primario me-3" onClick={() => definirRespostas([])}>Refazer quiz</button>
          <Link to="/catalogo">Ver catálogo</Link>
        </section>
      )}
    </main>
  )
}
