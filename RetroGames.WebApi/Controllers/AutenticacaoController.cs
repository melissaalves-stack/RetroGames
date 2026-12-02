using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Model.Constantes;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Validators;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AutenticacaoController(IAutenticacaoService autenticacao) : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequestApiModel request)
    {
        var validacao = new LoginValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));

        var usuario = await autenticacao.AutenticarAsync(request.Email, request.Senha);
        if (usuario is null)
        {
            return Unauthorized(new RetroGamesResponseApiModel
            {
                ResponseCode = ResponseCodes.CREDENCIAIS_INVALIDAS.Code,
                ErrorMessage = ResponseCodes.CREDENCIAIS_INVALIDAS.DefaultMessage
            });
        }

        var ehAdministrador = usuario.IdPerfil == PerfilIds.Administrador;
        List<Claim> dados =
        [
            new(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new(ClaimTypes.Name, usuario.Nome),
            new(ClaimTypes.Email, usuario.Email)
        ];
        if (ehAdministrador) dados.Add(new(ClaimTypes.Role, AutorizacaoConfig.PerfilAdministrador));
        var identidade = new ClaimsIdentity(dados, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(identidade));
        return Ok(new RetroGamesResponseApiModel<SessaoResponseApiModel>
        {
            Data = new(usuario.Id, usuario.Nome, usuario.Email, ehAdministrador)
        });
    }

    [AllowAnonymous]
    [HttpPost("cadastrar")]
    public async Task<IActionResult> Cadastrar(CadastrarUsuarioRequestApiModel request)
    {
        var validacao = new CadastrarUsuarioValidator().Validate(request);
        if (!validacao.IsValid) return BadRequest(RespostasValidacao.Criar(validacao));
        var usuario = await autenticacao.CadastrarAsync(request.Nome, request.Email, request.Senha);
        return StatusCode(201, new RetroGamesResponseApiModel<SessaoResponseApiModel>
        {
            Data = new(usuario.Id, usuario.Nome, usuario.Email, false)
        });
    }

    [HttpGet("eu")]
    public IActionResult Eu()
    {
        return Ok(new RetroGamesResponseApiModel<SessaoResponseApiModel>
        {
            Data = new(int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!),
                User.FindFirstValue(ClaimTypes.Name)!, User.FindFirstValue(ClaimTypes.Email)!,
                User.IsInRole(AutorizacaoConfig.PerfilAdministrador))
        });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync();
        return Ok(new RetroGamesResponseApiModel());
    }
}
