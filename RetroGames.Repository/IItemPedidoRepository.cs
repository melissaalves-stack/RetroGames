using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IItemPedidoRepository
{
    Task InserirAsync(int idPedido, ItemPedido item);
    Task<List<ItemPedido>> ListarAsync(int idPedido);
}
