using RetroGames.Model.Model;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Validators;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Mappers;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class JogoController : ControllerBase
{
    private readonly IJogoService _service;

    public JogoController(IJogoService service)
    {
        _service = service;
    }

    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<RetroGamesResponseApiModel<PaginaResponseApiModel<ListarJogoResponseApiModel>>>> Listar(
        [FromQuery] ListarJogoRequestApiModel request)
    {
        var filtro = request.ParaFiltro();
        filtro.IncluirInativos = request.IncluirInativos && User.IsInRole(AutorizacaoConfig.PerfilAdministrador);
        var (jogos, total) = await _service.ListarAsync(filtro);

        return Ok(new RetroGamesResponseApiModel<PaginaResponseApiModel<ListarJogoResponseApiModel>>
        {
            Data = jogos.ParaPaginaResponse(total, filtro.Pagina, filtro.TamanhoPagina)
        });
    }

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>>> ListarPorId(int id)
    {
        var detalhe = await _service.BuscarPorIdAsync(id, User.IsInRole(AutorizacaoConfig.PerfilAdministrador));

        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel>
        {
            Data = detalhe.ParaDetalheResponse()
        });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPost]
    public async Task<IActionResult> Inserir(GravarJogoRequestApiModel request)
    {
        var validacao = new JogoValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var registro = await _service.InserirAsync(ParaModelo(request), request.IdsGeneros);
        return CreatedAtAction(nameof(ListarPorId), new { id = registro.Jogo.Id },
            new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel> { Data = registro.ParaDetalheResponse() });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Alterar(int id, GravarJogoRequestApiModel request)
    {
        var validacao = new JogoValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var registro = await _service.AlterarAsync(ParaModelo(request, id), request.IdsGeneros);
        return Ok(new RetroGamesResponseApiModel<ListarPorIdJogoResponseApiModel> { Data = registro.ParaDetalheResponse() });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        await _service.DesativarAsync(id);
        return Ok(new RetroGamesResponseApiModel());
    }

    private static Jogo ParaModelo(GravarJogoRequestApiModel request, int id = 0)
        => new()
        {
            Id = id,
            Nome = request.Nome,
            Descricao = request.Descricao,
            AnoLancamento = request.AnoLancamento,
            Preco = request.Preco,
            Estoque = request.Estoque,
            IdPlataforma = request.IdPlataforma,
            IdCondicaoJogo = request.IdCondicaoJogo,
        };
}
