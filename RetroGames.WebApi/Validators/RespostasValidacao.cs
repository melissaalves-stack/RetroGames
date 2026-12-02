using System.Text.Json;
using FluentValidation.Results;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators;

public static class RespostasValidacao
{
    public static RetroGamesResponseApiModel<Dictionary<string, string[]>> Criar(ValidationResult resultado)
        => Criar(resultado.Errors.Select(erro => (erro.PropertyName, erro.ErrorMessage)));

    public static RetroGamesResponseApiModel<Dictionary<string, string[]>> Criar(
        IEnumerable<(string Campo, string Mensagem)> erros)
    {
        return new()
        {
            ResponseCode = ResponseCodes.MODEL_STATE_INVALIDO.Code,
            ErrorMessage = ResponseCodes.MODEL_STATE_INVALIDO.DefaultMessage,
            Data = erros.GroupBy(erro => JsonNamingPolicy.CamelCase.ConvertName(erro.Campo))
                .ToDictionary(grupo => grupo.Key, grupo => grupo.Select(erro => erro.Mensagem).ToArray())
        };
    }
}
