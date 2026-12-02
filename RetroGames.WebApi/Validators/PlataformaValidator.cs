using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators;

public class PlataformaValidator : AbstractValidator<GravarPlataformaRequestApiModel>
{
    public PlataformaValidator()
    {
        RuleFor(x => x.Nome).NotEmpty().MaximumLength(80);
        RuleFor(x => x.AnoLancamento).InclusiveBetween(1970, 2100);
        RuleFor(x => x.Fabricante).NotEmpty().MaximumLength(80);
    }
}
