using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators;

public class JogoValidator : AbstractValidator<GravarJogoRequestApiModel>
{
    public JogoValidator()
    {
        RuleFor(x => x.Nome).NotEmpty().MaximumLength(150);
        RuleFor(x => x.AnoLancamento).InclusiveBetween(1970, 2100);
        RuleFor(x => x.Descricao).MaximumLength(1000);
        RuleFor(x => x.Preco).GreaterThan(0).LessThanOrEqualTo(99999999.99m).PrecisionScale(10, 2, true);
        RuleFor(x => x.Estoque).GreaterThanOrEqualTo(0);
        RuleFor(x => x.IdPlataforma).GreaterThan(0);
        RuleFor(x => x.IdCondicaoJogo).GreaterThan(0);
        RuleFor(x => x.IdsGeneros).NotEmpty();
        RuleForEach(x => x.IdsGeneros).GreaterThan(0);
    }
}
