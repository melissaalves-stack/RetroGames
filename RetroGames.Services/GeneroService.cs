using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class GeneroService : IGeneroService
{
    private readonly IRepositorySet _repositorio;

    public GeneroService(IRepositorySet repositorio)
    {
        _repositorio = repositorio;
    }

    public Task<List<Genero>> ListarAsync()
    {
        return _repositorio.Genero.ListarAsync();
    }

    public async Task<Genero> BuscarPorIdAsync(int id)
        => await _repositorio.Genero.BuscarPorIdAsync(id)
            ?? throw new BusinessRuleException(BusinessErrors.GENERO_NAO_ENCONTRADO);

    public async Task<Genero> InserirAsync(Genero genero)
    {
        genero.Nome = genero.Nome.Trim();
        try
        {
            genero.Id = await _repositorio.Genero.InserirAsync(genero);
            return genero;
        }
        catch (RegistroDuplicadoException)
        {
            throw new BusinessRuleException(BusinessErrors.GENERO_NOME_DUPLICADO);
        }
    }

    public async Task<Genero> AlterarAsync(Genero genero)
    {
        await BuscarPorIdAsync(genero.Id);
        genero.Nome = genero.Nome.Trim();
        try
        {
            await _repositorio.Genero.AlterarAsync(genero);
            return genero;
        }
        catch (RegistroDuplicadoException)
        {
            throw new BusinessRuleException(BusinessErrors.GENERO_NOME_DUPLICADO);
        }
    }

    public async Task ExcluirAsync(int id)
    {
        await BuscarPorIdAsync(id);
        if ((await _repositorio.JogoGenero.ListarTodosAsync()).Any(vinculo => vinculo.IdGenero == id))
            throw new BusinessRuleException(BusinessErrors.GENERO_POSSUI_JOGOS);

        try
        {
            await _repositorio.Genero.ExcluirAsync(id);
        }
        catch (RegistroComDependentesException)
        {
            throw new BusinessRuleException(BusinessErrors.GENERO_POSSUI_JOGOS);
        }
    }
}
