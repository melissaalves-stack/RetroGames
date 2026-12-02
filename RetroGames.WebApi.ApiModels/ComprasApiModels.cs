namespace RetroGames.WebApi.ApiModels;

public record CadastrarUsuarioRequestApiModel(string Nome, string Email, string Senha);
public record ItemPedidoRequestApiModel(int IdJogo, int Quantidade);
public record InserirPedidoRequestApiModel(List<ItemPedidoRequestApiModel> Itens);
public record AlterarSituacaoPedidoRequestApiModel(int IdSituacaoPedido);

public record ListarPedidoResponseApiModel(int Id, DateTime Data, decimal Total, int IdUsuario, int IdSituacaoPedido);
public record ItemPedidoResponseApiModel(int IdJogo, int Quantidade, decimal ValorUnitario);
public record DetalhePedidoResponseApiModel(int Id, DateTime Data, decimal Total, int IdSituacaoPedido,
    List<ItemPedidoResponseApiModel> Itens);
public record ListarSituacaoPedidoResponseApiModel(int Id, string Descricao);
