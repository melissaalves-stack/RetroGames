using System.Net;

namespace RetroGames.Services;

/// <summary>Um erro de negócio: código, mensagem e status HTTP com que a API responde.</summary>
public sealed record BusinessError(int Code, string Message, HttpStatusCode Status);

/// <summary>Catálogo de todos os erros de negócio. Cada erro é definido uma vez só, aqui.</summary>
public static class BusinessErrors
{
    public static readonly BusinessError PLATAFORMA_NAO_ENCONTRADA =
        new(100, "Plataforma não encontrada.", HttpStatusCode.NotFound);

    public static readonly BusinessError PLATAFORMA_NOME_DUPLICADO =
        new(101, "Já existe uma plataforma com esse nome.", HttpStatusCode.Conflict);

    public static readonly BusinessError PLATAFORMA_POSSUI_JOGOS =
        new(102, "A plataforma possui jogos e não pode ser excluída.", HttpStatusCode.Conflict);

    public static readonly BusinessError JOGO_NAO_ENCONTRADO =
        new(103, "Jogo não encontrado.", HttpStatusCode.NotFound);

    public static readonly BusinessError CONDICAO_NAO_ENCONTRADA =
        new(104, "Condição do jogo não encontrada.", HttpStatusCode.NotFound);

    public static readonly BusinessError GENERO_NAO_ENCONTRADO =
        new(105, "Gênero não encontrado.", HttpStatusCode.NotFound);

    public static readonly BusinessError USUARIO_EMAIL_DUPLICADO =
        new(106, "Já existe uma conta com este e-mail.", HttpStatusCode.Conflict);
    public static readonly BusinessError PEDIDO_NAO_ENCONTRADO =
        new(107, "Pedido não encontrado.", HttpStatusCode.NotFound);
    public static readonly BusinessError ESTOQUE_OU_PRECO_ALTERADO =
        new(108, "Um jogo teve o preço ou a disponibilidade alterados. Revise o carrinho.", HttpStatusCode.Conflict);
    public static readonly BusinessError SITUACAO_PEDIDO_NAO_ENCONTRADA =
        new(109, "Situação do pedido não encontrada.", HttpStatusCode.NotFound);
    public static readonly BusinessError PEDIDO_INVALIDO =
        new(110, "Informe jogos distintos com quantidades positivas e um total válido.", HttpStatusCode.BadRequest);

    public static readonly BusinessError GENERO_NOME_DUPLICADO =
        new(111, "Já existe um gênero com este nome.", HttpStatusCode.Conflict);
    public static readonly BusinessError GENERO_POSSUI_JOGOS =
        new(112, "O gênero possui jogos e não pode ser excluído.", HttpStatusCode.Conflict);
}
