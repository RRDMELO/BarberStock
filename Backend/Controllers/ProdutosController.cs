using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BarberStock.Data;
using BarberStock.Models;
using Microsoft.AspNetCore.Authorization;

namespace BarberStock.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProdutosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Produtos
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Produto>>> GetProdutos()
    {
        var logPath = @"E:\BarberStock\backend-error.log";
        try
        {
            System.IO.File.AppendAllText(logPath, $"[{DateTime.Now}] Tentando buscar produtos...\n");
            var produtos = await _context.Produtos.OrderBy(p => p.Nome).ToListAsync();
            System.IO.File.AppendAllText(logPath, $"[{DateTime.Now}] {produtos.Count} produtos encontrados\n");
            return produtos;
        }
        catch (Exception ex)
        {
            var errorMsg = $"[{DateTime.Now}] ERRO:\n" +
                          $"  Tipo: {ex.GetType().Name}\n" +
                          $"  Mensagem: {ex.Message}\n" +
                          $"  InnerException: {ex.InnerException?.Message}\n" +
                          $"  StackTrace: {ex.StackTrace}\n\n";
            System.IO.File.AppendAllText(logPath, errorMsg);
            return StatusCode(500, new { error = ex.Message, innerError = ex.InnerException?.Message });
        }
    }

    // GET: api/Produtos/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Produto>> GetProduto(int id)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)
        {
            return NotFound();
        }

        return produto;
    }

    // GET: api/Produtos/baixo-estoque
    [HttpGet("baixo-estoque")]
    public async Task<ActionResult<IEnumerable<Produto>>> GetProdutosBaixoEstoque([FromQuery] int limite = 10)
    {
        return await _context.Produtos
            .Where(p => p.QuantidadeEstoque <= limite)
            .OrderBy(p => p.QuantidadeEstoque)
            .ToListAsync();
    }

    // POST: api/Produtos
    [HttpPost]
    public async Task<ActionResult<Produto>> PostProduto(Produto produto)
    {
        produto.DataCadastro = DateTime.UtcNow;
        _context.Produtos.Add(produto);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProduto), new { id = produto.Id }, produto);
    }

    // PUT: api/Produtos/5
    [HttpPut("{id}")]
    public async Task<IActionResult> PutProduto(int id, Produto produto)
    {
        if (id != produto.Id)
        {
            return BadRequest();
        }

        produto.DataAtualizacao = DateTime.UtcNow;
        _context.Entry(produto).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!ProdutoExists(id))
            {
                return NotFound();
            }
            throw;
        }

        return NoContent();
    }

    // PATCH: api/Produtos/5/estoque
    [HttpPatch("{id}/estoque")]
    public async Task<IActionResult> AtualizarEstoque(int id, [FromBody] int quantidade)
    {
        var produto = await _context.Produtos.FindAsync(id);
        if (produto == null)
        {
            return NotFound();
        }

        produto.QuantidadeEstoque += quantidade;
        produto.DataAtualizacao = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    // DELETE: api/Produtos/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProduto(int id)
    {
        var produto = await _context.Produtos.FindAsync(id);
        if (produto == null)
        {
            return NotFound();
        }

        _context.Produtos.Remove(produto);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private bool ProdutoExists(int id)
    {
        return _context.Produtos.Any(e => e.Id == id);
    }
}
