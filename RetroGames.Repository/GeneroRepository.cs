using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class GeneroRepository(RepositoryConfig config) : RepositoryBase(config), IGeneroRepository
{
    public async Task<List<Genero>> ListarAsync()
    {
        await using var conexao = await CriarConexaoAsync();
        const string sql = "SELECT co_seq_genero, no_genero FROM tb_genero ORDER BY no_genero";
        await using var comando = CriarComando(conexao, sql);
        await using var leitor = await comando.ExecuteReaderAsync();

        var lista = new List<Genero>();
        while (await leitor.ReadAsync())
        {
            lista.Add(new Genero
            {
                Id = leitor.GetInt32("co_seq_genero"),
                Nome = leitor.GetString("no_genero")
            });
        }
        return lista;
    }

    public async Task<Genero?> BuscarPorIdAsync(int id)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao,
            "SELECT co_seq_genero, no_genero FROM tb_genero WHERE co_seq_genero = @id");
        AdicionarParametro(comando, "@id", id);
        await using var leitor = await comando.ExecuteReaderAsync();
        return await leitor.ReadAsync() ? new Genero { Id = leitor.GetInt32(0), Nome = leitor.GetString(1) } : null;
    }

    public async Task<int> InserirAsync(Genero genero)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, "INSERT INTO tb_genero (no_genero) VALUES (@nome)");
        AdicionarParametro(comando, "@nome", genero.Nome);
        return await ExecutarGravacaoAsync(comando);
    }

    public async Task AlterarAsync(Genero genero)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, "UPDATE tb_genero SET no_genero = @nome WHERE co_seq_genero = @id");
        AdicionarParametro(comando, "@id", genero.Id);
        AdicionarParametro(comando, "@nome", genero.Nome);
        await ExecutarGravacaoAsync(comando);
    }

    public async Task ExcluirAsync(int id)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, "DELETE FROM tb_genero WHERE co_seq_genero = @id");
        AdicionarParametro(comando, "@id", id);
        try
        {
            await comando.ExecuteNonQueryAsync();
        }
        catch (MySqlException erro) when (erro.Number == 1451)
        {
            throw new RegistroComDependentesException(erro);
        }
    }
}
