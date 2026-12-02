const artes = {
  'Super Nintendo|Super Mario World': {
    tema: 'mario',
    personagem: 'mario-yoshi.webp',
    descricao: 'Mario com capa montado em Yoshi',
    fonte: 'https://www.mariowiki.com/File:SMW_Caped_Mario_Yoshi_Artwork.png',
  },
  'Nintendo 64|Banjo-Kazooie': {
    tema: 'banjo',
    personagem: 'banjo.webp',
    descricao: 'Banjo e Kazooie',
    fonte: 'https://www.smashbros.com/assets_v2/img/fighter/banjo_and_kazooie/main.png',
  },
  'Mega Drive|Sonic the Hedgehog': {
    tema: 'sonic',
    personagem: 'sonic.webp',
    descricao: 'Sonic',
    fonte: 'https://www.smashbros.com/en_US/fighter/38.html',
  },
  'Mega Drive|Altered Beast': { tema: 'altered-beast' },
}

export function arteJogo(jogo) {
  return artes[`${jogo.nomePlataforma}|${jogo.nome}`]
}
