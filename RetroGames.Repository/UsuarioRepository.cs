using RetroGames.Model.Model;

namespace RetroGames.Repository;

public class UsuarioRepository(RepositoryConfig config) : RepositoryBase(config), IUsuarioRepository
{
    public async Task<Usuario?> BuscarPorEmailAsync(string email)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, """
            SELECT co_seq_usuario, no_usuario, ds_email, ds_senha_hash, st_ativo, dt_cadastro, co_perfil
            FROM tb_usuario WHERE ds_email = @email
            """);
        AdicionarParametro(comando, "@email", email);
        await using var leitor = await comando.ExecuteReaderAsync();
        if (!await leitor.ReadAsync()) return null;

        return new Usuario
        {
            Id = leitor.GetInt32(0),
            Nome = leitor.GetString(1),
            Email = leitor.GetString(2),
            SenhaHash = leitor.GetString(3),
            Ativo = leitor.GetBoolean(4),
            DataCadastro = leitor.GetDateTime(5),
            IdPerfil = leitor.GetInt32(6)
        };
    }

    public async Task<int> InserirAsync(Usuario usuario)
    {
        await using var conexao = await CriarConexaoAsync();
        await using var comando = CriarComando(conexao, """
            INSERT INTO tb_usuario (no_usuario, ds_email, ds_senha_hash, st_ativo, dt_cadastro, co_perfil)
            VALUES (@nome, @email, @senhaHash, @ativo, @dataCadastro, @idPerfil)
            """);
        AdicionarParametro(comando, "@nome", usuario.Nome);
        AdicionarParametro(comando, "@email", usuario.Email);
        AdicionarParametro(comando, "@senhaHash", usuario.SenhaHash);
        AdicionarParametro(comando, "@ativo", usuario.Ativo);
        AdicionarParametro(comando, "@dataCadastro", usuario.DataCadastro);
        AdicionarParametro(comando, "@idPerfil", usuario.IdPerfil);
        return await ExecutarGravacaoAsync(comando);
    }
}
