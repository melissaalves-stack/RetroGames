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
public class PlataformaController : ControllerBase
{
    private readonly IPlataformaService _service;

    public PlataformaController(IPlataformaService service)
    {
        _service = service;
    }

    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<RetroGamesResponseApiModel<List<ListarPlataformaResponseApiModel>>>> Listar()
    {
        var plataformas = await _service.ListarAsync();

        return Ok(new RetroGamesResponseApiModel<List<ListarPlataformaResponseApiModel>>
        {
            Data = plataformas.Select(p => p.ParaResponse()).ToList()
        });
    }

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<RetroGamesResponseApiModel<ListarPlataformaResponseApiModel>>> ListarPorId(int id)
    {
        var plataforma = await _service.BuscarPorIdAsync(id);

        return Ok(new RetroGamesResponseApiModel<ListarPlataformaResponseApiModel>
        {
            Data = plataforma.ParaResponse()
        });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPost]
    public async Task<IActionResult> Inserir(GravarPlataformaRequestApiModel request)
    {
        var validacao = new PlataformaValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var registro = await _service.InserirAsync(ParaModelo(request));
        return CreatedAtAction(nameof(ListarPorId), new { id = registro.Id },
            new RetroGamesResponseApiModel<ListarPlataformaResponseApiModel> { Data = registro.ParaResponse() });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Alterar(int id, GravarPlataformaRequestApiModel request)
    {
        var validacao = new PlataformaValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var registro = await _service.AlterarAsync(ParaModelo(request, id));
        return Ok(new RetroGamesResponseApiModel<ListarPlataformaResponseApiModel> { Data = registro.ParaResponse() });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        await _service.ExcluirAsync(id);
        return Ok(new RetroGamesResponseApiModel());
    }

    private static Plataforma ParaModelo(GravarPlataformaRequestApiModel request, int id = 0)
        => new()
        {
            Id = id,
            Nome = request.Nome,
            Fabricante = request.Fabricante,
            AnoLancamento = request.AnoLancamento,
        };
}
