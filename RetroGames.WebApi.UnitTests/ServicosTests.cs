using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests;

public class ServicosTests
{
    [Fact]
    public async Task DetalhePublicoDeJogoInativoRetornaNaoEncontrado()
    {
        var jogos = new Mock<IJogoRepository>();
        jogos.Setup(repo => repo.BuscarPorIdAsync(1)).ReturnsAsync(new Jogo { Id = 1, Ativo = false });
        var repositorios = new Mock<IRepositorySet>();
        repositorios.SetupGet(repo => repo.Jogo).Returns(jogos.Object);

        var falha = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            new JogoService(repositorios.Object).BuscarPorIdAsync(1));

        Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO, falha.Erro);
    }

    [Fact]
    public async Task PlataformaComJogosNaoPodeSerExcluida()
    {
        var plataformas = new Mock<IPlataformaRepository>();
        plataformas.Setup(repo => repo.BuscarPorIdAsync(1)).ReturnsAsync(new Plataforma { Id = 1 });
        plataformas.Setup(repo => repo.PossuiJogosAsync(1)).ReturnsAsync(true);
        var repositorios = new Mock<IRepositorySet>();
        repositorios.SetupGet(repo => repo.Plataforma).Returns(plataformas.Object);

        var falha = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            new PlataformaService(repositorios.Object).ExcluirAsync(1));

        Assert.Equal(BusinessErrors.PLATAFORMA_POSSUI_JOGOS, falha.Erro);
    }
}
