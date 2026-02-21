using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BarberStock.Data;
using BarberStock.Models;

namespace BarberStock.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CaixaController : ControllerBase
{
    private readonly AppDbContext _context;

    public CaixaController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Caixa/aberto
    [HttpGet("aberto")]
    public async Task<ActionResult<Caixa>> GetCaixaAberto()
    {
        var caixa = await _context.Caixas
            .Include(c => c.Vendas)
                .ThenInclude(v => v.Itens)
            .FirstOrDefaultAsync(c => c.Status == "Aberto");

        if (caixa == null) return NotFound(new { message = "Nenhum caixa aberto" });
        return caixa;
    }

    // GET: api/Caixa
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Caixa>>> GetCaixas()
    {
        return await _context.Caixas
            .Include(c => c.Vendas)
            .OrderByDescending(c => c.DataAbertura)
            .Take(30)
            .ToListAsync();
    }

    // GET: api/Caixa/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Caixa>> GetCaixa(int id)
    {
        var caixa = await _context.Caixas
            .Include(c => c.Vendas)
                .ThenInclude(v => v.Itens)
                    .ThenInclude(i => i.Produto)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (caixa == null) return NotFound();
        return caixa;
    }

    // POST: api/Caixa/abrir
    [HttpPost("abrir")]
    public async Task<ActionResult<Caixa>> AbrirCaixa([FromBody] AbrirCaixaRequest request)
    {
        var caixaAberto = await _context.Caixas.AnyAsync(c => c.Status == "Aberto");
        if (caixaAberto)
            return BadRequest(new { message = "Já existe um caixa aberto" });

        var caixa = new Caixa
        {
            DataAbertura = DateTime.UtcNow,
            SaldoInicial = request.SaldoInicial,
            Status = "Aberto",
            Observacoes = request.Observacoes
        };

        _context.Caixas.Add(caixa);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetCaixa), new { id = caixa.Id }, caixa);
    }

    // POST: api/Caixa/5/fechar
    [HttpPost("{id}/fechar")]
    public async Task<ActionResult<Caixa>> FecharCaixa(int id, [FromBody] FecharCaixaRequest request)
    {
        var caixa = await _context.Caixas
            .Include(c => c.Vendas)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (caixa == null) return NotFound();
        if (caixa.Status == "Fechado") return BadRequest(new { message = "Caixa já está fechado" });

        caixa.TotalVendas = caixa.Vendas.Sum(v => v.Total);
        caixa.SaldoFinal = caixa.SaldoInicial + caixa.TotalVendas;
        caixa.DataFechamento = DateTime.UtcNow;
        caixa.Status = "Fechado";
        caixa.Observacoes = request.Observacoes;

        await _context.SaveChangesAsync();
        return caixa;
    }

    // POST: api/Caixa/5/venda
    [HttpPost("{caixaId}/venda")]
    public async Task<ActionResult<Venda>> RegistrarVenda(int caixaId, [FromBody] NovaVendaRequest request)
    {
        var caixa = await _context.Caixas.FirstOrDefaultAsync(c => c.Id == caixaId && c.Status == "Aberto");
        if (caixa == null) return BadRequest(new { message = "Caixa não encontrado ou fechado" });

        var venda = new Venda
        {
            CaixaId = caixaId,
            NomeCliente = request.NomeCliente,
            ClienteId = request.ClienteId,
            FormaPagamento = request.FormaPagamento,
            Observacoes = request.Observacoes,
            DataVenda = DateTime.UtcNow,
        };

        decimal total = 0;
        foreach (var item in request.Itens)
        {
            var produto = await _context.Produtos.FindAsync(item.ProdutoId);
            if (produto == null) return BadRequest(new { message = $"Produto {item.ProdutoId} não encontrado" });
            if (produto.QuantidadeEstoque < item.Quantidade)
                return BadRequest(new { message = $"Estoque insuficiente para {produto.Nome}" });

            produto.QuantidadeEstoque -= item.Quantidade;
            produto.DataAtualizacao = DateTime.UtcNow;

            var subtotal = produto.Preco * item.Quantidade;
            total += subtotal;

            venda.Itens.Add(new ItemVenda
            {
                ProdutoId = produto.Id,
                NomeProduto = produto.Nome,
                Quantidade = item.Quantidade,
                PrecoUnitario = produto.Preco,
                Subtotal = subtotal
            });
        }

        venda.Total = total;
        _context.Vendas.Add(venda);
        await _context.SaveChangesAsync();

        return Ok(venda);
    }

    // GET: api/Caixa/5/vendas
    [HttpGet("{caixaId}/vendas")]
    public async Task<ActionResult<IEnumerable<Venda>>> GetVendasDoCaixa(int caixaId)
    {
        return await _context.Vendas
            .Include(v => v.Itens)
                .ThenInclude(i => i.Produto)
            .Where(v => v.CaixaId == caixaId)
            .OrderByDescending(v => v.DataVenda)
            .ToListAsync();
    }
}

public record AbrirCaixaRequest(decimal SaldoInicial, string? Observacoes);
public record FecharCaixaRequest(string? Observacoes);
public record ItemVendaRequest(int ProdutoId, int Quantidade);
public record NovaVendaRequest(
    string? NomeCliente,
    int? ClienteId,
    string FormaPagamento,
    string? Observacoes,
    List<ItemVendaRequest> Itens
);
