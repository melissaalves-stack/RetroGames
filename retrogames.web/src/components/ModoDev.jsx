import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const guias = [
  [/^\/(?:login|cadastrar)?$/, [
    ['sessao', 'Sessão e acesso', 'React envia as credenciais à API. O ASP.NET Core mantém a sessão em cookie HttpOnly e SameSite=Strict. O visitante pode consultar o catálogo público.'],
  ]],
  [/^\/catalogo$/, [
    ['filtros', 'Filtros e paginação', 'O React guarda os filtros na URL e o Axios consulta GET /api/Jogo. O repositório usa MySqlConnector e parâmetros SQL para filtrar e paginar no MySQL 8.'],
    ['catalogo', 'Coleção e catálogo público', 'O gênero Coleção Romário identifica os jogos da coleção. A API exclui os títulos inativos das consultas públicas.'],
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
  const [realce, definirRealce] = useState(null)
  const [aviso, definirAviso] = useState('')

  useEffect(() => {
    if (!realce || realce.pagina !== pathname) return
    const alvo = document.querySelector(`[data-dev="${realce.alvo}"]`)
    if (!alvo) return

    alvo.classList.add('dev-alvo')
    alvo.scrollIntoView({ block: 'center', behavior: 'instant' })
    return () => alvo.classList.remove('dev-alvo')
  }, [pathname, realce])

  function apontar(alvo) {
    if (!document.querySelector(`[data-dev="${alvo}"]`)) {
      definirAviso('Abra a seção ou aguarde os dados carregarem para destacar este ponto.')
      return
    }

    definirAviso('')
    definirRealce({ pagina: pathname, alvo })
  }

  return (
    <aside className="modo-dev" aria-label="Modo Dev">
      <header>
        <strong>Modo Dev</strong>
        <button type="button" className="btn btn-sm btn-outline-light" onClick={fechar}>Fechar</button>
      </header>
      <p className="dev-fluxo">React + Vite + Bootstrap → Axios → API .NET 10 → Serviços → Repositórios → MySQL 8</p>
      <details>
        <summary>Arquitetura e testes</summary>
        <p>Controllers recebem HTTP e devolvem envelopes JSON. Serviços aplicam regras de negócio. Repositórios acessam o banco com MySqlConnector. A solução inclui testes unitários com xUnit e Moq.</p>
      </details>
      <ul key={pathname}>
        {notas.map(([alvo, titulo, texto]) => (
          <li key={alvo}>
            <button type="button" className="dev-nota" onClick={() => apontar(alvo)}
              aria-pressed={realce?.pagina === pathname && realce.alvo === alvo}>
              <strong>↗ {titulo}</strong><span>{texto}</span>
            </button>
          </li>
        ))}
      </ul>
      {aviso && <p role="status">{aviso}</p>}
    </aside>
  )
}
