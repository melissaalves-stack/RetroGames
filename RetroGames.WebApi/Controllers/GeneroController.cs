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
public class GeneroController : ControllerBase
{
    private readonly IGeneroService _service;

    public GeneroController(IGeneroService service)
    {
        _service = service;
    }

    [AllowAnonymous]
    [HttpGet]
    public async Task<ActionResult<RetroGamesResponseApiModel<List<ListarGeneroResponseApiModel>>>> Listar()
    {
        var generos = await _service.ListarAsync();

        return Ok(new RetroGamesResponseApiModel<List<ListarGeneroResponseApiModel>>
        {
            Data = generos.Select(g => g.ParaResponse()).ToList()
        });
    }

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<RetroGamesResponseApiModel<ListarGeneroResponseApiModel>> Buscar(int id)
        => new() { Data = (await _service.BuscarPorIdAsync(id)).ParaResponse() };

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPost]
    public async Task<IActionResult> Inserir(GravarGeneroRequestApiModel request)
    {
        var validacao = new GeneroValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var genero = await _service.InserirAsync(new() { Nome = request.Nome });
        return CreatedAtAction(nameof(Buscar), new { id = genero.Id },
            new RetroGamesResponseApiModel<ListarGeneroResponseApiModel> { Data = genero.ParaResponse() });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Alterar(int id, GravarGeneroRequestApiModel request)
    {
        var validacao = new GeneroValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var genero = await _service.AlterarAsync(new() { Id = id, Nome = request.Nome });
        return Ok(new RetroGamesResponseApiModel<ListarGeneroResponseApiModel> { Data = genero.ParaResponse() });
    }

    [Authorize(Policy = AutorizacaoConfig.Administrador)]
    [HttpDelete("{id:int}")]
    public async Task<RetroGamesResponseApiModel> Excluir(int id)
    {
        await _service.ExcluirAsync(id);
        return new();
    }
}
