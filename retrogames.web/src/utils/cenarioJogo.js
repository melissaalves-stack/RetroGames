const cenarios = [
  { classe: 'espaco', nomes: /metroid|space|galaga|cosmic|star fox|moon|lunar|asteroid/i },
  { classe: 'corrida', nomes: /racing|race|outrun|out run|excitebike|enduro|mario kart|hang.on|rali|f-zero/i, generos: ['Corrida', 'Esporte'] },
  { classe: 'floresta', nomes: /zelda|banjo|altered beast|golden axe|chrono|fantasy|phan[t]?asy|wonder boy|pitfall/i, generos: ['Aventura', 'RPG'] },
  { classe: 'cidade', nomes: /metal gear|resident|streets|shinobi|castlevania|strider|sonic/i, generos: ['Ação', 'Luta'] },
  { classe: 'puzzle', nomes: /tetris|puzzle|columns|puyo|dr. mario/i, generos: ['Puzzle', 'Quebra-cabeça', 'Estratégia'] },
  { classe: 'jardim', nomes: /jardim|pokémon|pokemon|kirby|mario|donkey kong/i, generos: ['Plataforma'] },
]

export function cenarioJogo(jogo) {
  const generos = jogo.nomesGeneros ?? jogo.generos?.map((genero) => genero.nome) ?? []
  const cenario = cenarios.find(({ nomes }) => nomes.test(jogo.nome))
    ?? cenarios.find((item) => item.generos?.some((genero) => generos.includes(genero)))
  if (cenario) return cenario.classe

  const indice = [...jogo.nome].reduce((total, letra) => total + letra.codePointAt(0), 0) % cenarios.length
  return cenarios[indice].classe
}
