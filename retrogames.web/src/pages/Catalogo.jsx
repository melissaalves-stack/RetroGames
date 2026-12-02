import { useSearchParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import CartaoJogo from '../components/CartaoJogo'
import Destaque from '../components/Destaque'
import FiltrosCatalogo from '../components/FiltrosCatalogo'
import Paginacao from '../components/Paginacao'
import { listarGeneros, listarJogos, listarPlataformas } from '../services/catalogoService'
import { NOME_GENERO_PROFESSOR } from '../utils/formatacao'

const TAMANHO_PAGINA = 12

function rolarParaCatalogo() {
  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })
}

function Catalogo() {
  const [parametros, definirParametros] = useSearchParams()
  const filtro = useMemo(() => ({
    busca: parametros.get('busca') ?? '',
    idPlataforma: parametros.get('idPlataforma') ?? '',
    idGenero: parametros.get('idGenero') ?? '',
    pagina: Math.max(1, parseInt(parametros.get('pagina'), 10) || 1),
  }), [parametros])
  // O resultado guarda o filtro que o gerou. Enquanto for diferente do
  // filtro atual, a listagem está carregando.
  const [resultado, setResultado] = useState({ filtro: null, pagina: null, erro: null })
  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])

  // Plataformas e gêneros alimentam os filtros; carregam uma vez só.
  useEffect(() => {
    let ativo = true
    Promise.all([listarPlataformas(), listarGeneros()])
      .then(([listaPlataformas, listaGeneros]) => {
        if (!ativo) return
        setPlataformas(listaPlataformas)
        setGeneros(listaGeneros)
      })
      .catch(() => {
        // Sem as listas, os filtros ficam só com "Todas/Todos".
        // O erro de conexão já aparece na listagem de jogos.
      })
    return () => {
      ativo = false
    }
  }, [])

  // Recarrega os jogos sempre que o filtro muda.
  useEffect(() => {
    let ativo = true
    listarJogos({ ...filtro, tamanhoPagina: TAMANHO_PAGINA })
      .then((pagina) => ativo && setResultado({ filtro, pagina, erro: null }))
      .catch((erro) => ativo && setResultado({ filtro, pagina: null, erro: erro.message }))
    return () => {
      ativo = false
    }
  }, [filtro])

  const carregando = resultado.filtro !== filtro
  const pagina = resultado.pagina
  const generoProfessor = generos.find((g) => g.nome === NOME_GENERO_PROFESSOR)

  function salvarFiltro(dados) {
    definirParametros(Object.fromEntries(Object.entries(dados).filter(([, valor]) => valor)), { replace: true })
  }

  function aplicarFiltro(mudancas) {
    salvarFiltro({ ...filtro, ...mudancas, pagina: 1 })
  }

  function mudarPagina(novaPagina) {
    salvarFiltro({ ...filtro, pagina: novaPagina })
    rolarParaCatalogo()
  }

  function verColecaoRomario() {
    aplicarFiltro({ busca: '', idPlataforma: '', idGenero: String(generoProfessor.id) })
    rolarParaCatalogo()
  }

  return (
    <>
      <Destaque aoVerColecao={verColecaoRomario} colecaoDisponivel={Boolean(generoProfessor)} />

      <main className="container catalogo" id="catalogo">
        <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-4">
          <h2 className="titulo-secao">{String(generoProfessor?.id) === filtro.idGenero ? NOME_GENERO_PROFESSOR : "Catálogo"}</h2>
          {pagina && !resultado.erro && (
            <span className="contador">
              {pagina.totalItens} {pagina.totalItens === 1 ? 'jogo encontrado' : 'jogos encontrados'}
            </span>
          )}
        </div>

        <FiltrosCatalogo key={filtro.busca}
          filtro={filtro}
          plataformas={plataformas}
          generos={generos}
          aoFiltrar={aplicarFiltro}
        />

        {!carregando && resultado.erro && (
          <div className="alert alert-danger mt-4" role="alert">{resultado.erro}</div>
        )}

        {!pagina && carregando && (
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
                    <CartaoJogo jogo={jogo} />
                  </div>
                ))}
              </div>
            )}

            <Paginacao pagina={pagina.pagina} totalPaginas={pagina.totalPaginas} aoMudar={mudarPagina} />
          </>
        )}
      </main>

    </>
  )
}

export default Catalogo
