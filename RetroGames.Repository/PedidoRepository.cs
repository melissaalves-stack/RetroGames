using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class PedidoRepository(RepositoryConfig config) : RepositoryBase(config), IPedidoRepository
{
    private const string Colunas = "co_seq_pedido, dt_pedido, vl_total, co_usuario, co_situacao_pedido";

    public async Task<int> InserirAsync(Pedido pedido)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, """
            INSERT INTO tb_pedido (dt_pedido, vl_total, co_usuario, co_situacao_pedido)
            VALUES (@data, @total, @usuario, @situacao)
            """);
        AdicionarParametro(comando, "@data", pedido.Data);
        AdicionarParametro(comando, "@total", pedido.Total);
        AdicionarParametro(comando, "@usuario", pedido.IdUsuario);
        AdicionarParametro(comando, "@situacao", pedido.IdSituacaoPedido);
        return await ExecutarGravacaoAsync(comando);
    }

    public async Task<List<Pedido>> ListarAsync(int? idUsuario, int? id = null)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, $"""
            SELECT {Colunas} FROM tb_pedido
            WHERE (@usuario IS NULL OR co_usuario = @usuario)
              AND (@id IS NULL OR co_seq_pedido = @id)
            ORDER BY dt_pedido DESC, co_seq_pedido DESC
            """);
        AdicionarParametro(comando, "@usuario", idUsuario);
        AdicionarParametro(comando, "@id", id);
        await using var leitor = await comando.ExecuteReaderAsync();
        var pedidos = new List<Pedido>();
        while (await leitor.ReadAsync()) pedidos.Add(Mapear(leitor));
        return pedidos;
    }

    public async Task AlterarSituacaoAsync(int id, int idSituacao)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao,
            "UPDATE tb_pedido SET co_situacao_pedido = @situacao WHERE co_seq_pedido = @id");
        AdicionarParametro(comando, "@id", id);
        AdicionarParametro(comando, "@situacao", idSituacao);
        await comando.ExecuteNonQueryAsync();
    }

    private static Pedido Mapear(MySqlDataReader leitor) => new()
    {
        Id = leitor.GetInt32(0),
        Data = leitor.GetDateTime(1),
        Total = leitor.GetDecimal(2),
        IdUsuario = leitor.GetInt32(3),
        IdSituacaoPedido = leitor.GetInt32(4)
    };
}
