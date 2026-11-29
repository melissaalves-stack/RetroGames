const classesPorCondicao = {
  Novo: 'selo-novo',
  Usado: 'selo-usado',
  Recondicionado: 'selo-recondicionado',
}

function SeloCondicao({ condicao }) {
  return <span className={`selo ${classesPorCondicao[condicao] ?? ''}`}>{condicao}</span>
}

export default SeloCondicao
