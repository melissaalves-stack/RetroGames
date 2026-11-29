// Mostra a primeira, a última e até duas páginas de cada lado da atual.
function montarPaginas(atual, total) {
  const paginas = []
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - atual) <= 2) {
      paginas.push(p)
    } else if (paginas[paginas.length - 1] !== '…') {
      paginas.push('…')
    }
  }
  return paginas
}

function Paginacao({ pagina, totalPaginas, aoMudar }) {
  if (totalPaginas <= 1) return null

  return (
    <nav aria-label="Páginas do catálogo" className="mt-5">
      <ul className="pagination justify-content-center paginacao">
        <li className={`page-item ${pagina === 1 ? 'disabled' : ''}`}>
          <button type="button" className="page-link" onClick={() => aoMudar(pagina - 1)} aria-label="Página anterior">
            ◄
          </button>
        </li>

        {montarPaginas(pagina, totalPaginas).map((p, indice) =>
          p === '…' ? (
            <li key={`reticencias-${indice}`} className="page-item disabled">
              <span className="page-link">…</span>
            </li>
          ) : (
            <li key={p} className={`page-item ${p === pagina ? 'active' : ''}`}>
              <button
                type="button"
                className="page-link"
                onClick={() => aoMudar(p)}
                aria-current={p === pagina ? 'page' : undefined}
              >
                {p}
              </button>
            </li>
          ),
        )}

        <li className={`page-item ${pagina === totalPaginas ? 'disabled' : ''}`}>
          <button type="button" className="page-link" onClick={() => aoMudar(pagina + 1)} aria-label="Próxima página">
            ►
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default Paginacao
