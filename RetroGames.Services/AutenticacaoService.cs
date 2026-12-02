using Microsoft.AspNetCore.Identity;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class AutenticacaoService(IUsuarioRepository usuarios, IPasswordHasher<Usuario> hasher)
    : IAutenticacaoService
{
    public async Task<Usuario?> AutenticarAsync(string email, string senha)
    {
        var usuario = await usuarios.BuscarPorEmailAsync(email.Trim());
        if (usuario is not { Ativo: true }) return null;

        return hasher.VerifyHashedPassword(usuario, usuario.SenhaHash, senha) == PasswordVerificationResult.Failed
            ? null
            : usuario;
    }

    public async Task<Usuario> CadastrarAsync(string nome, string email, string senha)
    {
        var usuario = new Usuario
        {
            Nome = nome.Trim(),
            Email = email.Trim(),
            IdPerfil = PerfilIds.Cliente,
            DataCadastro = DateTime.Now
        };
        usuario.SenhaHash = hasher.HashPassword(usuario, senha);
        try
        {
            usuario.Id = await usuarios.InserirAsync(usuario);
            return usuario;
        }
        catch (RegistroDuplicadoException)
        {
            throw new BusinessRuleException(BusinessErrors.USUARIO_EMAIL_DUPLICADO);
        }
    }

    public async Task PrepararAdministradorAsync(string email, string senha)
    {
        email = email.Trim();
        if (await usuarios.BuscarPorEmailAsync(email) is not null) return;

        var usuario = new Usuario
        {
            Nome = "Administrador",
            Email = email,
            IdPerfil = PerfilIds.Administrador,
            DataCadastro = DateTime.Now
        };
        usuario.SenhaHash = hasher.HashPassword(usuario, senha);
        try
        {
            await usuarios.InserirAsync(usuario);
        }
        catch (RegistroDuplicadoException)
        {
            // Outra instância já cadastrou o mesmo endereço.
        }
    }
}
