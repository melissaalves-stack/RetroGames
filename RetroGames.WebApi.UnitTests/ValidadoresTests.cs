using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Validators;

namespace RetroGames.WebApi.UnitTests;

public class ValidadoresTests
{
    [Fact]
    public void JogoValidoPassa()
    {
        var entrada = new GravarJogoRequestApiModel
        {
            Nome = "Jogo", AnoLancamento = 1990, Preco = 9.90m, Estoque = 0,
            IdPlataforma = 1, IdCondicaoJogo = 1, IdsGeneros = [1]
        };

        Assert.True(new JogoValidator().Validate(entrada).IsValid);
    }

    [Fact]
    public void JogoSemGeneroRetornaErroNoCampo()
    {
        var resultado = new JogoValidator().Validate(new GravarJogoRequestApiModel());

        Assert.Contains("idsGeneros", RespostasValidacao.Criar(resultado).Data!.Keys);
    }

    [Fact]
    public void PlataformaComFabricanteLongoFalha()
    {
        var entrada = new GravarPlataformaRequestApiModel
        {
            Nome = "Console", Fabricante = new string('A', 81), AnoLancamento = 1990
        };

        Assert.Contains(new PlataformaValidator().Validate(entrada).Errors,
            erro => erro.PropertyName == nameof(entrada.Fabricante));
    }

    [Theory]
    [InlineData("pessoa@example.com", true)]
    [InlineData("pessoa", false)]
    public void LoginValidaFormatoDoEmail(string email, bool esperado)
    {
        var entrada = new LoginRequestApiModel(email, "senha-de-teste");

        Assert.Equal(esperado, new LoginValidator().Validate(entrada).IsValid);
    }
}
