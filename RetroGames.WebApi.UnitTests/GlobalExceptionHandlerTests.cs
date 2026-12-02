using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using RetroGames.Services;
using RetroGames.WebApi.Middlewares;

namespace RetroGames.WebApi.UnitTests;

public class GlobalExceptionHandlerTests
{
    [Fact]
    public async Task RegraDeNegocioViraEnvelopeComCodigoEStatus()
    {
        var contexto = new DefaultHttpContext();
        await using var corpo = new MemoryStream();
        contexto.Response.Body = corpo;
        var tratador = new GlobalExceptionHandler(NullLogger<GlobalExceptionHandler>.Instance);

        await tratador.TryHandleAsync(contexto,
            new BusinessRuleException(BusinessErrors.PLATAFORMA_NOME_DUPLICADO), TestContext.Current.CancellationToken);

        corpo.Position = 0;
        using var json = await JsonDocument.ParseAsync(corpo, cancellationToken: TestContext.Current.CancellationToken);
        Assert.Equal(409, contexto.Response.StatusCode);
        Assert.Equal(101, json.RootElement.GetProperty("responseCode").GetInt32());
        Assert.False(json.RootElement.TryGetProperty("data", out _));
    }
}
