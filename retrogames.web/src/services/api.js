import axios from 'axios'

// Endereço da API. Por padrão é o perfil "http" do launchSettings.json (porta 5005).
// Para usar outro endereço, crie retrogames.web/.env.local com VITE_API_URL=...
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5005/api',
  timeout: 10000,
})

// Toda resposta da API vem no envelope { responseCode, data, errorMessage }.
// Esta função devolve só o "data" ou lança um Error com a mensagem da API.
export async function lerDados(requisicao) {
  try {
    const resposta = await requisicao
    return resposta.data.data
  } catch (erro) {
    const mensagemDaApi = erro.response?.data?.errorMessage
    if (mensagemDaApi) throw new Error(mensagemDaApi, { cause: erro })
    if (!erro.response) {
      throw new Error('Não foi possível falar com a API. Confira se ela está rodando.', { cause: erro })
    }
    throw new Error('Ocorreu um erro inesperado. Tente novamente.', { cause: erro })
  }
}

export default api
