using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IJogoRepository
{
    Task<(List<Jogo> Itens, int Total)> ListarAsync(string? busca, int? idPlataforma, List<int>? idsJogos, bool incluirInativos, int pagina, int tamanhoPagina, int? idCondicaoJogo = null, decimal? precoMaximo = null);
    Task<Jogo?> BuscarPorIdAsync(int id);
    Task<int> InserirAsync(Jogo jogo);
    Task AlterarAsync(Jogo jogo);
    Task DesativarAsync(int id);
    Task<bool> BaixarEstoqueAsync(int id, int quantidade, decimal preco);
}
