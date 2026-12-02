using Microsoft.AspNetCore.Mvc;
using Moq;
using RetroGames.Model.Model;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Controllers;

namespace RetroGames.WebApi.UnitTests;

public class PlataformaControllerTests
{
    [Fact]
    public async Task InclusaoValidaRetorna201ComDadosELocalizacao()
    {
        var servico = new Mock<IPlataformaService>();
        servico.Setup(x => x.InserirAsync(It.IsAny<Plataforma>()))
            .ReturnsAsync(new Plataforma { Id = 7, Nome = "Super Nintendo", Fabricante = "Nintendo", AnoLancamento = 1990 });
        var controller = new PlataformaController(servico.Object);

        var resultado = await controller.Inserir(new GravarPlataformaRequestApiModel
        {
            Nome = "Super Nintendo", Fabricante = "Nintendo", AnoLancamento = 1990
        });

        var criada = Assert.IsType<CreatedAtActionResult>(resultado);
        var envelope = Assert.IsType<RetroGamesResponseApiModel<ListarPlataformaResponseApiModel>>(criada.Value);
        Assert.Equal(201, criada.StatusCode);
        Assert.Equal(7, envelope.Data!.Id);
        Assert.Equal(nameof(PlataformaController.ListarPorId), criada.ActionName);
    }
}
