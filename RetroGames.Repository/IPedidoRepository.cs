using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IPedidoRepository
{
    Task<int> InserirAsync(Pedido pedido);
    Task<List<Pedido>> ListarAsync(int? idUsuario, int? id = null);
    Task AlterarSituacaoAsync(int id, int idSituacao);
}
