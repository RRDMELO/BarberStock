using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BarberStock.Data;
using BarberStock.Models;
using Microsoft.AspNetCore.Authorization;

namespace BarberStock.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RelatoriosController : ControllerBase
{
    private readonly AppDbContext _context;

    public RelatoriosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/Relatorios/dashboard
    [HttpGet("dashboard")]
    public async Task<ActionResult<object>> GetDashboard()
    {
        var hoje = DateTime.UtcNow.Date;
        // Início da semana = segunda-feira
        var diasDesdeSegunda = ((int)hoje.DayOfWeek + 6) % 7;
        var inicioSemana = hoje.AddDays(-diasDesdeSegunda);
        var fimSemana = inicioSemana.AddDays(7);
        var inicioMes = new DateTime(hoje.Year, hoje.Month, 1);
        var fimMes = inicioMes.AddMonths(1);

        // Contagens gerais
        var agendamentosHoje = await _context.Agendamentos
            .Where(a => a.DataHora >= hoje && a.DataHora < hoje.AddDays(1))
            .CountAsync();

        var agendamentosMes = await _context.Agendamentos
            .Where(a => a.DataHora >= inicioMes && a.DataHora < fimMes)
            .CountAsync();

        // Faturamentos
        var faturamentoMes = await _context.Agendamentos
            .Where(a => a.DataHora >= inicioMes && a.DataHora < fimMes && a.Status == "Concluido")
            .SumAsync(a => a.Valor);

        var faturamentoHoje = await _context.Agendamentos
            .Where(a => a.DataHora >= hoje && a.DataHora < hoje.AddDays(1) && a.Status == "Concluido")
            .SumAsync(a => a.Valor);

        var faturamentoSemana = await _context.Agendamentos
            .Where(a => a.DataHora >= inicioSemana && a.DataHora < fimSemana && a.Status == "Concluido")
            .SumAsync(a => a.Valor);

        // Estoque
        var produtosBaixoEstoque = await _context.Produtos
            .Where(p => p.QuantidadeEstoque <= 10)
            .CountAsync();

        var totalEstoque = await _context.Produtos
            .SumAsync(p => p.QuantidadeEstoque);

        var totalClientes = await _context.Clientes.CountAsync();

        // Agendamentos pendentes de HOJE (status Agendado)
        var pendentesHoje = await _context.Agendamentos
            .Where(a => a.DataHora >= hoje && a.DataHora < hoje.AddDays(1) && a.Status == "Agendado")
            .OrderBy(a => a.DataHora)
            .Select(a => new
            {
                a.Id,
                a.DataHora,
                NomeCliente = a.NomeCliente ?? "Sem nome",
                a.Servico,
                a.Valor,
                a.Status
            })
            .ToListAsync();

        // Agendamentos pendentes do RESTANTE DA SEMANA (excluindo hoje)
        var pendentesSemana = await _context.Agendamentos
            .Where(a => a.DataHora >= hoje.AddDays(1) && a.DataHora < fimSemana && a.Status == "Agendado")
            .OrderBy(a => a.DataHora)
            .Select(a => new
            {
                a.Id,
                a.DataHora,
                NomeCliente = a.NomeCliente ?? "Sem nome",
                a.Servico,
                a.Valor,
                a.Status
            })
            .ToListAsync();

        // Distribuição por status no mês (para gráfico de pizza)
        var porStatus = await _context.Agendamentos
            .Where(a => a.DataHora >= inicioMes && a.DataHora < fimMes)
            .GroupBy(a => a.Status)
            .Select(g => new { status = g.Key, quantidade = g.Count() })
            .ToListAsync();

        return Ok(new
        {
            agendamentosHoje,
            agendamentosMes,
            faturamentoMes,
            faturamentoHoje,
            faturamentoSemana,
            produtosBaixoEstoque,
            totalEstoque,
            totalClientes,
            pendentesHoje,
            pendentesSemana,
            porStatus
        });
    }

    // GET: api/Relatorios/faturamento
    [HttpGet("faturamento")]
    public async Task<ActionResult<object>> GetFaturamento(
        [FromQuery] DateTime dataInicio,
        [FromQuery] DateTime dataFim)
    {
        var agendamentos = await _context.Agendamentos
            .Where(a => a.DataHora >= dataInicio && a.DataHora <= dataFim && a.Status == "Concluido")
            .ToListAsync();

        var totalFaturamento = agendamentos.Sum(a => a.Valor);
        var totalAtendimentos = agendamentos.Count;

        var porServico = agendamentos
            .GroupBy(a => a.Servico)
            .Select(g => new
            {
                servico = g.Key,
                quantidade = g.Count(),
                total = g.Sum(a => a.Valor)
            })
            .ToList();

        return Ok(new
        {
            totalFaturamento,
            totalAtendimentos,
            ticketMedio = totalAtendimentos > 0 ? totalFaturamento / totalAtendimentos : 0,
            porServico
        });
    }

    // GET: api/Relatorios/atendimentos
    [HttpGet("atendimentos")]
    public async Task<ActionResult<IEnumerable<object>>> GetAtendimentos(
        [FromQuery] DateTime dataInicio,
        [FromQuery] DateTime dataFim)
    {
        var atendimentos = await _context.Agendamentos
            .Where(a => a.DataHora >= dataInicio && a.DataHora <= dataFim)
            .OrderByDescending(a => a.DataHora)
            .Select(a => new
            {
                a.Id,
                a.DataHora,
                ClienteNome = a.NomeCliente ?? "Cliente não informado",
                a.Servico,
                a.Valor,
                a.Status
            })
            .ToListAsync();

        return Ok(atendimentos);
    }
}
