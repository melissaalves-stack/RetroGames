using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators;

public class GeneroValidator : AbstractValidator<GravarGeneroRequestApiModel>
{
    public GeneroValidator() => RuleFor(x => x.Nome).NotEmpty().MaximumLength(50);
}
