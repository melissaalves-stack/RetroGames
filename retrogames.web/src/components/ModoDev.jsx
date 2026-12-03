import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const guias = [
  [/^\/(?:login|cadastrar)?$/, [
    ['sessao', 'Sessão e acesso', 'React envia as credenciais à API. O ASP.NET Core mantém a sessão em cookie HttpOnly e SameSite=Strict. O visitante pode consultar o catálogo público.'],
  ]],
  [/^\/catalogo$/, [
    ['plataforma', 'Filtro de plataforma', 'A seleção altera idPlataforma na URL. O Axios envia o filtro para a API e o catálogo refaz a consulta.'],
    ['busca', 'GET /api/Jogo', 'Ao enviar a busca, o controller recebe os parâmetros e chama o serviço de jogos. A resposta traz responseCode, data e errorMessage.'],
    ['resultados', 'Visibilidade dos jogos', 'A consulta pública inclui os jogos ativos. A API considera o perfil autenticado para permitir ao administrador consultar inativos.'],
    ['filtros', 'Consulta ao banco', 'O React guarda os filtros na URL e o Axios consulta GET /api/Jogo. O repositório usa MySqlConnector e parâmetros SQL para filtrar e paginar no MySQL 8.'],
  ]],
  [/^\/jogos\//, [
    ['midia', 'Inspeção da mídia', 'Eventos de ponteiro e teclado controlam a rotação. Faces, arestas e o estojo são montados com transformações CSS 3D.'],
    ['compra', 'Preço e disponibilidade', 'O cliente vê o preço e o estoque atuais. O serviço de pedidos confere esses dados no banco ao finalizar a compra.'],
  ]],
  [/^\/quiz$/, [
    ['quiz', 'Recomendações do catálogo', 'As respostas pontuam estilo, mídia e época. O quiz limita os resultados a itens em estoque dentro do orçamento e retorna até três sugestões.'],
  ]],
  [/^\/comparar$/, [
    ['comparacao', 'Comparação de dois jogos', 'A seleção fica no estado do React. A mesma consulta do catálogo fornece plataforma, preço, gênero, condição e estoque para os dois jogos.'],
  ]],
  [/^\/(?:carrinho|pedidos)/, [
    ['pedido', 'Estoque e histórico de compras', 'O serviço usa uma transação para registrar o pedido e baixar o estoque. O preço unitário fica salvo no pedido. Duas compras concorrentes não podem levar a última unidade.'],
  ]],
  [/^\/admin\//, [
    ['administracao', 'Autorização e validação', 'A rota protege a navegação e a API também exige perfil de administrador. FluentValidation valida a entrada. Jogos são desativados, e plataformas e gêneros vinculados não podem ser excluídos.'],
  ]],
]

export default function ModoDev({ fechar }) {
  const { pathname } = useLocation()
  const notas = guias.find(([rotas]) => rotas.test(pathname))?.[1] ?? []
  const [aba, definirAba] = useState('Consulta')
  const [realce, definirRealce] = useState(null)
  const [aviso, definirAviso] = useState('')

  useEffect(() => {
    if (!realce || realce.pagina !== pathname) return
    const alvo = document.querySelector(`[data-dev="${realce.alvo}"]`)
    if (!alvo) return

    alvo.dataset.ponto = realce.numero
    alvo.classList.add('dev-alvo')
    alvo.scrollIntoView({ block: 'center', behavior: 'instant' })
    return () => { alvo.classList.remove('dev-alvo'); delete alvo.dataset.ponto }
  }, [pathname, realce])

  function apontar(alvo, numero) {
    if (!document.querySelector(`[data-dev="${alvo}"]`)) {
      definirAviso('Abra a seção ou aguarde os dados carregarem para destacar este ponto.')
      return
    }

    definirAviso('')
    definirRealce({ pagina: pathname, alvo, numero })
  }

  return (
    <aside className="modo-dev" aria-label="Modo Dev">
      <header>
        <strong>{pathname === '/catalogo' ? 'Por dentro do catálogo' : 'Modo Dev'}</strong>
        <button type="button" className="btn btn-sm btn-outline-dark" onClick={fechar}>Fechar</button>
      </header>
      <div className="dev-abas" role="group" aria-label="Assunto">
        {['Consulta', 'Regras', 'Sessão'].map((nome) => (
          <button key={nome} type="button" aria-pressed={aba === nome} onClick={() => {
            definirAba(nome); definirRealce(null); definirAviso('')
          }}>{nome}</button>
        ))}
      </div>
      {aba === 'Consulta' && <ol className="dev-lista">
        {notas.map(([alvo, titulo, texto], indice) => (
          <li key={alvo}>
            <button type="button" className="dev-nota" onClick={() => apontar(alvo, indice + 1)}
              aria-pressed={realce?.pagina === pathname && realce.alvo === alvo}>
              <strong>{indice + 1} ↗ {titulo}</strong><span>{texto}</span>
            </button>
          </li>
        ))}
      </ol>}
      {aba === 'Regras' && <div className="dev-texto">
        <h3>Quem decide o quê?</h3>
        <p>FluentValidation verifica o formato dos dados de entrada. O serviço aplica as regras de negócio e identifica conflitos, como nomes duplicados.</p>
        <p>Na compra, o serviço verifica o estoque e registra o pedido e seus itens em uma transação. O preço unitário gravado preserva o histórico.</p>
      </div>}
      {aba === 'Sessão' && <div className="dev-texto">
        <h3>Do login à administração</h3>
        <p>O ASP.NET Core verifica o hash da senha e emite um cookie HttpOnly com SameSite=Strict. Ao abrir o site, o React consulta GET /api/Autenticacao/eu.</p>
        <p>O visitante acessa as consultas públicas. As gravações administrativas exigem a política de administrador na API. Uma compra exige sessão autenticada.</p>
      </div>}
      <p className="dev-fluxo">React → Axios → API .NET 10 → Service → Repository → MySQL 8</p>
      {aviso && <p role="status">{aviso}</p>}
    </aside>
  )
}
