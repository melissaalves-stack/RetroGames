# NostalBit — frontend

Vitrine da loja NostalBit, feita com React + Vite + Bootstrap 5 + Axios.

## Como rodar

1. Suba a API (`RetroGames.WebApi`) no perfil `http`, que responde em `http://localhost:5005`.
2. Nesta pasta:

```bash
npm install
npm run dev
```

3. Abra `http://localhost:5173` (a API só libera CORS para esta porta).

Para apontar para outro endereço da API, crie `.env.local` nesta pasta com:

```
VITE_API_URL=http://localhost:5005/api
```

## Organização

| Pasta | Conteúdo |
| --- | --- |
| `src/services` | Instância do Axios e chamadas da API (`/api/Jogo`, `/api/Plataforma`, `/api/Genero`) |
| `src/components` | Barra de navegação, destaque, filtros, cartão de jogo, paginação e modal de detalhe |
| `src/utils` | Formatação de preço e dados visuais das capas |
| `src/index.css` | Tema NostalBit sobre as variáveis do Bootstrap |

O catálogo do script `database/004_nostalbit_catalogo.sql` precisa estar carregado
para aparecerem os jogos dos anos 80 e o gênero "Coleção Romário".
