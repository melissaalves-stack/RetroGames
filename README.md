# RetroGames

Loja didática de jogos retrô em mídia física. A abertura oferece login e entrada como visitante. O catálogo público inclui uma vitrine interativa, busca, filtros, quiz, comparação e inspeção interativa de cartuchos e estojos. A administração permite manter jogos, plataformas e gêneros e gerenciar pedidos.

## Rodar localmente

Instale [Git](https://git-scm.com/downloads), o [SDK do .NET 10](https://dotnet.microsoft.com/download/dotnet/10.0), [Node.js 22 LTS](https://nodejs.org/en/download) e [MySQL Community Server 8](https://dev.mysql.com/downloads/mysql/) com o cliente de linha de comando. No Linux, siga as instruções de instalação da sua distribuição. O MySQL Workbench é opcional.

### 1. Clonar a branch de entrega

Os comandos abaixo funcionam no PowerShell do Windows e no terminal Linux. Rode na pasta onde você quer baixar o projeto.

```sh
git clone --branch retrogames-entrega --single-branch https://github.com/melissaalves-stack/RetroGames.git
cd RetroGames
git branch --show-current
dotnet --list-sdks
node --version
```

Confira se a branch é `retrogames-entrega` e se a lista de SDKs contém uma versão `10.0.x`. Se já tem o projeto clonado nessa branch, entre na pasta e rode `git pull --ff-only`.

### 2. Preparar o banco e criar a senha do usuário da aplicação

Faça esta etapa uma vez, na primeira configuração de um banco vazio. Se o seu `.env` já aponta para um banco configurado, vá direto para **Abrir o projeto depois da primeira configuração**.

Abra o cliente MySQL a partir da raiz do repositório. Use a senha do usuário administrador do **MySQL**, definida na instalação do servidor. A senha do painel do RetroGames será definida em outra etapa.

**Windows (PowerShell)**

```powershell
Get-Service -Name '*mysql*'
```

Se o serviço `MySQL80` estiver parado, rode `Start-Service -Name MySQL80` em um PowerShell aberto como administrador. Use o nome exibido pelo comando acima se ele for diferente. Para entrar no cliente:

```powershell
mysql.exe --default-character-set=utf8mb4 -u root -p
```

Se o PowerShell não reconhecer `mysql.exe`, use o caminho do executável instalado. Exemplo para MySQL Server 8.0:

```powershell
& 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe' --default-character-set=utf8mb4 -u root -p
```

**Linux**

```sh
sudo systemctl start mysql
mysql --default-character-set=utf8mb4 -u root -p
```

Se sua distribuição usa o serviço `mysqld`, rode `sudo systemctl start mysqld`. Se o usuário `root` foi configurado para autenticação pelo socket do sistema, entre com `sudo mysql --default-character-set=utf8mb4`.

**No prompt `mysql>` (Windows ou Linux)**

No comando `CREATE USER`, substitua `SUA_SENHA_DO_BANCO` por uma senha nova e guarde-a para o `.env`. Se pretende usar outro nome de banco, ajuste também `USE`, `GRANT` e o `.env`.

```sql
CREATE DATABASE retrogames CHARACTER SET utf8mb4;
CREATE USER 'retrogames_app'@'127.0.0.1' IDENTIFIED BY 'SUA_SENHA_DO_BANCO';
GRANT SELECT, INSERT, UPDATE, DELETE ON retrogames.* TO 'retrogames_app'@'127.0.0.1';
USE retrogames;

SOURCE database/001_criar_tabelas.sql;
SOURCE database/002_inserir_dados.sql;
SOURCE database/004_nostalbit_catalogo.sql;
SOURCE database/005_compras.sql;
SOURCE database/006_alinhar_colunas.sql;

SHOW TABLES;
exit
```

Devem aparecer dez tabelas. Execute os scripts na ordem indicada. O `003` contém consultas auxiliares. Se o banco já existe ou algum script falhar, confira quais scripts foram aplicados antes de continuar, pois os dados iniciais não devem ser importados duas vezes.

No Workbench, você pode executar os mesmos comandos SQL de criação do banco e do usuário. Para importar, selecione o banco, abra cada arquivo `.sql` e execute na mesma ordem.

### 3. Criar o arquivo .env

**Windows (PowerShell)**

```powershell
Copy-Item .env.example .env
notepad .env
```

**Linux**

```sh
cp .env.example .env
nano .env
```

Preencha o `.env` da raiz. Use a senha real criada no MySQL em `Pwd` e escolha outra senha para entrar no painel.

```dotenv
ConnectionStrings__Default="Server=127.0.0.1;Port=3306;Database=retrogames;Uid=retrogames_app;Pwd=SUA_SENHA_DO_BANCO;"
AdminInicial__Email="admin@example.com"
AdminInicial__Senha="SUA_SENHA_DO_PAINEL"
```

Ao iniciar, a API cria o administrador caso o e-mail ainda não exista. Alterar a senha no `.env` depois não redefine a senha de uma conta existente. O Git ignora o `.env`.

### 4. Abrir o projeto depois da primeira configuração

Mantenha o MySQL rodando e abra dois terminais na raiz do projeto.

**Terminal 1 — API (Windows ou Linux)**

```sh
dotnet run --project RetroGames.WebApi --launch-profile http
```

**Terminal 2 — site no Windows (PowerShell)**

```powershell
cd retrogames.web
npm.cmd ci
npm.cmd run dev
```

**Terminal 2 — site no Linux**

```sh
cd retrogames.web
npm ci
npm run dev
```

O `npm ci` é necessário na primeira vez e quando o `package-lock.json` mudar. Nas outras vezes, rode só o comando `run dev` da sua plataforma.

Abra [RetroGames](http://localhost:5173) e entre com o administrador do `.env` ou explore como visitante. O [Swagger](http://localhost:5080/swagger) fica disponível durante o desenvolvimento. O Vite encaminha `/api` à porta 5080. O navegador usa a mesma origem para o site e para o cookie de sessão.

## Apresentação ao professor

Ative **Modo Dev** no rodapé. Navegue pelas telas e clique nas notas para apontar os elementos reais. O painel acompanha a navegação e explica a stack, o caminho da requisição e as regras de negócio.

Os preços são demonstrativos. Consulte a [pesquisa de preços](docs/PRECOS.md) para ver a amostra de anúncios, resultados e limites da comparação.

## Fluxos para demonstrar

- Abra o catálogo, aplique os filtros e compartilhe a URL. Selecione um jogo e arraste a mídia para girar ou use as setas do teclado dentro da área de inspeção. Para discos, use Abrir estojo.
- Abra o quiz para receber até três recomendações disponíveis dentro do orçamento escolhido. Em Comparar, selecione dois jogos para ver preço, plataforma, condição, mídia, gênero e estoque lado a lado.
- Entre com o administrador do `.env` e experimente incluir, alterar e desativar jogos, manter plataformas e gêneros e alterar a situação de pedidos.
- Crie uma conta de cliente, adicione um jogo disponível ao carrinho e finalize. O pedido registra o preço da compra. O estoque só é baixado se todos os itens do pedido puderem ser atendidos.
- Faça logout e confira que as operações de administração exigem autenticação. Um cliente autenticado só vê os próprios pedidos.

## Organização

- `RetroGames.Repository` contém SQL parametrizado com MySqlConnector.
- `RetroGames.Services` aplica as regras e conduz as transações de cadastro de jogos e compras.
- `RetroGames.WebApi` contém controllers, validação, sessão por cookie e envelopes.
- `retrogames.web/src/pages` contém as páginas React. A inspeção usa eventos de ponteiro e transformações CSS.
- `retrogames.web/src/utils/capas.json` registra as fontes e edições das capas de referência do catálogo. As capas ilustram as edições e os modelos de mídia são representações visuais.
- As fichas dos jogos de exemplo oferecem **Testar jogo no navegador**. O arquivo `retrogames.web/src/utils/jogarOnline.json` associa cada título e plataforma à página externa e informa a edição jogável.

Execute `dotnet test` na raiz e `npm run lint` e `npm run build` em `retrogames.web`.
