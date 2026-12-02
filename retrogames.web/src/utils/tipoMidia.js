export function tipoMidia(plataforma) {
  if (/playstation 2|xbox/i.test(plataforma)) return 'DVD-ROM'
  if (/playstation|saturn/i.test(plataforma)) return 'CD-ROM'
  if (/turbografx/i.test(plataforma)) return 'HuCard'
  return 'Cartucho'
}
