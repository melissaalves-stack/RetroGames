using System.Transactions;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public class JogoService : IJogoService
{
    private readonly IRepositorySet _repositorio;

    public JogoService(IRepositorySet repositorio)
    {
        _repositorio = repositorio;
    }

    public async Task<(List<JogoDetalheServiceModel> Jogos, int Total)> ListarAsync(FiltroJogoServiceModel filtro)
    {
        List<int>? idsJogos = null;
        if (filtro.IdGenero.HasValue)
        {
            var vinculos = await _repositorio.JogoGenero.ListarTodosAsync();
            idsJogos = vinculos
                .Where(v => v.IdGenero == filtro.IdGenero.Value)
                .Select(v => v.IdJogo)
                .Distinct()
                .ToList();
        }

        // Adaptado exatamente para a assinatura do seu JogoRepository:
        // ListarAsync(string? busca, int? idPlataforma, List<int>? idsJogos, bool incluirInativos, int pagina, int tamanhoPagina)
        var (jogos, total) = await _repositorio.Jogo.ListarAsync(
            filtro.Busca,
            filtro.IdPlataforma,
            idsJogos,
            filtro.IncluirInativos,
            filtro.Pagina,
            filtro.TamanhoPagina);

        var detalhes = await MontarDetalhesAsync(jogos);
        return (detalhes, total);
    }

    public async Task<JogoDetalheServiceModel> BuscarPorIdAsync(int id, bool incluirInativos = false)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo is null || (!incluirInativos && !jogo.Ativo))
            throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);

        var detalhes = await MontarDetalhesAsync(new List<Jogo> { jogo });
        return detalhes[0];
    }

    public async Task<JogoDetalheServiceModel> InserirAsync(Jogo jogo, List<int> idsGeneros)
    {
        jogo.Nome = jogo.Nome.Trim();
        jogo.Ativo = true;
        jogo.DataCadastro = DateTime.Now;
        idsGeneros = NormalizarGeneros(idsGeneros);

        await ValidarReferenciasAsync(jogo, idsGeneros);

        var opcoes = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout
        };
        using (var transacao = new TransactionScope(TransactionScopeOption.Required, opcoes,
                   TransactionScopeAsyncFlowOption.Enabled))
        {
            jogo.Id = await _repositorio.Jogo.InserirAsync(jogo);
            await _repositorio.JogoGenero.InserirAsync(jogo.Id, idsGeneros);
            transacao.Complete();
        }

        return await BuscarPorIdAsync(jogo.Id, incluirInativos: true);
    }

    public async Task<JogoDetalheServiceModel> AlterarAsync(Jogo jogo, List<int> idsGeneros)
    {
        var existente = await _repositorio.Jogo.BuscarPorIdAsync(jogo.Id);
        if (existente is null)
            throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);

        jogo.Nome = jogo.Nome.Trim();
        jogo.Ativo = existente.Ativo;
        jogo.DataCadastro = existente.DataCadastro;
        idsGeneros = NormalizarGeneros(idsGeneros);

        await ValidarReferenciasAsync(jogo, idsGeneros);

        var opcoes = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout
        };
        using (var transacao = new TransactionScope(TransactionScopeOption.Required, opcoes,
                   TransactionScopeAsyncFlowOption.Enabled))
        {
            await _repositorio.Jogo.AlterarAsync(jogo);
            await _repositorio.JogoGenero.RemoverPorJogoAsync(jogo.Id);
            await _repositorio.JogoGenero.InserirAsync(jogo.Id, idsGeneros);
            transacao.Complete();
        }

        return await BuscarPorIdAsync(jogo.Id, incluirInativos: true);
    }

    public async Task DesativarAsync(int id)
    {
        var jogo = await _repositorio.Jogo.BuscarPorIdAsync(id);
        if (jogo is null)
            throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);

        await _repositorio.Jogo.DesativarAsync(id);
    }

    private static List<int> NormalizarGeneros(List<int>? idsGeneros)
    {
        return (idsGeneros ?? new List<int>()).Distinct().ToList();
    }

    private async Task ValidarReferenciasAsync(Jogo jogo, List<int> idsGeneros)
    {
        if (await _repositorio.Plataforma.BuscarPorIdAsync(jogo.IdPlataforma) is null)
            throw new BusinessRuleException(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA);

        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        if (!condicoes.Any(c => c.Id == jogo.IdCondicaoJogo))
            throw new BusinessRuleException(BusinessErrors.CONDICAO_NAO_ENCONTRADA);

        if (idsGeneros.Count > 0)
        {
            var generos = await _repositorio.Genero.ListarAsync();
            var idsExistentes = generos.Select(g => g.Id).ToHashSet();
            if (idsGeneros.Any(id => !idsExistentes.Contains(id)))
                throw new BusinessRuleException(BusinessErrors.GENERO_NAO_ENCONTRADO);
        }
    }

    private async Task<List<JogoDetalheServiceModel>> MontarDetalhesAsync(List<Jogo> jogos)
    {
        var detalhes = new List<JogoDetalheServiceModel>();
        if (jogos.Count == 0)
            return detalhes;

        var plataformas = await _repositorio.Plataforma.ListarAsync();
        var condicoes = await _repositorio.CondicaoJogo.ListarAsync();
        var generos = await _repositorio.Genero.ListarAsync();
        var vinculos = await _repositorio.JogoGenero.ListarPorJogosAsync(jogos.Select(j => j.Id).ToList());

        var plataformaPorId = plataformas.ToDictionary(p => p.Id);
        var condicaoPorId = condicoes.ToDictionary(c => c.Id);
        var generoPorId = generos.ToDictionary(g => g.Id);
        var idsGenerosPorJogo = vinculos
            .GroupBy(v => v.IdJogo)
            .ToDictionary(g => g.Key, g => g.Select(v => v.IdGenero).ToList());

        foreach (var jogo in jogos)
        {
            var detalhe = new JogoDetalheServiceModel { Jogo = jogo };

            if (plataformaPorId.TryGetValue(jogo.IdPlataforma, out var plataforma))
                detalhe.NomePlataforma = plataforma.Nome;

            if (condicaoPorId.TryGetValue(jogo.IdCondicaoJogo, out var condicao))
                detalhe.DescricaoCondicao = condicao.Descricao;

            if (idsGenerosPorJogo.TryGetValue(jogo.Id, out var idsGeneros))
            {
                detalhe.Generos = idsGeneros
                    .Where(id => generoPorId.ContainsKey(id))
                    .Select(id => generoPorId[id])
                    .OrderBy(g => g.Nome)
                    .ToList();
            }

            detalhes.Add(detalhe);
        }

        return detalhes;
    }
}
