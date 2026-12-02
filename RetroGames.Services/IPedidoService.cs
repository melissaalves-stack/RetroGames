using RetroGames.Model.Model;

namespace RetroGames.Services;

public interface IPedidoService
{
    Task<List<Pedido>> ListarAsync(int? idUsuario);
    Task<List<SituacaoPedido>> ListarSituacoesAsync();
    Task<PedidoDetalheServiceModel> BuscarAsync(int id, int? idUsuario);
    Task<PedidoDetalheServiceModel> InserirAsync(int idUsuario, List<ItemCompraServiceModel> compra);
    Task AlterarSituacaoAsync(int id, int idSituacao);
}
