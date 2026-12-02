const formatadorPreco = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarPreco(valor) {
  return formatadorPreco.format(valor)
}

export const NOME_GENERO_PROFESSOR = 'Coleção Romário'
