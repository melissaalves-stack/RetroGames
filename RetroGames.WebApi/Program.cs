using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.Validators;
using DotNetEnv;
using RetroGames.WebApi.Configuration;
using RetroGames.WebApi.Middlewares;

// O .env precisa ser carregado antes do CreateBuilder, para entrar na configuração.
Env.TraversePath().Load();

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default");
if (string.IsNullOrWhiteSpace(connectionString))
{
    throw new InvalidOperationException(
        "Connection string não encontrada. Defina ConnectionStrings__Default no arquivo .env (veja o .env.example).");
}

builder.Services.AddRepositorios(connectionString);
builder.Services.AddServicosDeNegocio();

builder.Services.AddSessao();
builder.Services.AddControllers().ConfigureApiBehaviorOptions(opcoes =>
{
    opcoes.InvalidModelStateResponseFactory = contexto => new BadRequestObjectResult(
        RespostasValidacao.Criar(contexto.ModelState.SelectMany(campo =>
            campo.Value!.Errors.Select(erro => (campo.Key, erro.ErrorMessage)))));
});
builder.Services.AddOpenApi();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

// Primeira etapa do pipeline: captura qualquer exceção das etapas seguintes.
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
    app.UseSwaggerUI(opcoes =>
    {
        opcoes.SwaggerEndpoint("/openapi/v1.json", "RetroGames API v1");
        opcoes.RoutePrefix = "swagger";
    });
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

var emailAdministrador = app.Configuration["AdminInicial:Email"];
var senhaAdministrador = app.Configuration["AdminInicial:Senha"];
if (!string.IsNullOrWhiteSpace(emailAdministrador) && !string.IsNullOrWhiteSpace(senhaAdministrador))
{
    await using var escopo = app.Services.CreateAsyncScope();
    await escopo.ServiceProvider.GetRequiredService<IAutenticacaoService>()
        .PrepararAdministradorAsync(emailAdministrador, senhaAdministrador);
}

await app.RunAsync();
