using System.Transactions;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public record ItemCompraServiceModel(int IdJogo, int Quantidade);
public record PedidoDetalheServiceModel(Pedido Pedido, List<ItemPedido> Itens);

public class PedidoService(IPedidoRepository pedidos, IItemPedidoRepository itens,
    ISituacaoPedidoRepository situacoes, IJogoRepository jogos) : IPedidoService
{
    public Task<List<Pedido>> ListarAsync(int? idUsuario) => pedidos.ListarAsync(idUsuario);
    public Task<List<SituacaoPedido>> ListarSituacoesAsync() => situacoes.ListarAsync();

    public async Task<PedidoDetalheServiceModel> BuscarAsync(int id, int? idUsuario)
    {
        var pedido = (await pedidos.ListarAsync(idUsuario, id)).SingleOrDefault()
            ?? throw new BusinessRuleException(BusinessErrors.PEDIDO_NAO_ENCONTRADO);
        return new(pedido, await itens.ListarAsync(id));
    }

    public async Task<PedidoDetalheServiceModel> InserirAsync(int idUsuario, List<ItemCompraServiceModel> compra)
    {
        if (compra.Count == 0 || compra.Any(item => item.IdJogo <= 0 || item.Quantidade <= 0) ||
            compra.Select(item => item.IdJogo).Distinct().Count() != compra.Count)
            throw new BusinessRuleException(BusinessErrors.PEDIDO_INVALIDO);

        var pedido = new Pedido { Data = DateTime.Now, IdUsuario = idUsuario, IdSituacaoPedido = SituacaoPedidoIds.Recebido };
        var itensDoPedido = new List<ItemPedido>();
        var opcoes = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout
        };
        using (var transacao = new TransactionScope(TransactionScopeOption.Required, opcoes, TransactionScopeAsyncFlowOption.Enabled))
        {
            // Bloqueia os jogos sempre na mesma ordem para evitar ciclos entre compras simultâneas.
            foreach (var entrada in compra.OrderBy(item => item.IdJogo))
            {
                var jogo = await jogos.BuscarPorIdAsync(entrada.IdJogo);
                if (jogo is not { Ativo: true })
                    throw new BusinessRuleException(BusinessErrors.JOGO_NAO_ENCONTRADO);

                if (!await jogos.BaixarEstoqueAsync(jogo.Id, entrada.Quantidade, jogo.Preco))
                    throw new BusinessRuleException(BusinessErrors.ESTOQUE_OU_PRECO_ALTERADO);

                itensDoPedido.Add(new ItemPedido
                {
                    IdJogo = jogo.Id, Quantidade = entrada.Quantidade, ValorUnitario = jogo.Preco
                });
            }

            pedido.Total = itensDoPedido.Sum(item => item.Quantidade * item.ValorUnitario);
            if (pedido.Total > 99999999.99m)
                throw new BusinessRuleException(BusinessErrors.PEDIDO_INVALIDO);

            pedido.Id = await pedidos.InserirAsync(pedido);
            foreach (var item in itensDoPedido) await itens.InserirAsync(pedido.Id, item);
            transacao.Complete();
        }
        return new(pedido, itensDoPedido);
    }

    public async Task AlterarSituacaoAsync(int id, int idSituacao)
    {
        if (!(await situacoes.ListarAsync()).Any(situacao => situacao.Id == idSituacao))
            throw new BusinessRuleException(BusinessErrors.SITUACAO_PEDIDO_NAO_ENCONTRADA);
        if ((await pedidos.ListarAsync(null, id)).Count == 0)
            throw new BusinessRuleException(BusinessErrors.PEDIDO_NAO_ENCONTRADO);
        await pedidos.AlterarSituacaoAsync(id, idSituacao);
    }
}
