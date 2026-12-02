using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class ItemPedidoRepository(RepositoryConfig config) : RepositoryBase(config), IItemPedidoRepository
{
    public async Task InserirAsync(int idPedido, ItemPedido item)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, """
            INSERT INTO tb_item_pedido (qt_item, vl_unitario, co_pedido, co_jogo)
            VALUES (@quantidade, @valor, @pedido, @jogo)
            """);
        AdicionarParametro(comando, "@quantidade", item.Quantidade);
        AdicionarParametro(comando, "@valor", item.ValorUnitario);
        AdicionarParametro(comando, "@pedido", idPedido);
        AdicionarParametro(comando, "@jogo", item.IdJogo);
        await ExecutarGravacaoAsync(comando);
    }

    public async Task<List<ItemPedido>> ListarAsync(int idPedido)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, """
            SELECT co_seq_item_pedido, qt_item, vl_unitario, co_pedido, co_jogo
            FROM tb_item_pedido WHERE co_pedido = @pedido ORDER BY co_seq_item_pedido
            """);
        AdicionarParametro(comando, "@pedido", idPedido);
        await using var leitor = await comando.ExecuteReaderAsync();
        var itens = new List<ItemPedido>();
        while (await leitor.ReadAsync())
        {
            itens.Add(new ItemPedido
            {
                Id = leitor.GetInt32(0),
                Quantidade = leitor.GetInt32(1),
                ValorUnitario = leitor.GetDecimal(2),
                IdPedido = leitor.GetInt32(3),
                IdJogo = leitor.GetInt32(4)
            });
        }
        return itens;
    }
}
