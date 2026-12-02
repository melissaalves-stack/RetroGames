import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import CapaCartucho from '../components/CapaCartucho'
import CartaoJogo from '../components/CartaoJogo'
import InspecaoMidia from '../components/InspecaoMidia'
import FiltrosCatalogo from '../components/FiltrosCatalogo'
import Paginacao from '../components/Paginacao'
import { listarCondicoes, listarGeneros, listarJogos, listarPlataformas } from '../services/catalogoService'
import { formatarPreco, NOME_GENERO_PROFESSOR } from '../utils/formatacao'

const TAMANHO_PAGINA = 12

function rolarParaCatalogo() {
  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })
}

function Catalogo({ comparacao, alternarComparacao }) {
  const local = useLocation()
  const [parametros, definirParametros] = useSearchParams()
  const filtro = useMemo(() => ({
    busca: parametros.get('busca') ?? '',
    idPlataforma: parametros.get('idPlataforma') ?? '',
    idGenero: parametros.get('idGenero') ?? '',
    idCondicaoJogo: parametros.get('idCondicaoJogo') ?? '',
    precoMaximo: parametros.get('precoMaximo') ?? '',
    pagina: Math.max(1, parseInt(parametros.get('pagina'), 10) || 1),
  }), [parametros])
  // O resultado guarda o filtro que o gerou. Enquanto for diferente do
  // filtro atual, a listagem está carregando.
  const [resultado, setResultado] = useState({ filtro: null, pagina: null, erro: null })
  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])
  const [condicoes, definirCondicoes] = useState([])
  const [idDestaque, definirIdDestaque] = useState(null)
  const [carregandoColecoes, definirCarregandoColecoes] = useState(true)
  const [erroColecao, definirErroColecao] = useState(null)
  const colecao = parametros.get('colecao') === 'romario'
  const generoProfessor = generos.find((g) => g.nome === NOME_GENERO_PROFESSOR)
  const idColecao = colecao ? generoProfessor?.id : undefined

  // Plataformas e gêneros alimentam os filtros; carregam uma vez só.
  useEffect(() => {
    let ativo = true
    listarPlataformas().then((lista) => { if (ativo) setPlataformas(lista) }).catch(() => {})
    listarCondicoes().then((lista) => { if (ativo) definirCondicoes(lista) }).catch(() => {})
    listarGeneros().then((lista) => {
      if (ativo) setGeneros(lista)
    }).catch((erro) => {
      if (ativo) definirErroColecao(erro.message)
    }).finally(() => {
      if (ativo) definirCarregandoColecoes(false)
    })
    return () => {
      ativo = false
    }
  }, [])

  // Recarrega os jogos sempre que o filtro muda.
  useEffect(() => {
    if (colecao && !idColecao) return
    let ativo = true
    listarJogos({ ...filtro, idGenero: idColecao ?? filtro.idGenero, tamanhoPagina: TAMANHO_PAGINA })
      .then((pagina) => ativo && setResultado({ filtro, pagina, erro: null }))
      .catch((erro) => ativo && setResultado({ filtro, pagina: null, erro: erro.message }))
    return () => {
      ativo = false
    }
  }, [filtro, colecao, idColecao])

  const carregando = resultado.filtro !== filtro
  const pagina = carregando ? null : resultado.pagina
  const destaque = pagina?.itens.find((jogo) => jogo.id === idDestaque) ?? pagina?.itens[0]

  function salvarFiltro(dados) {
    definirParametros(Object.fromEntries(Object.entries({ ...dados, colecao: colecao ? "romario" : "" }).filter(([, valor]) => valor)), { replace: true })
  }

  function aplicarFiltro(mudancas) {
    salvarFiltro({ ...filtro, ...mudancas, pagina: 1 })
  }

  function mudarPagina(novaPagina) {
    salvarFiltro({ ...filtro, pagina: novaPagina })
    rolarParaCatalogo()
  }

  return (
    <main className={`container catalogo estante-catalogo ${colecao ? "colecao-romario" : ""}`} id="catalogo">
      <header className="catalogo-titulo" data-dev="catalogo">
        <div>
          <h1 className="titulo-secao">{colecao ? NOME_GENERO_PROFESSOR : 'Catálogo'}</h1>
          {pagina && !carregando && <p className="contador">{pagina.totalItens} {pagina.totalItens === 1 ? 'jogo encontrado' : 'jogos encontrados'}</p>}
        </div>
        {!colecao && <Link className="btn btn-contorno" to="/catalogo?colecao=romario">Coleção Romário</Link>}
      </header>
      <div className={colecao ? 'colecao-grade' : undefined}>
        <FiltrosCatalogo key={filtro.busca + filtro.precoMaximo} filtro={filtro}
          plataformas={plataformas} generos={generos} condicoes={condicoes}
          colecao={colecao} aoFiltrar={aplicarFiltro} />
        <div>
        {colecao && !carregandoColecoes && !idColecao && <p role="status">{erroColecao ?? "Coleção Romário indisponível. Confira a carga de dados do catálogo."}</p>}
        {colecao && destaque && !carregando && (
          <div className="colecao-vitrine mb-4">
            <div>
              <InspecaoMidia key={destaque.id} jogo={destaque} compacto />
              <Link to={`/jogos/${destaque.id}`} state={{ origem: local.pathname + local.search + '#catalogo' }} className="colecao-destaque-link">
                <h2>{destaque.nome}</h2>
                <span>{formatarPreco(destaque.preco)} · Ver jogo →</span>
              </Link>
            </div>
            <div className="colecao-seletores" aria-label="Jogos em destaque">
              {pagina.itens.slice(0, 4).map((jogo) => (
                <button key={jogo.id} type="button" aria-pressed={destaque.id === jogo.id}
                  onClick={() => definirIdDestaque(jogo.id)}>
                  <CapaCartucho nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} />
                  <span><b>{jogo.nome}</b><small>{jogo.nomePlataforma}</small><strong>{formatarPreco(jogo.preco)}</strong></span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!carregando && resultado.erro && (
          <div className="alert alert-danger mt-4" role="alert">{resultado.erro}</div>
        )}

        {!pagina && carregando && (!colecao || carregandoColecoes || idColecao) && (
          <div className="row g-4 mt-1">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                <div className="cartao-esqueleto" />
              </div>
            ))}
          </div>
        )}

        {pagina && !resultado.erro && (
          <>
            {pagina.itens.length === 0 ? (
              <div className="vazio mt-4">
                <p className="vazio-titulo">GAME OVER</p>
                <p className="mb-0">Nenhum jogo encontrado com esses filtros.</p>
              </div>
            ) : (
              <div className={`row g-4 mt-1 ${carregando ? 'carregando' : ''}`} aria-busy={carregando}>
                {pagina.itens.map((jogo) => (
                  <div key={jogo.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                    <CartaoJogo jogo={jogo} selecionado={comparacao.includes(jogo.id)} alternarComparacao={alternarComparacao} />
                  </div>
                ))}
              </div>
            )}

            <Paginacao pagina={pagina.pagina} totalPaginas={pagina.totalPaginas} aoMudar={mudarPagina} />
          </>
        )}
        </div>
      </div>
    </main>
  )
}

export default Catalogo
