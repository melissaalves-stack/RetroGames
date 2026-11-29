const formatadorPreco = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarPreco(valor) {
  return formatadorPreco.format(valor)
}

// Cor da "etiqueta" do cartucho de cada plataforma, para a capa dos cards.
const coresPlataforma = {
  'Atari 2600': '#ff7a18',
  NES: '#ff2e4d',
  'Master System': '#2f7bff',
  'TurboGrafx-16': '#ffb800',
  'Mega Drive': '#00b3ff',
  'Super Nintendo': '#a46bff',
  'Game Boy': '#9bdc28',
  'Nintendo 64': '#00d68f',
  PlayStation: '#c0c7d6',
  'Sega Saturn': '#6a7dff',
}

export function corDaPlataforma(nomePlataforma) {
  return coresPlataforma[nomePlataforma] ?? '#39ff88'
}

// Até três letras para a capa: "Super Mario Bros." -> "SMB".
export function siglaDoJogo(nome) {
  const palavras = nome
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((p) => p && !['the', 'of', 'in', 'de', 'da', 'do'].includes(p.toLowerCase()))

  if (palavras.length === 1) return palavras[0].slice(0, 3).toUpperCase()
  return palavras.slice(0, 3).map((p) => p[0]).join('').toUpperCase()
}

export const NOME_GENERO_PROFESSOR = 'Coleção Romário'
