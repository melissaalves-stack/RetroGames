import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 10000, withCredentials: true })

api.interceptors.response.use(undefined, (erro) => {
  if (erro.response?.status === 401) window.dispatchEvent(new Event('sessao:expirada'))
  return Promise.reject(erro)
})

export async function lerDados(requisicao) {
  try {
    const resposta = await requisicao
    return resposta.data.data
  } catch (erro) {
    const mensagem = erro.response?.data?.errorMessage ??
      (erro.response ? 'Ocorreu um erro inesperado. Tente novamente.' : 'Não foi possível falar com a API.')
    throw new Error(mensagem, { cause: erro })
  }
}

export function errosDosCampos(erro) {
  const envelope = erro.cause?.response?.data
  return envelope?.responseCode === 3 ? envelope.data : {}
}

export default api
