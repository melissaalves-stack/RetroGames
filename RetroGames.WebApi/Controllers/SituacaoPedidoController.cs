using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = AutorizacaoConfig.Administrador)]
public class SituacaoPedidoController(IPedidoService pedidos) : ControllerBase
{
    [HttpGet]
    public async Task<RetroGamesResponseApiModel<List<ListarSituacaoPedidoResponseApiModel>>> Listar()
        => new()
        {
            Data = (await pedidos.ListarSituacoesAsync()).Select(situacao =>
                new ListarSituacaoPedidoResponseApiModel(situacao.Id, situacao.Descricao)).ToList()
        };
}
