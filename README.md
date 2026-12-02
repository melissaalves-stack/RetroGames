# RetroGames

Loja didática de jogos retrô em mídia física. A abertura oferece login e entrada como visitante. O catálogo público inclui a Coleção Romário, busca, filtros, quiz, comparação e inspeção interativa de cartuchos e estojos. A administração permite manter jogos, plataformas e gêneros e gerenciar pedidos.

## Ambiente local

Use .NET 10, Node.js 22 LTS e MySQL 8. Crie um banco chamado `retrogames` com codificação `utf8mb4`. No banco novo, execute, em ordem, os scripts abaixo.

| Script | Finalidade |
| --- | --- |
| `001_criar_tabelas.sql` | Estrutura inicial do catálogo e usuários |
| `002_inserir_dados.sql` | Dados iniciais, perfis e coleção original |
| `004_nostalbit_catalogo.sql` | Coleção Romário e jogos dos anos 80 |
| `005_compras.sql` | Estrutura de pedidos e situações |
| `006_alinhar_colunas.sql` | Alinha os tamanhos dos campos à especificação |

O script 003 contém consultas e exemplos auxiliares. Em um banco existente, confira os scripts que já foram aplicados. Antes da migração 006, confira se os nomes de plataformas e fabricantes têm até 80 caracteres e as descrições de jogos têm até 1000.

Copie `.env.example` para `.env` na raiz e preencha a conexão MySQL e as credenciais do administrador inicial. A API cria a conta na primeira execução com o e-mail informado e guarda a senha como hash.

```sh
dotnet run --project RetroGames.WebApi
```

Em outro terminal:

```sh
cd retrogames.web
npm ci
npm run dev
```

Abra [RetroGames](http://localhost:5173) ou [Swagger](http://localhost:5080/swagger). O Vite encaminha `/api` ao ASP.NET Core na porta 5080. A sessão usa um cookie da mesma origem.

## Fluxos para demonstrar

- Abra a Coleção Romário, aplique os filtros e compartilhe a URL. Selecione um jogo e arraste a mídia para girar ou use as setas do teclado dentro da área de inspeção. Para discos, use Abrir estojo.
- Abra o quiz para receber até três recomendações disponíveis dentro do orçamento escolhido. Em Comparar, selecione dois jogos para ver preço, plataforma, condição, mídia, gênero e estoque lado a lado.
- Entre com o administrador do `.env` e experimente incluir, alterar e desativar jogos, manter plataformas e gêneros e alterar a situação de pedidos.
- Crie uma conta de cliente, adicione um jogo disponível ao carrinho e finalize. O pedido registra o preço da compra. O estoque só é baixado se todos os itens do pedido puderem ser atendidos.
- Faça logout e confira que as operações de administração exigem autenticação. Um cliente autenticado só vê os próprios pedidos.

## Organização

- `RetroGames.Repository` contém SQL parametrizado com MySqlConnector.
- `RetroGames.Services` aplica as regras e conduz as transações de cadastro de jogos e compras.
- `RetroGames.WebApi` contém controllers, validação, sessão por cookie e envelopes.
- `retrogames.web/src/pages` contém as páginas React. A inspeção usa eventos de ponteiro e transformações CSS.
- `retrogames.web/src/utils/capas.json` registra as fontes e edições das capas de referência da Coleção Romário. As capas ilustram as edições e os modelos de mídia são representações visuais.

Execute `dotnet test` na raiz e `npm run lint` e `npm run build` em `retrogames.web`.
