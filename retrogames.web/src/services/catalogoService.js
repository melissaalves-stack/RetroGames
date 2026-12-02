import api, { lerDados } from './api'
import { normalizarAcentosCatalogo } from '../utils/acentosCatalogo'

// O marcador legado permanece nos bancos que já receberam a carga original.
const generoVisivel = (nome) => nome !== 'Coleção Romário'

// GET /api/Jogo?busca=&idPlataforma=&idGenero=&pagina=&tamanhoPagina=
// Devolve { itens, pagina, tamanhoPagina, totalItens, totalPaginas }.
export function listarJogos({ busca, idPlataforma, idGenero, idCondicaoJogo, precoMaximo, pagina, tamanhoPagina, incluirInativos }) {
  const params = { pagina, tamanhoPagina, incluirInativos }
  if (busca) params.busca = busca
  if (idPlataforma) params.idPlataforma = idPlataforma
  if (idGenero) params.idGenero = idGenero
  if (idCondicaoJogo) params.idCondicaoJogo = idCondicaoJogo
  if (precoMaximo !== '' && precoMaximo != null) params.precoMaximo = precoMaximo

  return lerDados(api.get('/Jogo', { params })).then(normalizarAcentosCatalogo).then((pagina) => ({
    ...pagina,
    itens: pagina.itens.map((jogo) => ({ ...jogo, nomesGeneros: jogo.nomesGeneros.filter(generoVisivel) })),
  }))
}

// GET /api/Jogo/{id}
export function buscarJogo(id) {
  return lerDados(api.get(`/Jogo/${id}`)).then(normalizarAcentosCatalogo).then((jogo) => ({
    ...jogo,
    generos: jogo.generos.filter(({ nome }) => generoVisivel(nome)),
  }))
}

// GET /api/Plataforma
export function listarPlataformas() {
  return lerDados(api.get('/Plataforma')).then(normalizarAcentosCatalogo)
}

// GET /api/Genero
export function listarGeneros() {
  return lerDados(api.get('/Genero')).then(normalizarAcentosCatalogo).then((lista) => lista.filter(({ nome }) => generoVisivel(nome)))
}

export const autenticacaoApi = {
  eu: () => lerDados(api.get('/Autenticacao/eu')),
  entrar: (dados) => lerDados(api.post('/Autenticacao/login', dados)),
  sair: () => lerDados(api.post('/Autenticacao/logout')),
}

export const plataformaApi = {
  salvar: (dados, id) => lerDados(id ? api.put(`/Plataforma/${id}`, dados) : api.post('/Plataforma', dados)),
  excluir: (id) => lerDados(api.delete(`/Plataforma/${id}`)),
}

export const jogoApi = {
  salvar: (dados, id) => lerDados(id ? api.put(`/Jogo/${id}`, dados) : api.post('/Jogo', dados)),
  desativar: (id) => lerDados(api.delete(`/Jogo/${id}`)),
}

export function listarCondicoes() {
  return lerDados(api.get('/CondicaoJogo')).then(normalizarAcentosCatalogo)
}

export const comprasApi = {
  cadastrar: (dados) => lerDados(api.post('/Autenticacao/cadastrar', dados)),
  pedir: (itens) => lerDados(api.post('/Pedido', { itens })),
  meus: () => lerDados(api.get('/Pedido/meus')),
  todos: () => lerDados(api.get('/Pedido')),
  buscar: (id) => lerDados(api.get(`/Pedido/${id}`)),
  situacoes: () => lerDados(api.get('/SituacaoPedido')),
  atualizarSituacao: (id, idSituacaoPedido) => lerDados(api.put(`/Pedido/${id}/situacao`, { idSituacaoPedido })),
}

export const generoApi = {
  salvar: (dados, id) => lerDados(id ? api.put(`/Genero/${id}`, dados) : api.post('/Genero', dados)),
  excluir: (id) => lerDados(api.delete(`/Genero/${id}`)),
}

export async function listarCatalogoCompleto() {
  const primeiro = await listarJogos({ pagina: 1, tamanhoPagina: 100 })
  const jogos = [...primeiro.itens]
  for (let pagina = 2; pagina <= primeiro.totalPaginas; pagina++) {
    const resposta = await listarJogos({ pagina, tamanhoPagina: 100 })
    jogos.push(...resposta.itens)
  }
  return jogos
}
