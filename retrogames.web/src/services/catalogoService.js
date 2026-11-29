import api, { lerDados } from './api'

// GET /api/Jogo?busca=&idPlataforma=&idGenero=&pagina=&tamanhoPagina=
// Devolve { itens, pagina, tamanhoPagina, totalItens, totalPaginas }.
export function listarJogos({ busca, idPlataforma, idGenero, pagina, tamanhoPagina }) {
  const params = { pagina, tamanhoPagina }
  if (busca) params.busca = busca
  if (idPlataforma) params.idPlataforma = idPlataforma
  if (idGenero) params.idGenero = idGenero

  return lerDados(api.get('/Jogo', { params }))
}

// GET /api/Jogo/{id}
export function buscarJogo(id) {
  return lerDados(api.get(`/Jogo/${id}`))
}

// GET /api/Plataforma
export function listarPlataformas() {
  return lerDados(api.get('/Plataforma'))
}

// GET /api/Genero
export function listarGeneros() {
  return lerDados(api.get('/Genero'))
}
