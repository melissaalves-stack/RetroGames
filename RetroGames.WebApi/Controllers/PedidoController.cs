using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PedidoController(IPedidoService pedidos) : ControllerBase
{
    private int IdUsuario => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost]
    public async Task<IActionResult> Inserir(InserirPedidoRequestApiModel request)
    {
        if (request.Itens is null || request.Itens.Count == 0 || request.Itens.Any(item => item is null))
            return BadRequest(Validators.RespostasValidacao.Criar([("itens", "Informe os itens do pedido.")]));

        var pedido = await pedidos.InserirAsync(IdUsuario, request.Itens
            .Select(item => new ItemCompraServiceModel(item.IdJogo, item.Quantidade)).ToList());
        return CreatedAtAction(nameof(Buscar), new { id = pedido.Pedido.Id }, ParaDetalhe(pedido));
    }

    [HttpGet("meus")]
    public Task<RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>> ListarMeus() => ListarPedidos(IdUsuario);

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpGet]
    public Task<RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>> ListarTodos() => ListarPedidos(null);

    [HttpGet("{id:int}")]
    public async Task<RetroGamesResponseApiModel<DetalhePedidoResponseApiModel>> Buscar(int id)
        => ParaDetalhe(await pedidos.BuscarAsync(id,
            User.IsInRole(AutorizacaoConfig.PerfilAdministrador) ? null : IdUsuario));

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPut("{id:int}/situacao")]
    public async Task<RetroGamesResponseApiModel> AlterarSituacao(int id, AlterarSituacaoPedidoRequestApiModel request)
    {
        await pedidos.AlterarSituacaoAsync(id, request.IdSituacaoPedido);
        return new();
    }

    private async Task<RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>> ListarPedidos(int? idUsuario)
        => new()
        {
            Data = (await pedidos.ListarAsync(idUsuario)).Select(pedido =>
                new ListarPedidoResponseApiModel(pedido.Id, pedido.Data, pedido.Total, pedido.IdUsuario, pedido.IdSituacaoPedido)).ToList()
        };

    private static RetroGamesResponseApiModel<DetalhePedidoResponseApiModel> ParaDetalhe(PedidoDetalheServiceModel detalhe)
        => new()
        {
            Data = new(detalhe.Pedido.Id, detalhe.Pedido.Data, detalhe.Pedido.Total, detalhe.Pedido.IdSituacaoPedido,
                detalhe.Itens.Select(item => new ItemPedidoResponseApiModel(item.IdJogo, item.Quantidade, item.ValorUnitario)).ToList())
        };
}
